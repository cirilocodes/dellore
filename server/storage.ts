import {
  users,
  products,
  variants,
  collections,
  productCollections,
  suppliers,
  supplierItems,
  inventoryMaps,
  stockPolicies,
  costSheets,
  orders,
  orderItems,
  payments,
  procurementOrders,
  procurementItems,
  ledgerEntries,
  auditLogs,
  settings,
  carts,
  cartItems,
  wishlists,
  reviews,
  reviewRequests,
  type User,
  type InsertUser,
  type Product,
  type InsertProduct,
  type Variant,
  type InsertVariant,
  type Collection,
  type InsertCollection,
  type ProductCollection,
  type InsertProductCollection,
  type Supplier,
  type InsertSupplier,
  type SupplierItem,
  type InsertSupplierItem,
  type InventoryMap,
  type InsertInventoryMap,
  type StockPolicy,
  type InsertStockPolicy,
  type CostSheet,
  type InsertCostSheet,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Payment,
  type InsertPayment,
  type ProcurementOrder,
  type InsertProcurementOrder,
  type ProcurementItem,
  type InsertProcurementItem,
  type LedgerEntry,
  type InsertLedgerEntry,
  type AuditLog,
  type InsertAuditLog,
  type Setting,
  type InsertSetting,
  type Cart,
  type InsertCart,
  type CartItem,
  type InsertCartItem,
  type Wishlist,
  type InsertWishlist,
  type Review,
  type InsertReview,
  type ReviewRequest,
  type InsertReviewRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";
import { nanoid } from "nanoid";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;

  // Product operations
  getProducts(options?: {
    collectionId?: string;
    featured?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  updateProductStatus(id: string, status: string): Promise<Product>;

  // Variant operations
  getVariants(productId: string): Promise<Variant[]>;
  getVariant(id: string): Promise<Variant | undefined>;
  createVariant(variant: InsertVariant): Promise<Variant>;
  updateVariant(id: string, variant: Partial<InsertVariant>): Promise<Variant>;

  // Collection operations
  getCollections(): Promise<Collection[]>;
  getCollection(id: string): Promise<Collection | undefined>;
  createCollection(collection: InsertCollection): Promise<Collection>;
  updateCollection(id: string, collection: Partial<InsertCollection>): Promise<Collection>;

  // Supplier operations
  getSuppliers(): Promise<Supplier[]>;
  getSupplier(id: string): Promise<Supplier | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier>;

  // Supplier item operations
  getSupplierItems(supplierId?: string): Promise<SupplierItem[]>;
  getSupplierItem(id: string): Promise<SupplierItem | undefined>;
  createSupplierItem(item: InsertSupplierItem): Promise<SupplierItem>;
  updateSupplierItem(id: string, item: Partial<InsertSupplierItem>): Promise<SupplierItem>;

  // Inventory mapping operations
  getInventoryMaps(variantId?: string): Promise<InventoryMap[]>;
  createInventoryMap(map: InsertInventoryMap): Promise<InventoryMap>;
  updateInventoryMap(id: string, map: Partial<InsertInventoryMap>): Promise<InventoryMap>;

  // Cost sheet operations
  getCostSheet(variantId: string): Promise<CostSheet | undefined>;
  createCostSheet(costSheet: InsertCostSheet): Promise<CostSheet>;
  updateCostSheet(id: string, costSheet: Partial<InsertCostSheet>): Promise<CostSheet>;

  // Order operations
  getUserOrders(userId: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order>;

  // Order item operations
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;

  // Payment operations
  getPayments(orderId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment>;

  // Procurement operations
  getProcurementOrders(): Promise<ProcurementOrder[]>;
  getProcurementOrder(id: string): Promise<ProcurementOrder | undefined>;
  createProcurementOrder(order: InsertProcurementOrder): Promise<ProcurementOrder>;
  updateProcurementOrder(id: string, order: Partial<InsertProcurementOrder>): Promise<ProcurementOrder>;

  // Ledger operations
  getLedgerEntries(options?: {
    orderId?: string;
    category?: string;
    limit?: number;
  }): Promise<LedgerEntry[]>;
  createLedgerEntry(entry: InsertLedgerEntry): Promise<LedgerEntry>;

  // Cart operations
  getCart(userId?: string, sessionId?: string): Promise<{ items: any[] } | undefined>;
  addToCart(userId: string | undefined, sessionId: string, variantId: string, variantId2: string | undefined, quantity: number): Promise<void>;

  // Wishlist operations
  getWishlist(userId: string): Promise<any[]>;
  addToWishlist(userId: string, productId: string): Promise<void>;

  // Admin operations
  getAdminStats(): Promise<any>;
  getFeaturedProducts(): Promise<any[]>;

  // Audit operations
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  // Settings operations
  getSettings(): Promise<Setting[]>;
  getSetting(key: string): Promise<Setting | undefined>;
  updateSetting(key: string, value: string): Promise<Setting>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getProducts(options: {
    collectionId?: string;
    featured?: boolean;
    limit?: number;
    offset?: number;
  } = {}): Promise<Product[]> {
    let query = db.select().from(products);
    
    if (options.collectionId) {
      // Join with productCollections to filter by collection
      query = query.leftJoin(productCollections, eq(products.id, productCollections.productId))
        .where(eq(productCollections.collectionId, options.collectionId));
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    if (options.offset) {
      query = query.offset(options.offset);
    }

    const result = await query;
    return result.map(row => row.products || row);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values(insertProduct)
      .returning();
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async updateProductStatus(id: string, status: string): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({ status, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async getVariants(productId: string): Promise<Variant[]> {
    return await db.select().from(variants).where(eq(variants.productId, productId));
  }

  async getVariant(id: string): Promise<Variant | undefined> {
    const [variant] = await db.select().from(variants).where(eq(variants.id, id));
    return variant || undefined;
  }

  async createVariant(insertVariant: InsertVariant): Promise<Variant> {
    const [variant] = await db
      .insert(variants)
      .values(insertVariant)
      .returning();
    return variant;
  }

  async updateVariant(id: string, updates: Partial<InsertVariant>): Promise<Variant> {
    const [variant] = await db
      .update(variants)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(variants.id, id))
      .returning();
    return variant;
  }

  async getCollections(): Promise<Collection[]> {
    return await db.select().from(collections).orderBy(collections.sortOrder);
  }

  async getCollection(id: string): Promise<Collection | undefined> {
    const [collection] = await db.select().from(collections).where(eq(collections.id, id));
    return collection || undefined;
  }

  async createCollection(insertCollection: InsertCollection): Promise<Collection> {
    const [collection] = await db
      .insert(collections)
      .values(insertCollection)
      .returning();
    return collection;
  }

  async updateCollection(id: string, updates: Partial<InsertCollection>): Promise<Collection> {
    const [collection] = await db
      .update(collections)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(collections.id, id))
      .returning();
    return collection;
  }

  async getSuppliers(): Promise<Supplier[]> {
    return await db.select().from(suppliers).where(eq(suppliers.isActive, true));
  }

  async getSupplier(id: string): Promise<Supplier | undefined> {
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id));
    return supplier || undefined;
  }

  async createSupplier(insertSupplier: InsertSupplier): Promise<Supplier> {
    const [supplier] = await db
      .insert(suppliers)
      .values(insertSupplier)
      .returning();
    return supplier;
  }

  async updateSupplier(id: string, updates: Partial<InsertSupplier>): Promise<Supplier> {
    const [supplier] = await db
      .update(suppliers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();
    return supplier;
  }

  async getSupplierItems(supplierId?: string): Promise<SupplierItem[]> {
    let query = db.select().from(supplierItems);
    
    if (supplierId) {
      query = query.where(eq(supplierItems.supplierId, supplierId));
    }
    
    return await query;
  }

  async getSupplierItem(id: string): Promise<SupplierItem | undefined> {
    const [item] = await db.select().from(supplierItems).where(eq(supplierItems.id, id));
    return item || undefined;
  }

  async createSupplierItem(insertItem: InsertSupplierItem): Promise<SupplierItem> {
    const [item] = await db
      .insert(supplierItems)
      .values(insertItem)
      .returning();
    return item;
  }

  async updateSupplierItem(id: string, updates: Partial<InsertSupplierItem>): Promise<SupplierItem> {
    const [item] = await db
      .update(supplierItems)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(supplierItems.id, id))
      .returning();
    return item;
  }

  async getInventoryMaps(variantId?: string): Promise<InventoryMap[]> {
    let query = db.select().from(inventoryMaps);
    
    if (variantId) {
      query = query.where(eq(inventoryMaps.variantId, variantId));
    }
    
    return await query;
  }

  async createInventoryMap(insertMap: InsertInventoryMap): Promise<InventoryMap> {
    const [map] = await db
      .insert(inventoryMaps)
      .values(insertMap)
      .returning();
    return map;
  }

  async updateInventoryMap(id: string, updates: Partial<InsertInventoryMap>): Promise<InventoryMap> {
    const [map] = await db
      .update(inventoryMaps)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(inventoryMaps.id, id))
      .returning();
    return map;
  }

  async getCostSheet(variantId: string): Promise<CostSheet | undefined> {
    const [costSheet] = await db.select().from(costSheets).where(eq(costSheets.variantId, variantId));
    return costSheet || undefined;
  }

  async createCostSheet(insertCostSheet: InsertCostSheet): Promise<CostSheet> {
    const [costSheet] = await db
      .insert(costSheets)
      .values(insertCostSheet)
      .returning();
    return costSheet;
  }

  async updateCostSheet(id: string, updates: Partial<InsertCostSheet>): Promise<CostSheet> {
    const [costSheet] = await db
      .update(costSheets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(costSheets.id, id))
      .returning();
    return costSheet;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values({
        ...insertOrder,
        orderNumber: `DLR-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`
      })
      .returning();
    return order;
  }

  async updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async createOrderItem(insertItem: InsertOrderItem): Promise<OrderItem> {
    const [item] = await db
      .insert(orderItems)
      .values(insertItem)
      .returning();
    return item;
  }

  async getPayments(orderId: string): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.orderId, orderId));
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const [payment] = await db
      .insert(payments)
      .values(insertPayment)
      .returning();
    return payment;
  }

  async updatePayment(id: string, updates: Partial<InsertPayment>): Promise<Payment> {
    const [payment] = await db
      .update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    return payment;
  }

  async getProcurementOrders(): Promise<ProcurementOrder[]> {
    return await db.select().from(procurementOrders).orderBy(desc(procurementOrders.createdAt));
  }

  async getProcurementOrder(id: string): Promise<ProcurementOrder | undefined> {
    const [order] = await db.select().from(procurementOrders).where(eq(procurementOrders.id, id));
    return order || undefined;
  }

  async createProcurementOrder(insertOrder: InsertProcurementOrder): Promise<ProcurementOrder> {
    const [order] = await db
      .insert(procurementOrders)
      .values({
        ...insertOrder,
        poNumber: `PO-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`
      })
      .returning();
    return order;
  }

  async updateProcurementOrder(id: string, updates: Partial<InsertProcurementOrder>): Promise<ProcurementOrder> {
    const [order] = await db
      .update(procurementOrders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(procurementOrders.id, id))
      .returning();
    return order;
  }

  async getLedgerEntries(options: {
    orderId?: string;
    category?: string;
    limit?: number;
  } = {}): Promise<LedgerEntry[]> {
    let query = db.select().from(ledgerEntries);
    
    if (options.orderId) {
      query = query.where(eq(ledgerEntries.orderId, options.orderId));
    }
    
    if (options.category) {
      query = query.where(eq(ledgerEntries.category, options.category));
    }
    
    if (options.limit) {
      query = query.limit(options.limit);
    }
    
    return await query.orderBy(desc(ledgerEntries.createdAt));
  }

  async createLedgerEntry(insertEntry: InsertLedgerEntry): Promise<LedgerEntry> {
    const [entry] = await db
      .insert(ledgerEntries)
      .values(insertEntry)
      .returning();
    return entry;
  }

  async getCart(userId?: string, sessionId?: string): Promise<{ items: any[] } | undefined> {
    if (!userId && !sessionId) {
      return { items: [] };
    }

    let cartQuery = db.select().from(carts);
    
    if (userId) {
      cartQuery = cartQuery.where(eq(carts.userId, userId));
    } else if (sessionId) {
      cartQuery = cartQuery.where(eq(carts.sessionId, sessionId));
    }

    const [cart] = await cartQuery;
    
    if (!cart) {
      return { items: [] };
    }

    const items = await db.select().from(cartItems).where(eq(cartItems.cartId, cart.id));
    
    return { items };
  }

  async addToCart(userId: string | undefined, sessionId: string, variantId: string, variantId2: string | undefined, quantity: number): Promise<void> {
    // Get or create cart
    let cart;
    if (userId) {
      [cart] = await db.select().from(carts).where(eq(carts.userId, userId));
    } else {
      [cart] = await db.select().from(carts).where(eq(carts.sessionId, sessionId));
    }

    if (!cart) {
      [cart] = await db
        .insert(carts)
        .values({
          userId,
          sessionId: userId ? undefined : sessionId,
        })
        .returning();
    }

    // Get variant to get price
    const [variant] = await db.select().from(variants).where(eq(variants.id, variantId));
    
    if (!variant) {
      throw new Error("Variant not found");
    }

    // Add or update cart item
    const [existingItem] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.variantId, variantId)));

    if (existingItem) {
      await db
        .update(cartItems)
        .set({ quantity: existingItem.quantity + quantity })
        .where(eq(cartItems.id, existingItem.id));
    } else {
      await db
        .insert(cartItems)
        .values({
          cartId: cart.id,
          variantId,
          quantity,
          price: variant.price,
        });
    }
  }

  async getWishlist(userId: string): Promise<any[]> {
    return await db.select().from(wishlists).where(eq(wishlists.userId, userId));
  }

  async addToWishlist(userId: string, productId: string): Promise<void> {
    await db
      .insert(wishlists)
      .values({
        userId,
        productId,
      })
      .onConflictDoNothing();
  }

  async getAdminStats(): Promise<any> {
    const [productCount] = await db.select({ count: count() }).from(products);
    const [orderCount] = await db.select({ count: count() }).from(orders);
    
    return {
      products: productCount.count,
      orders: orderCount.count,
      revenue: "0.00",
    };
  }

  async getFeaturedProducts(): Promise<any[]> {
    // For now, return empty array as we need to implement featured product logic
    return [];
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db
      .insert(auditLogs)
      .values(insertLog)
      .returning();
    return log;
  }

  async getSettings(): Promise<Setting[]> {
    return await db.select().from(settings);
  }

  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting || undefined;
  }

  async updateSetting(key: string, value: string): Promise<Setting> {
    const [setting] = await db
      .update(settings)
      .set({ value, updatedAt: new Date() })
      .where(eq(settings.key, key))
      .returning();
    return setting;
  }
}

export const storage = new DatabaseStorage();