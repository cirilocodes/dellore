import { db } from './db';
import { 
  googleSheetsSchemas, 
  googleSheetsInventory, 
  inventorySyncLog,
  productDrafts,
  type GoogleSheetsSchema,
  type GoogleSheetsInventory as InventoryItem,
  type InsertGoogleSheetsSchema,
  type InsertGoogleSheetsInventory,
  type InsertInventorySyncLog,
  type InsertProductDraft
} from '@shared/schema';
import { googleSheetsService, type ParsedInventoryItem, type FieldMapping } from './googleSheetsService';
import { eq, and, desc } from 'drizzle-orm';

export interface SyncResult {
  success: boolean;
  message: string;
  stats: {
    processed: number;
    created: number;
    updated: number;
    deleted: number;
    errors: number;
  };
  errors: string[];
}

export interface SchemaSetupData {
  sheetUrl: string;
  worksheetName: string;
  fieldMappings: FieldMapping;
  headerRow?: number;
  dataStartRow?: number;
  autoSync?: boolean;
  syncFrequency?: string;
}

export class InventoryService {
  /**
   * Set up a new Google Sheets schema for inventory tracking
   */
  async setupSheetSchema(data: SchemaSetupData): Promise<GoogleSheetsSchema> {
    const sheetId = googleSheetsService.extractSheetId(data.sheetUrl);
    
    // Validate sheet access
    const isAccessible = await googleSheetsService.validateSheetAccess(data.sheetUrl);
    if (!isAccessible) {
      throw new Error('Cannot access the Google Sheet. Please ensure it is publicly viewable.');
    }

    // Check if schema already exists
    const existing = await db
      .select()
      .from(googleSheetsSchemas)
      .where(and(
        eq(googleSheetsSchemas.sheetId, sheetId),
        eq(googleSheetsSchemas.worksheetName, data.worksheetName)
      ))
      .limit(1);

    if (existing.length > 0) {
      throw new Error('This sheet and worksheet combination is already configured.');
    }

    // Create new schema
    const schemaData: InsertGoogleSheetsSchema = {
      sheetUrl: data.sheetUrl,
      sheetId,
      worksheetName: data.worksheetName,
      fieldMappings: data.fieldMappings,
      headerRow: data.headerRow || 1,
      dataStartRow: data.dataStartRow || 2,
      autoSync: data.autoSync || false,
      syncFrequency: data.syncFrequency || 'manual',
      syncStatus: 'pending'
    };

    const [schema] = await db
      .insert(googleSheetsSchemas)
      .values(schemaData)
      .returning();

    // Perform initial sync
    await this.syncSheetToInventory(schema.id);

    return schema;
  }

  /**
   * Auto-detect and suggest field mappings from sheet headers
   */
  async detectFieldMappings(sheetUrl: string, worksheetName: string): Promise<{
    headers: string[];
    suggestedMappings: FieldMapping;
    previewData: any[];
  }> {
    const sheetData = await googleSheetsService.readSheetData(sheetUrl, worksheetName);
    const suggestedMappings = googleSheetsService.detectFieldMappings(sheetData.headers);
    
    // Get preview of first few rows
    const previewData = sheetData.rows.slice(0, 5).map((row, index) => {
      const preview: any = { rowNumber: index + 2 };
      sheetData.headers.forEach((header, colIndex) => {
        preview[header] = row[colIndex] || '';
      });
      return preview;
    });

    return {
      headers: sheetData.headers,
      suggestedMappings,
      previewData
    };
  }

  /**
   * Sync data from Google Sheets to inventory database
   */
  async syncSheetToInventory(schemaId: string): Promise<SyncResult> {
    const startTime = Date.now();
    let stats = {
      processed: 0,
      created: 0,
      updated: 0,
      deleted: 0,
      errors: 0
    };
    const errors: string[] = [];

    try {
      // Get schema configuration
      const [schema] = await db
        .select()
        .from(googleSheetsSchemas)
        .where(eq(googleSheetsSchemas.id, schemaId))
        .limit(1);

      if (!schema) {
        throw new Error('Schema configuration not found');
      }

      // Update sync status to running
      await db
        .update(googleSheetsSchemas)
        .set({ syncStatus: 'syncing', lastSyncAt: new Date() })
        .where(eq(googleSheetsSchemas.id, schemaId));

      // Read sheet data
      const sheetData = await googleSheetsService.readSheetData(
        schema.sheetUrl,
        schema.worksheetName
      );

      // Parse inventory items
      const parsedItems = googleSheetsService.parseInventoryItems(
        sheetData,
        schema.fieldMappings as FieldMapping
      );

      // Get existing inventory items for this schema
      const existingItems = await db
        .select()
        .from(googleSheetsInventory)
        .where(eq(googleSheetsInventory.schemaId, schemaId));

      const existingByRow = new Map(
        existingItems.map(item => [item.sheetRowNumber, item])
      );

      // Process each parsed item
      for (const parsedItem of parsedItems) {
        stats.processed++;
        
        try {
          const existingItem = existingByRow.get(parsedItem.sheetRowNumber);
          
          if (existingItem) {
            // Update existing item
            await this.updateInventoryItem(existingItem.id, parsedItem, schema);
            stats.updated++;
          } else {
            // Create new item
            await this.createInventoryItem(parsedItem, schema);
            stats.created++;
          }
        } catch (error: any) {
          errors.push(`Row ${parsedItem.sheetRowNumber}: ${error.message}`);
          stats.errors++;
        }
      }

      // Mark items as deleted if they no longer exist in the sheet
      const sheetRowNumbers = new Set(parsedItems.map(item => item.sheetRowNumber));
      for (const existingItem of existingItems) {
        if (!sheetRowNumbers.has(existingItem.sheetRowNumber) && !existingItem.isDeleted) {
          await db
            .update(googleSheetsInventory)
            .set({ isDeleted: true, lastSyncedAt: new Date() })
            .where(eq(googleSheetsInventory.id, existingItem.id));
          stats.deleted++;
        }
      }

      // Update schema sync status
      await db
        .update(googleSheetsSchemas)
        .set({ 
          syncStatus: errors.length > 0 ? 'error' : 'completed',
          syncMessage: errors.length > 0 ? `${errors.length} errors occurred` : 'Sync completed successfully'
        })
        .where(eq(googleSheetsSchemas.id, schemaId));

      // Log the sync operation
      await this.logSyncOperation(schemaId, 'sheet_to_inventory', stats, errors, Date.now() - startTime);

      return {
        success: errors.length === 0,
        message: errors.length > 0 ? `Sync completed with ${errors.length} errors` : 'Sync completed successfully',
        stats,
        errors
      };

    } catch (error: any) {
      // Update schema sync status to error
      await db
        .update(googleSheetsSchemas)
        .set({ 
          syncStatus: 'error',
          syncMessage: error.message
        })
        .where(eq(googleSheetsSchemas.id, schemaId));

      // Log the failed sync
      await this.logSyncOperation(schemaId, 'sheet_to_inventory', stats, [error.message], Date.now() - startTime, 'failed');

      return {
        success: false,
        message: `Sync failed: ${error.message}`,
        stats,
        errors: [error.message]
      };
    }
  }

  /**
   * Create a new inventory item
   */
  private async createInventoryItem(parsedItem: ParsedInventoryItem, schema: GoogleSheetsSchema): Promise<void> {
    // Generate SKU
    const generatedSku = googleSheetsService.generateSku(
      parsedItem.title || 'untitled',
      parsedItem.colors?.[0],
      parsedItem.sizes?.[0]
    );

    const inventoryData: InsertGoogleSheetsInventory = {
      schemaId: schema.id,
      sheetRowNumber: parsedItem.sheetRowNumber,
      title: parsedItem.title,
      description: parsedItem.description,
      category: parsedItem.category,
      supplierInfo: parsedItem.supplierInfo,
      baseCost: parsedItem.baseCost,
      currency: parsedItem.currency || 'USD',
      sizes: parsedItem.sizes || [],
      colors: parsedItem.colors || [],
      images: parsedItem.images || [],
      tags: parsedItem.tags || [],
      generatedSku,
      finalSku: generatedSku,
      extraFields: parsedItem.extraFields,
      lastSyncedAt: new Date(),
      changeVersion: 1
    };

    await db.insert(googleSheetsInventory).values(inventoryData);
  }

  /**
   * Update an existing inventory item
   */
  private async updateInventoryItem(itemId: string, parsedItem: ParsedInventoryItem, schema: GoogleSheetsSchema): Promise<void> {
    // Get current item to preserve custom SKU
    const [currentItem] = await db
      .select()
      .from(googleSheetsInventory)
      .where(eq(googleSheetsInventory.id, itemId))
      .limit(1);

    if (!currentItem) return;

    // Generate new SKU only if title changed significantly
    let finalSku = currentItem.finalSku;
    if (parsedItem.title && parsedItem.title !== currentItem.title) {
      const newGeneratedSku = googleSheetsService.generateSku(
        parsedItem.title,
        parsedItem.colors?.[0],
        parsedItem.sizes?.[0]
      );
      
      // Only update final SKU if no custom SKU is set
      if (!currentItem.customSku) {
        finalSku = newGeneratedSku;
      }
    }

    const updateData = {
      title: parsedItem.title,
      description: parsedItem.description,
      category: parsedItem.category,
      supplierInfo: parsedItem.supplierInfo,
      baseCost: parsedItem.baseCost,
      currency: parsedItem.currency || currentItem.currency,
      sizes: parsedItem.sizes || [],
      colors: parsedItem.colors || [],
      images: parsedItem.images || [],
      tags: parsedItem.tags || [],
      finalSku,
      extraFields: parsedItem.extraFields,
      lastSyncedAt: new Date(),
      changeVersion: currentItem.changeVersion + 1
    };

    await db
      .update(googleSheetsInventory)
      .set(updateData)
      .where(eq(googleSheetsInventory.id, itemId));
  }

  /**
   * Log sync operations for tracking
   */
  private async logSyncOperation(
    schemaId: string,
    syncType: string,
    stats: any,
    errors: string[],
    duration: number,
    status: string = 'completed'
  ): Promise<void> {
    const logData: InsertInventorySyncLog = {
      schemaId,
      syncType,
      itemsProcessed: stats.processed,
      itemsCreated: stats.created,
      itemsUpdated: stats.updated,
      itemsDeleted: stats.deleted,
      errors: errors.length > 0 ? errors : null,
      duration,
      status,
      completedAt: new Date(),
      triggeredBy: 'manual'
    };

    await db.insert(inventorySyncLog).values(logData);
  }

  /**
   * Get all schemas
   */
  async getAllSchemas(): Promise<GoogleSheetsSchema[]> {
    return await db
      .select()
      .from(googleSheetsSchemas)
      .where(eq(googleSheetsSchemas.isActive, true))
      .orderBy(desc(googleSheetsSchemas.createdAt));
  }

  /**
   * Get inventory items for a schema
   */
  async getInventoryItems(schemaId: string, limit: number = 100, offset: number = 0): Promise<InventoryItem[]> {
    return await db
      .select()
      .from(googleSheetsInventory)
      .where(and(
        eq(googleSheetsInventory.schemaId, schemaId),
        eq(googleSheetsInventory.isDeleted, false)
      ))
      .limit(limit)
      .offset(offset)
      .orderBy(googleSheetsInventory.sheetRowNumber);
  }

  /**
   * Update inventory item manually
   */
  async updateInventoryItemManually(itemId: string, updates: Partial<InventoryItem>): Promise<void> {
    // If customSku is provided, update finalSku
    if (updates.customSku) {
      updates.finalSku = updates.customSku;
    }

    await db
      .update(googleSheetsInventory)
      .set({
        ...updates,
        lastSyncedAt: new Date(),
        changeVersion: (updates.changeVersion || 0) + 1
      })
      .where(eq(googleSheetsInventory.id, itemId));
  }

  /**
   * Create product draft from inventory item
   */
  async createProductDraft(inventoryItemId: string): Promise<string> {
    const [inventoryItem] = await db
      .select()
      .from(googleSheetsInventory)
      .where(eq(googleSheetsInventory.id, inventoryItemId))
      .limit(1);

    if (!inventoryItem) {
      throw new Error('Inventory item not found');
    }

    // Check if draft already exists
    if (inventoryItem.hasDraft) {
      throw new Error('Product draft already exists for this inventory item');
    }

    // Create product draft
    const draftData: InsertProductDraft = {
      inventoryItemId,
      name: inventoryItem.title || 'Untitled Product',
      description: inventoryItem.description,
      category: inventoryItem.category,
      basePrice: inventoryItem.baseCost ? inventoryItem.baseCost * 1.5 : undefined, // Default 50% markup
      imageUrls: inventoryItem.images || [],
      tags: inventoryItem.tags || [],
      stockQuantity: 0,
      status: 'draft'
    };

    const [draft] = await db
      .insert(productDrafts)
      .values(draftData)
      .returning();

    // Update inventory item to mark it has a draft
    await db
      .update(googleSheetsInventory)
      .set({ 
        hasDraft: true, 
        draftProductId: draft.id 
      })
      .where(eq(googleSheetsInventory.id, inventoryItemId));

    return draft.id;
  }

  /**
   * Get sync history for a schema
   */
  async getSyncHistory(schemaId: string, limit: number = 10): Promise<any[]> {
    return await db
      .select()
      .from(inventorySyncLog)
      .where(eq(inventorySyncLog.schemaId, schemaId))
      .orderBy(desc(inventorySyncLog.startedAt))
      .limit(limit);
  }

  /**
   * Delete schema and associated data
   */
  async deleteSchema(schemaId: string): Promise<void> {
    // Mark schema as inactive
    await db
      .update(googleSheetsSchemas)
      .set({ isActive: false })
      .where(eq(googleSheetsSchemas.id, schemaId));

    // Mark inventory items as deleted
    await db
      .update(googleSheetsInventory)
      .set({ isDeleted: true })
      .where(eq(googleSheetsInventory.schemaId, schemaId));
  }
}

export const inventoryService = new InventoryService();