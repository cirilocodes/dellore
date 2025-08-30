import {
  users,
  products,
  collections,
  featuredProducts,
  orders,
  orderItems,
  orderStatusHistory,
  carts,
  cartItems,
  wishlists,
  reviews,
  reviewRequests,
  suppliers,
  supplierProducts,
  procurementOrders,
  procurementOrderItems,
  priceHistory,
  settings,
  auditLog,
  productDrafts,
  type User,
  type InsertUser,
  type Product,
  type InsertProduct,
  type Collection,
  type InsertCollection,
  type FeaturedProduct,
  type InsertFeaturedProduct,
  type Order,
  type InsertOrder,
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
  type Supplier,
  type InsertSupplier,
  type SupplierProduct,
  type InsertSupplierProduct,
  type ProcurementOrder,
  type InsertProcurementOrder,
  type ProcurementOrderItem,
  type InsertProcurementOrderItem,
  type PriceHistory,
  type InsertPriceHistory,
  type Settings,
  type InsertSettings,
  type AuditLog,
  type InsertAuditLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";
import { nanoid } from "nanoid";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: InsertUser): Promise<User>;

  // Product operations
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  // Collection operations
  getCollections(): Promise<Collection[]>;
  getCollection(id: string): Promise<Collection | undefined>;
  getCollectionBySlug(slug: string): Promise<Collection | undefined>;
  createCollection(collection: InsertCollection): Promise<Collection>;
  updateCollection(id: string, collection: Partial<InsertCollection>): Promise<Collection | undefined>;

  // Featured products operations
  getFeaturedProducts(): Promise<(FeaturedProduct & { product: Product })[]>;
  addFeaturedProduct(featuredProduct: InsertFeaturedProduct): Promise<FeaturedProduct>;
  removeFeaturedProduct(productId: string): Promise<boolean>;
  updateFeaturedProductOrder(id: string, sortOrder: number): Promise<boolean>;

  // Cart operations
  getCart(userId?: string, sessionId?: string): Promise<(Cart & { items: (CartItem & { product: Product })[] }) | undefined>;
  createCart(cart: InsertCart): Promise<Cart>;
  addCartItem(cartItem: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem | undefined>;
  removeCartItem(id: string): Promise<boolean>;
  clearCart(cartId: string): Promise<boolean>;

  // Order operations
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  getOrderByPaymentReference(paymentReference: string): Promise<Order | undefined>;
  getUserOrders(userId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined>;
  getOrdersWithDetails(): Promise<any[]>;
  updateOrderStatus(orderId: string, updates: {
    status: string;
    notes?: string;
    trackingNumber?: string;
    kartghTrackingNumber?: string;
  }): Promise<boolean>;

  // Wishlist operations
  getUserWishlist(userId: string): Promise<(Wishlist & { product: Product })[]>;
  addToWishlist(wishlist: InsertWishlist): Promise<Wishlist>;
  removeFromWishlist(userId: string, productId: string): Promise<boolean>;

  // Review operations
  getProductReviews(productId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  approveReview(id: string): Promise<Review | undefined>;
  getOrderReviews(orderId: string): Promise<Review[]>;

  // Review request operations
  createReviewRequest(reviewRequest: InsertReviewRequest): Promise<ReviewRequest>;
  getReviewRequest(orderId: string): Promise<ReviewRequest | undefined>;
  updateReviewRequestStatus(id: string, status: string, metadata?: Record<string, any>): Promise<ReviewRequest | undefined>;
  getPendingReviewRequests(): Promise<ReviewRequest[]>;
  getExpiredReviewRequests(): Promise<ReviewRequest[]>;

  // Admin stats
  getAdminStats(): Promise<{
    revenue: string;
    orders: number;
    products: number;
    customers: number;
  }>;

  // Supplier operations
  getSuppliers(): Promise<Supplier[]>;
  getSupplier(id: string): Promise<Supplier | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier | undefined>;
  deleteSupplier(id: string): Promise<boolean>;

  // Supplier Product operations
  getSupplierProducts(supplierId?: string): Promise<(SupplierProduct & { supplier: Supplier })[]>;
  getSupplierProduct(id: string): Promise<SupplierProduct | undefined>;
  createSupplierProduct(supplierProduct: InsertSupplierProduct): Promise<SupplierProduct>;
  updateSupplierProduct(id: string, supplierProduct: Partial<InsertSupplierProduct>): Promise<SupplierProduct | undefined>;
  deleteSupplierProduct(id: string): Promise<boolean>;

  // Inventory operations
  getInventoryItems(viewMode?: string, filters?: Record<string, string>): Promise<Product[]>;
  bulkUpdateProducts(updates: { id: string; updates: Partial<InsertProduct> }[]): Promise<boolean>;
  recomputeProductPricing(productIds: string[]): Promise<boolean>;

  // Procurement operations
  getProcurementOrders(): Promise<(ProcurementOrder & { supplier: Supplier; items: ProcurementOrderItem[] })[]>;
  getProcurementOrder(id: string): Promise<(ProcurementOrder & { supplier: Supplier; items: ProcurementOrderItem[] }) | undefined>;
  createProcurementOrder(order: InsertProcurementOrder): Promise<ProcurementOrder>;
  updateProcurementOrder(id: string, order: Partial<InsertProcurementOrder>): Promise<ProcurementOrder | undefined>;
  addProcurementOrderItems(items: InsertProcurementOrderItem[]): Promise<ProcurementOrderItem[]>;

  // Price History operations
  getPriceHistory(productId: string): Promise<PriceHistory[]>;
  createPriceHistory(priceHistory: InsertPriceHistory): Promise<PriceHistory>;
  approvePriceChange(id: string, approvedBy: string): Promise<PriceHistory | undefined>;

  // Settings operations
  getSettings(category?: string): Promise<Settings[]>;
  getSetting(key: string): Promise<Settings | undefined>;
  updateSetting(key: string, value: string, updatedBy: string): Promise<Settings>;

  // Audit Log operations
  createAuditLog(auditLog: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(filters?: { userId?: string; entityType?: string; entityId?: string }): Promise<AuditLog[]>;

  // Product Draft operations
  getProductDrafts(): Promise<any[]>;
  getProductDraft(id: string): Promise<any | undefined>;
  updateProductDraft(id: string, updates: any): Promise<any>;
  publishProductDraft(id: string): Promise<any>;
  deleteProductDraft(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }

  async upsertUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Product operations
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.isActive, true)).orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Collection operations
  async getCollections(): Promise<Collection[]> {
    return await db.select().from(collections).where(eq(collections.isActive, true)).orderBy(collections.sortOrder);
  }

  async getCollection(id: string): Promise<Collection | undefined> {
    const [collection] = await db.select().from(collections).where(eq(collections.id, id));
    return collection;
  }

  async getCollectionBySlug(slug: string): Promise<Collection | undefined> {
    const [collection] = await db.select().from(collections).where(eq(collections.slug, slug));
    return collection;
  }

  async createCollection(collection: InsertCollection): Promise<Collection> {
    const [newCollection] = await db.insert(collections).values(collection).returning();
    return newCollection;
  }

  async updateCollection(id: string, collection: Partial<InsertCollection>): Promise<Collection | undefined> {
    const [updatedCollection] = await db
      .update(collections)
      .set({ ...collection, updatedAt: new Date() })
      .where(eq(collections.id, id))
      .returning();
    return updatedCollection;
  }

  // Featured products operations
  async getFeaturedProducts(): Promise<(FeaturedProduct & { product: Product })[]> {
    const results = await db
      .select()
      .from(featuredProducts)
      .innerJoin(products, eq(featuredProducts.productId, products.id))
      .where(and(eq(featuredProducts.isActive, true), eq(products.isActive, true)))
      .orderBy(featuredProducts.sortOrder);
    
    return results.map(result => ({
      ...result.featured_products,
      product: result.products
    }));
  }

  async addFeaturedProduct(featuredProduct: InsertFeaturedProduct): Promise<FeaturedProduct> {
    const [newFeaturedProduct] = await db.insert(featuredProducts).values(featuredProduct).returning();
    return newFeaturedProduct;
  }

  async removeFeaturedProduct(productId: string): Promise<boolean> {
    const result = await db.delete(featuredProducts).where(eq(featuredProducts.productId, productId));
    return (result.rowCount ?? 0) > 0;
  }

  async updateFeaturedProductOrder(id: string, sortOrder: number): Promise<boolean> {
    const result = await db
      .update(featuredProducts)
      .set({ sortOrder })
      .where(eq(featuredProducts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Cart operations
  async getCart(userId?: string, sessionId?: string): Promise<(Cart & { items: (CartItem & { product: Product })[] }) | undefined> {
    const whereCondition = userId ? eq(carts.userId, userId) : eq(carts.sessionId, sessionId!);
    
    const [cart] = await db.select().from(carts).where(whereCondition);
    if (!cart) return undefined;

    const items = await db
      .select()
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.cartId, cart.id));

    return {
      ...cart,
      items: items.map(item => ({ ...item.cart_items, product: item.products }))
    };
  }

  async createCart(cart: InsertCart): Promise<Cart> {
    const [newCart] = await db.insert(carts).values(cart).returning();
    return newCart;
  }

  async addCartItem(cartItem: InsertCartItem): Promise<CartItem> {
    const [newCartItem] = await db.insert(cartItems).values(cartItem).returning();
    return newCartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const [updatedCartItem] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return updatedCartItem;
  }

  async removeCartItem(id: string): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async clearCart(cartId: string): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
    return (result.rowCount ?? 0) >= 0;
  }

  // Order operations
  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    return order;
  }

  async getOrderByPaymentReference(paymentReference: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.paymentReference, paymentReference));
    return order;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ ...order, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  async getOrdersWithDetails(): Promise<any[]> {
    try {
      const ordersData = await db.select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        total: orders.total,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        createdAt: orders.createdAt,
        paidAt: orders.paidAt,
        procuredAt: orders.procuredAt,
        shippedAt: orders.shippedAt,
        deliveredAt: orders.deliveredAt,
        trackingNumber: orders.trackingNumber,
        kartghTrackingNumber: orders.kartghTrackingNumber,
        userId: orders.userId,
      }).from(orders)
        .orderBy(desc(orders.createdAt));

      // Get order details with items and customer info
      const ordersWithDetails = await Promise.all(
        ordersData.map(async (order) => {
          // Get order items
          const items = await db.select({
            id: orderItems.id,
            name: orderItems.name,
            size: orderItems.size,
            color: orderItems.color,
            quantity: orderItems.quantity,
            price: orderItems.price,
            total: orderItems.total,
          }).from(orderItems)
            .where(eq(orderItems.orderId, order.id));

          // Get customer info
          const customer = order.userId ? await db.select({
            firstName: users.firstName,
            lastName: users.lastName,
            email: users.email,
          }).from(users)
            .where(eq(users.id, order.userId))
            .limit(1) : [];

          return {
            ...order,
            items,
            customer: customer[0] || { firstName: "", lastName: "", email: "" },
          };
        })
      );

      return ordersWithDetails;
    } catch (error) {
      console.error("Error fetching orders with details:", error);
      return [];
    }
  }

  async updateOrderStatus(orderId: string, updates: {
    status: string;
    notes?: string;
    trackingNumber?: string;
    kartghTrackingNumber?: string;
  }): Promise<boolean> {
    try {
      const updateData: any = { 
        status: updates.status,
        updatedAt: new Date()
      };
      
      // Set timestamps based on status
      const now = new Date();
      switch (updates.status) {
        case "paid":
          updateData.paidAt = now;
          break;
        case "procured":
          updateData.procuredAt = now;
          break;
        case "shipped":
          updateData.shippedAt = now;
          break;
        case "delivered":
          updateData.deliveredAt = now;
          break;
      }

      // Add tracking numbers if provided
      if (updates.trackingNumber !== undefined) {
        updateData.trackingNumber = updates.trackingNumber;
      }
      if (updates.kartghTrackingNumber !== undefined) {
        updateData.kartghTrackingNumber = updates.kartghTrackingNumber;
      }

      // Update order
      await db.update(orders)
        .set(updateData)
        .where(eq(orders.id, orderId));

      // Add status history record if notes provided
      if (updates.notes) {
        await db.insert(orderStatusHistory).values({
          orderId: orderId,
          status: updates.status,
          notes: updates.notes,
          createdAt: now,
        });
      }

      return true;
    } catch (error) {
      console.error("Error updating order status:", error);
      return false;
    }
  }

  // Wishlist operations
  async getUserWishlist(userId: string): Promise<(Wishlist & { product: Product })[]> {
    const results = await db
      .select()
      .from(wishlists)
      .innerJoin(products, eq(wishlists.productId, products.id))
      .where(eq(wishlists.userId, userId));
    
    return results.map(result => ({
      ...result.wishlists,
      product: result.products
    }));
  }

  async addToWishlist(wishlist: InsertWishlist): Promise<Wishlist> {
    const [newWishlist] = await db.insert(wishlists).values(wishlist).returning();
    return newWishlist;
  }

  async removeFromWishlist(userId: string, productId: string): Promise<boolean> {
    const result = await db
      .delete(wishlists)
      .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)));
    return (result.rowCount ?? 0) > 0;
  }

  // Review operations
  async getProductReviews(productId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.productId, productId), eq(reviews.isApproved, true)))
      .orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async approveReview(id: string): Promise<Review | undefined> {
    const [approvedReview] = await db
      .update(reviews)
      .set({ isApproved: true })
      .where(eq(reviews.id, id))
      .returning();
    return approvedReview;
  }

  async getOrderReviews(orderId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.orderId, orderId))
      .orderBy(desc(reviews.createdAt));
  }

  // Review request operations
  async createReviewRequest(reviewRequest: InsertReviewRequest): Promise<ReviewRequest> {
    const [newReviewRequest] = await db.insert(reviewRequests).values(reviewRequest).returning();
    return newReviewRequest;
  }

  async getReviewRequest(orderId: string): Promise<ReviewRequest | undefined> {
    const [reviewRequest] = await db
      .select()
      .from(reviewRequests)
      .where(eq(reviewRequests.orderId, orderId));
    return reviewRequest;
  }

  async updateReviewRequestStatus(id: string, status: string, metadata?: Record<string, any>): Promise<ReviewRequest | undefined> {
    const updateData: Partial<InsertReviewRequest> = { status };
    
    if (status === 'sent') {
      updateData.requestSentAt = new Date();
    } else if (status === 'completed') {
      updateData.reviewSubmittedAt = new Date();
    }
    
    const [updatedRequest] = await db
      .update(reviewRequests)
      .set(updateData)
      .where(eq(reviewRequests.id, id))
      .returning();
    return updatedRequest;
  }

  async getPendingReviewRequests(): Promise<ReviewRequest[]> {
    return await db
      .select()
      .from(reviewRequests)
      .where(eq(reviewRequests.status, 'pending'))
      .orderBy(desc(reviewRequests.createdAt));
  }

  async getExpiredReviewRequests(): Promise<ReviewRequest[]> {
    return await db
      .select()
      .from(reviewRequests)
      .where(and(
        eq(reviewRequests.status, 'sent'),
        sql`${reviewRequests.expiresAt} < NOW()`
      ));
  }

  // Admin stats
  async getAdminStats(): Promise<{
    revenue: string;
    orders: number;
    products: number;
    customers: number;
  }> {
    const [revenueResult] = await db
      .select({ total: sql<number>`sum(${orders.total})` })
      .from(orders)
      .where(eq(orders.paymentStatus, 'paid'));

    const [ordersResult] = await db.select({ count: count() }).from(orders);
    const [productsResult] = await db.select({ count: count() }).from(products);
    const [customersResult] = await db.select({ count: count() }).from(users);

    return {
      revenue: (revenueResult?.total || 0).toFixed(2),
      orders: ordersResult?.count || 0,
      products: productsResult?.count || 0,
      customers: customersResult?.count || 0,
    };
  }

  // Supplier operations
  async getSuppliers(): Promise<Supplier[]> {
    return await db.select().from(suppliers).where(eq(suppliers.isActive, true)).orderBy(suppliers.name);
  }

  async getSupplier(id: string): Promise<Supplier | undefined> {
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id));
    return supplier;
  }

  async createSupplier(supplier: InsertSupplier): Promise<Supplier> {
    const [newSupplier] = await db.insert(suppliers).values(supplier).returning();
    return newSupplier;
  }

  async updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier | undefined> {
    const [updatedSupplier] = await db
      .update(suppliers)
      .set({ ...supplier, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();
    return updatedSupplier;
  }

  async deleteSupplier(id: string): Promise<boolean> {
    const result = await db.update(suppliers).set({ isActive: false }).where(eq(suppliers.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Supplier Product operations
  async getSupplierProducts(supplierId?: string): Promise<(SupplierProduct & { supplier: Supplier })[]> {
    let query = db
      .select()
      .from(supplierProducts)
      .innerJoin(suppliers, eq(supplierProducts.supplierId, suppliers.id))
      .where(eq(supplierProducts.isActive, true));

    if (supplierId) {
      query = query.where(eq(supplierProducts.supplierId, supplierId));
    }

    const results = await query.orderBy(supplierProducts.name);
    
    return results.map(result => ({
      ...result.supplier_products,
      supplier: result.suppliers
    }));
  }

  async getSupplierProduct(id: string): Promise<SupplierProduct | undefined> {
    const [supplierProduct] = await db.select().from(supplierProducts).where(eq(supplierProducts.id, id));
    return supplierProduct;
  }

  async createSupplierProduct(supplierProduct: InsertSupplierProduct): Promise<SupplierProduct> {
    const [newSupplierProduct] = await db.insert(supplierProducts).values(supplierProduct).returning();
    return newSupplierProduct;
  }

  async updateSupplierProduct(id: string, supplierProduct: Partial<InsertSupplierProduct>): Promise<SupplierProduct | undefined> {
    const [updatedSupplierProduct] = await db
      .update(supplierProducts)
      .set({ ...supplierProduct, updatedAt: new Date() })
      .where(eq(supplierProducts.id, id))
      .returning();
    return updatedSupplierProduct;
  }

  async deleteSupplierProduct(id: string): Promise<boolean> {
    const result = await db.update(supplierProducts).set({ isActive: false }).where(eq(supplierProducts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Inventory operations
  async getInventoryItems(viewMode?: string, filters?: Record<string, string>): Promise<Product[]> {
    let query = db.select().from(products);
    
    // Apply view-specific filters
    if (viewMode === "publish-queue") {
      query = query.where(eq(products.status, "ready"));
    }
    
    // Apply additional filters
    if (filters?.status) {
      query = query.where(eq(products.status, filters.status));
    }
    
    return await query.orderBy(desc(products.updatedAt));
  }

  async bulkUpdateProducts(updates: { id: string; updates: Partial<InsertProduct> }[]): Promise<boolean> {
    try {
      await db.transaction(async (tx) => {
        for (const { id, updates: productUpdates } of updates) {
          await tx
            .update(products)
            .set({ ...productUpdates, updatedAt: new Date() })
            .where(eq(products.id, id));
        }
      });
      return true;
    } catch (error) {
      console.error("Bulk update failed:", error);
      return false;
    }
  }

  async recomputeProductPricing(productIds: string[]): Promise<boolean> {
    try {
      // Implementation would recalculate pricing for given products
      // This is a placeholder - actual implementation would use the pricing engine
      return true;
    } catch (error) {
      console.error("Pricing recomputation failed:", error);
      return false;
    }
  }

  // Procurement operations
  async getProcurementOrders(): Promise<(ProcurementOrder & { supplier: Supplier; items: ProcurementOrderItem[] })[]> {
    const orders = await db
      .select()
      .from(procurementOrders)
      .innerJoin(suppliers, eq(procurementOrders.supplierId, suppliers.id))
      .orderBy(desc(procurementOrders.createdAt));

    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await db
          .select()
          .from(procurementOrderItems)
          .where(eq(procurementOrderItems.procurementOrderId, order.procurement_orders.id));

        return {
          ...order.procurement_orders,
          supplier: order.suppliers,
          items,
        };
      })
    );

    return ordersWithItems;
  }

  async getProcurementOrder(id: string): Promise<(ProcurementOrder & { supplier: Supplier; items: ProcurementOrderItem[] }) | undefined> {
    const result = await db
      .select()
      .from(procurementOrders)
      .innerJoin(suppliers, eq(procurementOrders.supplierId, suppliers.id))
      .where(eq(procurementOrders.id, id));

    if (result.length === 0) return undefined;

    const order = result[0];
    const items = await db
      .select()
      .from(procurementOrderItems)
      .where(eq(procurementOrderItems.procurementOrderId, id));

    return {
      ...order.procurement_orders,
      supplier: order.suppliers,
      items,
    };
  }

  async createProcurementOrder(order: InsertProcurementOrder): Promise<ProcurementOrder> {
    const [newOrder] = await db.insert(procurementOrders).values(order).returning();
    return newOrder;
  }

  async updateProcurementOrder(id: string, order: Partial<InsertProcurementOrder>): Promise<ProcurementOrder | undefined> {
    const [updatedOrder] = await db
      .update(procurementOrders)
      .set({ ...order, updatedAt: new Date() })
      .where(eq(procurementOrders.id, id))
      .returning();
    return updatedOrder;
  }

  async addProcurementOrderItems(items: InsertProcurementOrderItem[]): Promise<ProcurementOrderItem[]> {
    const newItems = await db.insert(procurementOrderItems).values(items).returning();
    return newItems;
  }

  // Price History operations
  async getPriceHistory(productId: string): Promise<PriceHistory[]> {
    return await db
      .select()
      .from(priceHistory)
      .where(eq(priceHistory.productId, productId))
      .orderBy(desc(priceHistory.createdAt));
  }

  async createPriceHistory(priceHistoryData: InsertPriceHistory): Promise<PriceHistory> {
    const [newPriceHistory] = await db.insert(priceHistory).values(priceHistoryData).returning();
    return newPriceHistory;
  }

  async approvePriceChange(id: string, approvedBy: string): Promise<PriceHistory | undefined> {
    const [approvedPriceHistory] = await db
      .update(priceHistory)
      .set({ isApproved: true, approvedBy })
      .where(eq(priceHistory.id, id))
      .returning();
    return approvedPriceHistory;
  }

  // Settings operations
  async getSettings(category?: string): Promise<Settings[]> {
    let query = db.select().from(settings);
    
    if (category) {
      query = query.where(eq(settings.category, category));
    }
    
    return await query.orderBy(settings.category, settings.key);
  }

  async getSetting(key: string): Promise<Settings | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting;
  }

  async updateSetting(key: string, value: string, updatedBy: string): Promise<Settings> {
    const [setting] = await db
      .insert(settings)
      .values({ key, value, updatedBy })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedBy, updatedAt: new Date() },
      })
      .returning();
    return setting;
  }

  // Audit Log operations
  async createAuditLog(auditLogData: InsertAuditLog): Promise<AuditLog> {
    const [newAuditLog] = await db.insert(auditLog).values(auditLogData).returning();
    return newAuditLog;
  }

  async getAuditLogs(filters?: { userId?: string; entityType?: string; entityId?: string }): Promise<AuditLog[]> {
    let query = db.select().from(auditLog);
    
    if (filters?.userId) {
      query = query.where(eq(auditLog.userId, filters.userId));
    }
    if (filters?.entityType) {
      query = query.where(eq(auditLog.entityType, filters.entityType));
    }
    if (filters?.entityId) {
      query = query.where(eq(auditLog.entityId, filters.entityId));
    }
    
    return await query.orderBy(desc(auditLog.createdAt));
  }

  // Product Draft operations
  async getProductDrafts(): Promise<any[]> {
    return await db.select().from(productDrafts).orderBy(desc(productDrafts.createdAt));
  }

  async getProductDraft(id: string): Promise<any | undefined> {
    const [draft] = await db.select().from(productDrafts).where(eq(productDrafts.id, id));
    return draft;
  }

  async updateProductDraft(id: string, updates: any): Promise<any> {
    const [updatedDraft] = await db
      .update(productDrafts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(productDrafts.id, id))
      .returning();
    return updatedDraft;
  }

  async publishProductDraft(id: string): Promise<any> {
    // Get the draft
    const [draft] = await db.select().from(productDrafts).where(eq(productDrafts.id, id));
    if (!draft) {
      throw new Error('Product draft not found');
    }

    // Create the product
    const productData = {
      id: nanoid(),
      name: draft.name,
      description: draft.description || '',
      price: draft.basePrice || 0,
      category: draft.category || 'for-all',
      images: draft.imageUrls || [],
      tags: draft.tags || [],
      stockQuantity: draft.stockQuantity || 0,
      slug: draft.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const [product] = await db.insert(products).values(productData).returning();

    // Update draft status
    await db
      .update(productDrafts)
      .set({ status: 'published', updatedAt: new Date() })
      .where(eq(productDrafts.id, id));

    return product;
  }

  async deleteProductDraft(id: string): Promise<boolean> {
    const result = await db.delete(productDrafts).where(eq(productDrafts.id, id));
    return result.rowsAffected > 0;
  }
}

export const storage = new DatabaseStorage();
