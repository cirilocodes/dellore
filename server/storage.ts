import {
  users,
  suppliers,
  supplierItems,
  inventoryItems,
  products,
  productVariants,
  inventoryMaps,
  costSheets,
  procurementOrders,
  procurementItems,
  stockPolicies,
  auditLogs,
  type User,
  type InsertUser,
  type SelectSupplier,
  type InsertSupplier,
  type SelectSupplierItem,
  type InsertSupplierItem,
  type SelectInventoryItem,
  type InsertInventoryItem,
  type SelectProduct,
  type InsertProduct,
  type SelectProductVariant,
  type InsertProductVariant,
  type SelectInventoryMap,
  type InsertInventoryMap,
  type SelectCostSheet,
  type InsertCostSheet,
  type SelectProcurementOrder,
  type InsertProcurementOrder,
  type SelectProcurementItem,
  type InsertProcurementItem,
  type SelectStockPolicy,
  type InsertStockPolicy,
  type SelectAuditLog,
  type InsertAuditLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;

  // Suppliers
  getSuppliers(): Promise<SelectSupplier[]>;
  getSupplier(id: string): Promise<SelectSupplier | null>;
  createSupplier(supplier: InsertSupplier): Promise<SelectSupplier>;
  updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<SelectSupplier>;

  // SupplierItems
  getSupplierItems(supplierId?: string): Promise<SelectSupplierItem[]>;
  getSupplierItem(id: string): Promise<SelectSupplierItem | null>;
  createSupplierItem(item: InsertSupplierItem): Promise<SelectSupplierItem>;
  updateSupplierItem(id: string, item: Partial<InsertSupplierItem>): Promise<SelectSupplierItem>;

  // InventoryItems
  getInventoryItems(): Promise<SelectInventoryItem[]>;
  getInventoryItem(id: string): Promise<SelectInventoryItem | null>;
  createInventoryItem(item: InsertInventoryItem): Promise<SelectInventoryItem>;
  updateInventoryItem(id: string, item: Partial<InsertInventoryItem>): Promise<SelectInventoryItem>;

  // Products
  getProducts(options?: { status?: string }): Promise<SelectProduct[]>;
  getProduct(id: string): Promise<SelectProduct | null>;
  createProduct(product: InsertProduct): Promise<SelectProduct>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<SelectProduct>;

  // ProductVariants
  getProductVariants(productId: string): Promise<SelectProductVariant[]>;
  getProductVariant(id: string): Promise<SelectProductVariant | null>;
  createProductVariant(variant: InsertProductVariant): Promise<SelectProductVariant>;
  updateProductVariant(id: string, variant: Partial<InsertProductVariant>): Promise<SelectProductVariant>;

  // InventoryMaps
  getInventoryMaps(variantId?: string): Promise<SelectInventoryMap[]>;
  createInventoryMap(map: InsertInventoryMap): Promise<SelectInventoryMap>;

  // CostSheets
  getCostSheets(variantId: string): Promise<SelectCostSheet[]>;
  getLatestCostSheet(variantId: string): Promise<SelectCostSheet | null>;
  createCostSheet(sheet: InsertCostSheet): Promise<SelectCostSheet>;

  // ProcurementOrders
  getProcurementOrders(): Promise<SelectProcurementOrder[]>;
  getProcurementOrder(id: string): Promise<SelectProcurementOrder | null>;
  createProcurementOrder(order: InsertProcurementOrder): Promise<SelectProcurementOrder>;
  updateProcurementOrder(id: string, order: Partial<InsertProcurementOrder>): Promise<SelectProcurementOrder>;

  // ProcurementItems
  getProcurementItems(orderId: string): Promise<SelectProcurementItem[]>;
  createProcurementItem(item: InsertProcurementItem): Promise<SelectProcurementItem>;

  // StockPolicies
  getStockPolicy(variantId: string): Promise<SelectStockPolicy | null>;
  createStockPolicy(policy: InsertStockPolicy): Promise<SelectStockPolicy>;
  updateStockPolicy(variantId: string, policy: Partial<InsertStockPolicy>): Promise<SelectStockPolicy>;

  // AuditLogs
  createAuditLog(log: InsertAuditLog): Promise<SelectAuditLog>;
  getAuditLogs(entityId?: string, entity?: string): Promise<SelectAuditLog[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || null;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  // Suppliers
  async getSuppliers(): Promise<SelectSupplier[]> {
    return await db.select().from(suppliers).orderBy(asc(suppliers.name));
  }

  async getSupplier(id: string): Promise<SelectSupplier | null> {
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id));
    return supplier || null;
  }

  async createSupplier(supplier: InsertSupplier): Promise<SelectSupplier> {
    const [created] = await db.insert(suppliers).values(supplier).returning();
    return created;
  }

  async updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<SelectSupplier> {
    const [updated] = await db
      .update(suppliers)
      .set({ ...supplier, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();
    return updated;
  }

  // SupplierItems
  async getSupplierItems(supplierId?: string): Promise<SelectSupplierItem[]> {
    const query = db.select().from(supplierItems);
    if (supplierId) {
      return await query.where(eq(supplierItems.supplierId, supplierId));
    }
    return await query.orderBy(desc(supplierItems.createdAt));
  }

  async getSupplierItem(id: string): Promise<SelectSupplierItem | null> {
    const [item] = await db.select().from(supplierItems).where(eq(supplierItems.id, id));
    return item || null;
  }

  async createSupplierItem(item: InsertSupplierItem): Promise<SelectSupplierItem> {
    const [created] = await db.insert(supplierItems).values(item).returning();
    return created;
  }

  async updateSupplierItem(id: string, item: Partial<InsertSupplierItem>): Promise<SelectSupplierItem> {
    const [updated] = await db
      .update(supplierItems)
      .set({ ...item, updatedAt: new Date() })
      .where(eq(supplierItems.id, id))
      .returning();
    return updated;
  }

  // InventoryItems
  async getInventoryItems(): Promise<SelectInventoryItem[]> {
    return await db.select().from(inventoryItems).orderBy(desc(inventoryItems.createdAt));
  }

  async getInventoryItem(id: string): Promise<SelectInventoryItem | null> {
    const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, id));
    return item || null;
  }

  async createInventoryItem(item: InsertInventoryItem): Promise<SelectInventoryItem> {
    const [created] = await db.insert(inventoryItems).values(item).returning();
    return created;
  }

  async updateInventoryItem(id: string, item: Partial<InsertInventoryItem>): Promise<SelectInventoryItem> {
    const [updated] = await db
      .update(inventoryItems)
      .set({ ...item, updatedAt: new Date() })
      .where(eq(inventoryItems.id, id))
      .returning();
    return updated;
  }

  // Products
  async getProducts(options?: { status?: string }): Promise<SelectProduct[]> {
    const query = db.select().from(products);
    if (options?.status) {
      return await query.where(eq(products.status, options.status));
    }
    return await query.orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<SelectProduct | null> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || null;
  }

  async createProduct(product: InsertProduct): Promise<SelectProduct> {
    const [created] = await db.insert(products).values(product).returning();
    return created;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<SelectProduct> {
    const [updated] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  // ProductVariants
  async getProductVariants(productId: string): Promise<SelectProductVariant[]> {
    return await db.select().from(productVariants).where(eq(productVariants.productId, productId));
  }

  async getProductVariant(id: string): Promise<SelectProductVariant | null> {
    const [variant] = await db.select().from(productVariants).where(eq(productVariants.id, id));
    return variant || null;
  }

  async createProductVariant(variant: InsertProductVariant): Promise<SelectProductVariant> {
    const [created] = await db.insert(productVariants).values(variant).returning();
    return created;
  }

  async updateProductVariant(id: string, variant: Partial<InsertProductVariant>): Promise<SelectProductVariant> {
    const [updated] = await db
      .update(productVariants)
      .set({ ...variant, updatedAt: new Date() })
      .where(eq(productVariants.id, id))
      .returning();
    return updated;
  }

  // InventoryMaps
  async getInventoryMaps(variantId?: string): Promise<SelectInventoryMap[]> {
    const query = db.select().from(inventoryMaps);
    if (variantId) {
      return await query.where(eq(inventoryMaps.variantId, variantId));
    }
    return await query;
  }

  async createInventoryMap(map: InsertInventoryMap): Promise<SelectInventoryMap> {
    const [created] = await db.insert(inventoryMaps).values(map).returning();
    return created;
  }

  // CostSheets
  async getCostSheets(variantId: string): Promise<SelectCostSheet[]> {
    return await db
      .select()
      .from(costSheets)
      .where(eq(costSheets.variantId, variantId))
      .orderBy(desc(costSheets.version));
  }

  async getLatestCostSheet(variantId: string): Promise<SelectCostSheet | null> {
    const [sheet] = await db
      .select()
      .from(costSheets)
      .where(eq(costSheets.variantId, variantId))
      .orderBy(desc(costSheets.version))
      .limit(1);
    return sheet || null;
  }

  async createCostSheet(sheet: InsertCostSheet): Promise<SelectCostSheet> {
    const [created] = await db.insert(costSheets).values(sheet).returning();
    return created;
  }

  // ProcurementOrders
  async getProcurementOrders(): Promise<SelectProcurementOrder[]> {
    return await db.select().from(procurementOrders).orderBy(desc(procurementOrders.createdAt));
  }

  async getProcurementOrder(id: string): Promise<SelectProcurementOrder | null> {
    const [order] = await db.select().from(procurementOrders).where(eq(procurementOrders.id, id));
    return order || null;
  }

  async createProcurementOrder(order: InsertProcurementOrder): Promise<SelectProcurementOrder> {
    const [created] = await db.insert(procurementOrders).values(order).returning();
    return created;
  }

  async updateProcurementOrder(id: string, order: Partial<InsertProcurementOrder>): Promise<SelectProcurementOrder> {
    const [updated] = await db
      .update(procurementOrders)
      .set({ ...order, updatedAt: new Date() })
      .where(eq(procurementOrders.id, id))
      .returning();
    return updated;
  }

  // ProcurementItems
  async getProcurementItems(orderId: string): Promise<SelectProcurementItem[]> {
    return await db.select().from(procurementItems).where(eq(procurementItems.procurementOrderId, orderId));
  }

  async createProcurementItem(item: InsertProcurementItem): Promise<SelectProcurementItem> {
    const [created] = await db.insert(procurementItems).values(item).returning();
    return created;
  }

  // StockPolicies
  async getStockPolicy(variantId: string): Promise<SelectStockPolicy | null> {
    const [policy] = await db.select().from(stockPolicies).where(eq(stockPolicies.variantId, variantId));
    return policy || null;
  }

  async createStockPolicy(policy: InsertStockPolicy): Promise<SelectStockPolicy> {
    const [created] = await db.insert(stockPolicies).values(policy).returning();
    return created;
  }

  async updateStockPolicy(variantId: string, policy: Partial<InsertStockPolicy>): Promise<SelectStockPolicy> {
    const [updated] = await db
      .update(stockPolicies)
      .set(policy)
      .where(eq(stockPolicies.variantId, variantId))
      .returning();
    return updated;
  }

  // AuditLogs
  async createAuditLog(log: InsertAuditLog): Promise<SelectAuditLog> {
    const [created] = await db.insert(auditLogs).values(log).returning();
    return created;
  }

  async getAuditLogs(entityId?: string, entity?: string): Promise<SelectAuditLog[]> {
    let query = db.select().from(auditLogs);
    if (entityId) {
      query = query.where(eq(auditLogs.entityId, entityId));
    }
    if (entity) {
      query = query.where(eq(auditLogs.entity, entity));
    }
    return await query.orderBy(desc(auditLogs.ts));
  }
}

export const storage = new DatabaseStorage();