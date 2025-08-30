import axios from 'axios';
import { GoogleSheetsSchema, GoogleSheetsInventory, InventorySyncLog } from '@shared/schema';

export interface SheetMetadata {
  sheetId: string;
  worksheets: string[];
  title: string;
}

export interface SheetData {
  headers: string[];
  rows: any[][];
  metadata: {
    totalRows: number;
    totalColumns: number;
    sheetName: string;
  };
}

export interface FieldMapping {
  [sheetHeader: string]: string; // Maps sheet header to internal field
}

export interface ParsedInventoryItem {
  title?: string;
  description?: string;
  category?: string;
  supplierInfo?: string;
  baseCost?: number;
  currency?: string;
  sizes?: string[];
  colors?: string[];
  images?: string[];
  tags?: string[];
  extraFields: Record<string, any>;
  sheetRowNumber: number;
}

export class GoogleSheetsService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_SHEETS_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Google Sheets API key not found. Some features may not work.');
    }
  }

  /**
   * Extract Google Sheets ID from various URL formats
   */
  extractSheetId(url: string): string {
    const patterns = [
      /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
      /spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
      /key=([a-zA-Z0-9-_]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    throw new Error('Invalid Google Sheets URL format');
  }

  /**
   * Get sheet metadata including worksheets
   */
  async getSheetMetadata(url: string): Promise<SheetMetadata> {
    const sheetId = this.extractSheetId(url);
    
    try {
      // Try to get public sheet metadata
      const response = await axios.get(
        `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}`,
        {
          params: {
            key: this.apiKey,
            fields: 'properties.title,sheets.properties.title'
          }
        }
      );

      const data = response.data;
      const worksheets = data.sheets?.map((sheet: any) => sheet.properties.title) || [];

      return {
        sheetId,
        title: data.properties?.title || 'Untitled',
        worksheets
      };
    } catch (error: any) {
      // Fallback for public sheets without API key
      if (error.response?.status === 403 || !this.apiKey) {
        return this.getPublicSheetMetadata(url, sheetId);
      }
      throw new Error(`Failed to access Google Sheet: ${error.message}`);
    }
  }

  /**
   * Fallback method for public sheets without API key
   */
  private async getPublicSheetMetadata(url: string, sheetId: string): Promise<SheetMetadata> {
    try {
      // Try to extract worksheets from CSV export URLs
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=0`;
      await axios.head(csvUrl);
      
      return {
        sheetId,
        title: 'Public Sheet',
        worksheets: ['Sheet1'] // Default for public sheets
      };
    } catch (error) {
      throw new Error('Unable to access the Google Sheet. Make sure it is publicly viewable.');
    }
  }

  /**
   * Read data from a specific worksheet
   */
  async readSheetData(url: string, worksheetName: string = 'Sheet1'): Promise<SheetData> {
    const sheetId = this.extractSheetId(url);

    try {
      if (this.apiKey) {
        return await this.readWithApi(sheetId, worksheetName);
      } else {
        return await this.readPublicSheet(sheetId, worksheetName);
      }
    } catch (error: any) {
      throw new Error(`Failed to read sheet data: ${error.message}`);
    }
  }

  /**
   * Read sheet data using Google Sheets API
   */
  private async readWithApi(sheetId: string, worksheetName: string): Promise<SheetData> {
    const range = `${worksheetName}!A:ZZ`; // Read all data
    const response = await axios.get(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`,
      {
        params: {
          key: this.apiKey,
          majorDimension: 'ROWS'
        }
      }
    );

    const values = response.data.values || [];
    if (values.length === 0) {
      throw new Error('Sheet is empty');
    }

    const headers = values[0] || [];
    const rows = values.slice(1);

    return {
      headers,
      rows,
      metadata: {
        totalRows: values.length,
        totalColumns: headers.length,
        sheetName: worksheetName
      }
    };
  }

  /**
   * Read public sheet data via CSV export
   */
  private async readPublicSheet(sheetId: string, worksheetName: string): Promise<SheetData> {
    // For public sheets, we'll use CSV export which is simpler
    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=0`;
    
    const response = await axios.get(csvUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; InventorySync/1.0)'
      }
    });

    const csvData = response.data;
    const lines = csvData.split('\n').filter((line: string) => line.trim());
    
    if (lines.length === 0) {
      throw new Error('Sheet is empty');
    }

    // Parse CSV manually (simple implementation)
    const rows = lines.map((line: string) => this.parseCSVLine(line));
    const headers = rows[0] || [];
    const dataRows = rows.slice(1);

    return {
      headers,
      rows: dataRows,
      metadata: {
        totalRows: rows.length,
        totalColumns: headers.length,
        sheetName: worksheetName
      }
    };
  }

  /**
   * Simple CSV line parser
   */
  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }

  /**
   * Auto-detect field mappings based on header names
   */
  detectFieldMappings(headers: string[]): FieldMapping {
    const mappings: FieldMapping = {};
    
    // Define common header patterns and their mappings
    const patterns = {
      title: ['title', 'name', 'product name', 'product title', 'item name'],
      description: ['description', 'desc', 'details', 'product description'],
      category: ['category', 'type', 'product type', 'item type'],
      supplierInfo: ['supplier', 'vendor', 'brand', 'manufacturer'],
      baseCost: ['cost', 'price', 'base cost', 'supplier cost', 'unit cost', 'wholesale price'],
      currency: ['currency', 'curr', 'money', 'denomination'],
      sizes: ['size', 'sizes', 'available sizes', 'size options'],
      colors: ['color', 'colors', 'colour', 'colours', 'available colors', 'color options'],
      images: ['image', 'images', 'photo', 'photos', 'picture', 'pictures', 'image url', 'image urls'],
      tags: ['tags', 'labels', 'keywords', 'categories']
    };

    // Match headers to internal fields
    headers.forEach(header => {
      const normalizedHeader = header.toLowerCase().trim();
      
      for (const [internalField, patterns_] of Object.entries(patterns)) {
        if (patterns_.some(pattern => normalizedHeader.includes(pattern))) {
          mappings[header] = internalField;
          break;
        }
      }
    });

    return mappings;
  }

  /**
   * Parse sheet rows into inventory items
   */
  parseInventoryItems(sheetData: SheetData, fieldMappings: FieldMapping): ParsedInventoryItem[] {
    const items: ParsedInventoryItem[] = [];
    
    sheetData.rows.forEach((row, index) => {
      const item: ParsedInventoryItem = {
        extraFields: {},
        sheetRowNumber: index + 2 // +2 because we skip header and array is 0-indexed
      };

      // Map known fields
      sheetData.headers.forEach((header, colIndex) => {
        const value = row[colIndex];
        const internalField = fieldMappings[header];

        if (internalField && value !== undefined && value !== '') {
          switch (internalField) {
            case 'title':
            case 'description':
            case 'category':
            case 'supplierInfo':
            case 'currency':
              (item as any)[internalField] = String(value).trim();
              break;
            
            case 'baseCost':
              const cost = this.parseNumber(value);
              if (cost !== null) item.baseCost = cost;
              break;
            
            case 'sizes':
            case 'colors':
            case 'tags':
              (item as any)[internalField] = this.parseArray(value);
              break;
            
            case 'images':
              item.images = this.parseImageUrls(value);
              break;
          }
        } else if (value !== undefined && value !== '') {
          // Store unmapped fields in extraFields
          item.extraFields[header] = value;
        }
      });

      // Only add items that have at least a title or are not completely empty
      if (item.title || Object.keys(item.extraFields).length > 0) {
        items.push(item);
      }
    });

    return items;
  }

  /**
   * Generate SKU based on title and variants
   */
  generateSku(title: string, color?: string, size?: string): string {
    // Create base from title
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, '') // Remove leading/trailing hyphens
      .substring(0, 20); // Limit length

    // Add variant info
    const colorCode = color ? color.substring(0, 3).toUpperCase() : '';
    const sizeCode = size ? size.toUpperCase() : '';
    
    // Generate short hash for uniqueness
    const hash = this.generateShortHash(title + (color || '') + (size || ''));
    
    // Combine parts
    const parts = ['DLR', baseSlug, colorCode, sizeCode, hash].filter(Boolean);
    return parts.join('-');
  }

  /**
   * Helper methods
   */
  private parseNumber(value: any): number | null {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      // Remove currency symbols and spaces
      const cleaned = value.replace(/[^0-9.-]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? null : parsed;
    }
    return null;
  }

  private parseArray(value: any): string[] {
    if (Array.isArray(value)) return value.map(String);
    if (typeof value === 'string') {
      // Split by common delimiters
      return value.split(/[,;|]/)
        .map(item => item.trim())
        .filter(item => item.length > 0);
    }
    return [];
  }

  private parseImageUrls(value: any): string[] {
    const urls = this.parseArray(value);
    // Filter to only include valid URLs
    return urls.filter(url => 
      url.startsWith('http') || url.startsWith('https') || url.startsWith('data:')
    );
  }

  private generateShortHash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36).substring(0, 4).toUpperCase();
  }

  /**
   * Write data back to Google Sheets (for two-way sync)
   */
  async updateSheetData(sheetId: string, worksheetName: string, updates: any[][]): Promise<void> {
    if (!this.apiKey) {
      throw new Error('Google Sheets API key required for writing data');
    }

    const range = `${worksheetName}!A:ZZ`;
    
    await axios.put(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`,
      {
        range,
        majorDimension: 'ROWS',
        values: updates
      },
      {
        params: {
          key: this.apiKey,
          valueInputOption: 'RAW'
        }
      }
    );
  }

  /**
   * Validate sheet URL accessibility
   */
  async validateSheetAccess(url: string): Promise<boolean> {
    try {
      await this.getSheetMetadata(url);
      return true;
    } catch (error) {
      return false;
    }
  }
}

export const googleSheetsService = new GoogleSheetsService();