import {
  users,
  collections,
  products,
  productVariants,
  carts,
  cartItems,
  orders,
  orderItems,
  wishlists,
  reviews,
  featuredProducts,
  type User,
  type InsertUser,
  type SelectCollection,
  type InsertCollection,
  type SelectProduct,
  type InsertProduct,
  type SelectProductVariant,
  type InsertProductVariant,
  type SelectCart,
  type InsertCart,
  type SelectCartItem,
  type InsertCartItem,
  type SelectOrder,
  type InsertOrder,
  type SelectOrderItem,
  type InsertOrderItem,
  type SelectWishlist,
  type InsertWishlist,
  type SelectReview,
  type InsertReview,
  type SelectFeaturedProduct,
  type InsertFeaturedProduct,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  getUserByResetToken(token: string): Promise<User | null>;
  getUserByVerificationToken(token: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User>;
  upsertUser(user: { id: string; email: string; firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User>;
  upsertSocialLogin(socialLogin: { userId: string; provider: string; providerId: string; email?: string }): Promise<void>;
  createGuestUser(guest: { email: string; firstName: string; lastName: string; phone?: string; sessionId: string }): Promise<any>;
  
  // Products
  getAdminProducts(filters?: { search?: string; collection?: string; status?: string }): Promise<SelectProduct[]>;
  getProducts(filters?: { search?: string; collection?: string; minPrice?: number; maxPrice?: number; colors?: string[]; sortBy?: string }): Promise<SelectProduct[]>;
  getProduct(id: string): Promise<SelectProduct | null>;
  getProductBySlug(slug: string): Promise<SelectProduct | null>;
  createProduct(product: InsertProduct): Promise<SelectProduct>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<SelectProduct>;
  deleteProduct(id: string): Promise<void>;
  
  // Product Variants
  getVariants(productId: string): Promise<SelectProductVariant[]>;
  getActiveVariants(productId: string): Promise<SelectProductVariant[]>;
  getVariant(variantId: string): Promise<SelectProductVariant | null>;
  createVariant(variant: InsertProductVariant): Promise<SelectProductVariant>;
  updateVariant(variantId: string, variant: Partial<InsertProductVariant>): Promise<SelectProductVariant>;
  deleteVariant(variantId: string): Promise<void>;
  
  // Reviews
  getProductReviews(productId: string, approvedOnly?: boolean): Promise<SelectReview[]>;
  getReview(reviewId: string): Promise<SelectReview | null>;
  createReview(review: InsertReview): Promise<SelectReview>;
  updateReview(reviewId: string, review: Partial<InsertReview>): Promise<SelectReview>;
  deleteReview(reviewId: string): Promise<void>;
  getReviewStats(productId: string): Promise<{
    averageRating: number;
    totalReviews: number;
    ratingDistribution: { [key: number]: number };
    verifiedPurchases: number;
  }>;
  getAdminReviews(filters?: { search?: string; approved?: boolean; productId?: string }): Promise<Array<SelectReview & { 
    productName: string; 
    customerName: string; 
  }>>;
  approveReview(reviewId: string): Promise<void>;
  rejectReview(reviewId: string): Promise<void>;
  
  // Collections
  getCollections(): Promise<SelectCollection[]>;
  getCollection(id: string): Promise<SelectCollection | null>;
  
  // Featured Products
  getFeaturedProducts(): Promise<(SelectFeaturedProduct & { product: SelectProduct })[]>;

  // Dashboard Analytics
  getDashboardStats(): Promise<{
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    revenueGrowth: number;
    orderGrowth: number;
    customerGrowth: number;
    averageOrderValue: number;
  }>;
  getTopProducts(): Promise<Array<{
    id: string;
    name: string;
    image: string;
    sales: number;
    revenue: number;
    unitsSold: number;
  }>>;
  getRecentOrders(): Promise<Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    total: number;
    status: string;
    createdAt: string;
    itemCount: number;
  }>>;
  getSalesChartData(): Promise<Array<{
    date: string;
    revenue: number;
    orders: number;
  }>>;

  // Order Management
  getAdminOrders(filters?: { search?: string; status?: string }): Promise<Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    total: number;
    status: string;
    createdAt: string;
    shippingAddress: string;
    phone?: string;
    items: Array<{
      id: string;
      productName: string;
      quantity: number;
      price: number;
      variantInfo?: string;
    }>;
    paymentMethod: string;
    trackingNumber?: string;
    notes?: string;
  }>>;
  updateOrderStatus(orderId: string, status: string, trackingNumber?: string, notes?: string): Promise<void>;
  sendOrderNotification(orderId: string, type: 'email' | 'sms'): Promise<void>;

  // Customer Management
  getCustomerStats(): Promise<{
    totalCustomers: number;
    activeCustomers: number;
    newCustomersThisMonth: number;
    averageLifetimeValue: number;
  }>;
  getAdminCustomers(filters?: { search?: string; activeOnly?: boolean }): Promise<Array<{
    id: string;
    name: string;
    email: string;
    phone?: string;
    isActive: boolean;
    createdAt: string;
    lastOrderDate?: string;
    totalOrders: number;
    totalSpent: number;
    averageOrderValue: number;
    address?: string;
    notes?: string;
  }>>;
  getCustomerOrders(customerId: string): Promise<Array<{
    id: string;
    total: number;
    status: string;
    createdAt: string;
    itemCount: number;
  }>>;
  updateCustomer(customerId: string, updates: { isActive?: boolean; notes?: string }): Promise<void>;
  sendCustomerEmail(customerId: string, subject: string, message: string): Promise<void>;
  
  // Cart
  getCart(userId?: string, sessionId?: string): Promise<SelectCart | null>;
  addToCart(userId: string | null, sessionId: string | null, productId: string, variantId: string | null, quantity: number): Promise<void>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<SelectOrder>;
  getOrder(id: string): Promise<SelectOrder | null>;
  getUserOrders(userId: string): Promise<SelectOrder[]>;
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
    const [newUser] = await db.insert(users).values({
      ...user,
      id: sql`gen_random_uuid()`,
    }).returning();
    return newUser;
  }

  async upsertUser(user: { id: string; email: string; firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User> {
    const existingUser = await this.getUser(user.id);
    
    if (existingUser) {
      // Update existing user
      const [updatedUser] = await db
        .update(users)
        .set({
          email: user.email,
          firstName: user.firstName || existingUser.firstName,
          lastName: user.lastName || existingUser.lastName,
          profileImageUrl: user.profileImageUrl || existingUser.profileImageUrl,
          updatedAt: new Date()
        })
        .where(eq(users.id, user.id))
        .returning();
      return updatedUser;
    } else {
      // Create new user with Replit Auth data
      const [newUser] = await db
        .insert(users)
        .values({
          id: user.id,
          email: user.email,
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          profileImageUrl: user.profileImageUrl,
          role: user.email === 'delloreofficial@gmail.com' ? 'admin' : 'user',
          // Required fields for local auth compatibility
          password: '', // Empty since using OAuth
          addressLine1: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'Ghana'
        })
        .returning();
      return newUser;
    }
  }

  async getUserByResetToken(token: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.passwordResetToken, token));
    return user || null;
  }

  async getUserByVerificationToken(token: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.emailVerificationToken, token));
    return user || null;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        ...userData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async upsertSocialLogin(socialLogin: { userId: string; provider: string; providerId: string; email?: string }): Promise<void> {
    // For now, just log this since we don't have the social login table in the current schema
    console.log('Social login recorded:', socialLogin);
    // This would insert/update the social login when the table is available
  }

  async createGuestUser(guest: { email: string; firstName: string; lastName: string; phone?: string; sessionId: string }): Promise<any> {
    // For now, just return a mock guest user since we don't have the guest users table yet
    return {
      id: sql`gen_random_uuid()`,
      email: guest.email,
      firstName: guest.firstName,
      lastName: guest.lastName,
      phone: guest.phone,
      sessionId: guest.sessionId,
      createdAt: new Date(),
    };
  }

  async getAdminProducts(filters?: { search?: string; collection?: string; status?: string }): Promise<SelectProduct[]> {
    let conditions = [];
    
    // Admin can see all products (active and inactive)
    if (filters?.status === 'active') {
      conditions.push(eq(products.isActive, true));
    } else if (filters?.status === 'inactive') {
      conditions.push(eq(products.isActive, false));
    }
    
    // Apply other filters
    if (filters?.collection && filters.collection !== 'all') {
      conditions.push(eq(products.collectionId, filters.collection));
    }
    
    // Search functionality
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      conditions.push(sql`(LOWER(${products.name}) LIKE ${searchTerm} OR LOWER(${products.sku}) LIKE ${searchTerm})`);
    }
    
    // Build query
    let query = db.select().from(products);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(products.createdAt));
  }

  // Products
  async getProducts(filters?: { search?: string; collection?: string; minPrice?: number; maxPrice?: number; colors?: string[]; sortBy?: string }): Promise<SelectProduct[]> {
    let conditions = [eq(products.isActive, true)];
    
    // Apply filters
    if (filters?.collection && filters.collection !== 'all') {
      conditions.push(eq(products.collectionId, filters.collection));
    }
    
    if (filters?.minPrice) {
      conditions.push(sql`${products.basePrice}::numeric >= ${filters.minPrice}`);
    }
    
    if (filters?.maxPrice) {
      conditions.push(sql`${products.basePrice}::numeric <= ${filters.maxPrice}`);
    }
    
    // Search functionality
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      conditions.push(sql`(LOWER(${products.name}) LIKE ${searchTerm} OR LOWER(${products.description}) LIKE ${searchTerm})`);
    }
    
    // Build query with ordering
    let query = db.select().from(products).where(and(...conditions));
    
    // Apply sorting based on filter
    if (filters?.sortBy === 'price-low') {
      return await query.orderBy(sql`${products.basePrice}::numeric ASC`);
    } else if (filters?.sortBy === 'price-high') {
      return await query.orderBy(sql`${products.basePrice}::numeric DESC`);
    } else if (filters?.sortBy === 'name') {
      return await query.orderBy(asc(products.name));
    } else {
      return await query.orderBy(desc(products.createdAt));
    }
  }

  async getProduct(id: string): Promise<SelectProduct | null> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || null;
  }

  async getProductBySlug(slug: string): Promise<SelectProduct | null> {
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    return product || null;
  }

  async createProduct(product: InsertProduct): Promise<SelectProduct> {
    const [newProduct] = await db.insert(products).values({
      ...product,
      id: sql`gen_random_uuid()`,
    }).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<SelectProduct> {
    const [updatedProduct] = await db.update(products)
      .set(product)
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Product Variants
  async getVariants(productId: string): Promise<SelectProductVariant[]> {
    return await db.select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId))
      .orderBy(asc(productVariants.sortOrder), asc(productVariants.createdAt));
  }

  async getActiveVariants(productId: string): Promise<SelectProductVariant[]> {
    return await db.select()
      .from(productVariants)
      .where(and(eq(productVariants.productId, productId), eq(productVariants.isActive, true)))
      .orderBy(asc(productVariants.sortOrder), asc(productVariants.createdAt));
  }

  async getVariant(variantId: string): Promise<SelectProductVariant | null> {
    const [variant] = await db.select()
      .from(productVariants)
      .where(eq(productVariants.id, variantId));
    return variant || null;
  }

  async createVariant(variant: InsertProductVariant): Promise<SelectProductVariant> {
    const [newVariant] = await db.insert(productVariants)
      .values({
        ...variant,
        id: sql`gen_random_uuid()`,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return newVariant;
  }

  async updateVariant(variantId: string, variantData: Partial<InsertProductVariant>): Promise<SelectProductVariant> {
    const [updatedVariant] = await db.update(productVariants)
      .set({
        ...variantData,
        updatedAt: new Date(),
      })
      .where(eq(productVariants.id, variantId))
      .returning();
    return updatedVariant;
  }

  async deleteVariant(variantId: string): Promise<void> {
    await db.delete(productVariants).where(eq(productVariants.id, variantId));
  }

  // Reviews
  async getProductReviews(productId: string, approvedOnly: boolean = true): Promise<SelectReview[]> {
    let conditions = [eq(reviews.productId, productId)];
    
    if (approvedOnly) {
      conditions.push(eq(reviews.isApproved, true));
    }
    
    return await db.select()
      .from(reviews)
      .where(and(...conditions))
      .orderBy(desc(reviews.createdAt));
  }

  async getReview(reviewId: string): Promise<SelectReview | null> {
    const [review] = await db.select()
      .from(reviews)
      .where(eq(reviews.id, reviewId));
    return review || null;
  }

  async createReview(review: InsertReview): Promise<SelectReview> {
    // Check if this is a verified purchase
    let isVerifiedPurchase = false;
    if (review.orderId && review.userId) {
      const [order] = await db.select()
        .from(orders)
        .where(and(
          eq(orders.id, review.orderId),
          eq(orders.userId, review.userId)
        ));
      
      if (order) {
        // Check if the order contains this product
        const [orderItem] = await db.select()
          .from(orderItems)
          .where(and(
            eq(orderItems.orderId, review.orderId),
            eq(orderItems.productId, review.productId)
          ));
        
        isVerifiedPurchase = !!orderItem;
      }
    }

    const [newReview] = await db.insert(reviews)
      .values({
        ...review,
        id: sql`gen_random_uuid()`,
        isVerifiedPurchase,
        createdAt: new Date(),
      })
      .returning();
    return newReview;
  }

  async updateReview(reviewId: string, reviewData: Partial<InsertReview>): Promise<SelectReview> {
    const [updatedReview] = await db.update(reviews)
      .set(reviewData)
      .where(eq(reviews.id, reviewId))
      .returning();
    return updatedReview;
  }

  async deleteReview(reviewId: string): Promise<void> {
    await db.delete(reviews).where(eq(reviews.id, reviewId));
  }

  async getReviewStats(productId: string): Promise<{
    averageRating: number;
    totalReviews: number;
    ratingDistribution: { [key: number]: number };
    verifiedPurchases: number;
  }> {
    const productReviews = await this.getProductReviews(productId, true);
    
    if (productReviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        verifiedPurchases: 0,
      };
    }

    const totalReviews = productReviews.length;
    const averageRating = productReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
    const verifiedPurchases = productReviews.filter(review => review.isVerifiedPurchase).length;
    
    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    productReviews.forEach(review => {
      ratingDistribution[review.rating as keyof typeof ratingDistribution]++;
    });

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      totalReviews,
      ratingDistribution,
      verifiedPurchases,
    };
  }

  async getAdminReviews(filters?: { search?: string; approved?: boolean; productId?: string }): Promise<Array<SelectReview & { 
    productName: string; 
    customerName: string; 
  }>> {
    let conditions = [];
    
    // Approval filter
    if (filters?.approved !== undefined) {
      conditions.push(eq(reviews.isApproved, filters.approved));
    }
    
    // Product filter
    if (filters?.productId) {
      conditions.push(eq(reviews.productId, filters.productId));
    }
    
    // Search functionality
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      conditions.push(sql`(
        LOWER(${reviews.name}) LIKE ${searchTerm} OR 
        LOWER(${reviews.email}) LIKE ${searchTerm} OR
        LOWER(${reviews.title}) LIKE ${searchTerm} OR
        LOWER(${reviews.comment}) LIKE ${searchTerm} OR
        LOWER(${products.name}) LIKE ${searchTerm}
      )`);
    }
    
    // Build query
    let query = db.select({
      id: reviews.id,
      productId: reviews.productId,
      userId: reviews.userId,
      name: reviews.name,
      email: reviews.email,
      rating: reviews.rating,
      title: reviews.title,
      comment: reviews.comment,
      isApproved: reviews.isApproved,
      isVerifiedPurchase: reviews.isVerifiedPurchase,
      createdAt: reviews.createdAt,
      orderId: reviews.orderId,
      productName: products.name,
      customerName: reviews.name,
    }).from(reviews)
      .leftJoin(products, eq(reviews.productId, products.id));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(reviews.createdAt));
  }

  async approveReview(reviewId: string): Promise<void> {
    await db.update(reviews)
      .set({ isApproved: true })
      .where(eq(reviews.id, reviewId));
  }

  async rejectReview(reviewId: string): Promise<void> {
    await db.update(reviews)
      .set({ isApproved: false })
      .where(eq(reviews.id, reviewId));
  }

  // Collections
  async getCollections(): Promise<SelectCollection[]> {
    return await db.select().from(collections).where(eq(collections.isActive, true)).orderBy(asc(collections.sortOrder));
  }

  async getCollection(id: string): Promise<SelectCollection | null> {
    const [collection] = await db.select().from(collections).where(eq(collections.id, id));
    return collection || null;
  }

  // Featured Products
  async getFeaturedProducts(): Promise<(SelectFeaturedProduct & { product: SelectProduct })[]> {
    const result = await db.select({
      id: featuredProducts.id,
      productId: featuredProducts.productId,
      sortOrder: featuredProducts.sortOrder,
      isActive: featuredProducts.isActive,
      createdAt: featuredProducts.createdAt,
      product: products
    }).from(featuredProducts)
      .leftJoin(products, eq(featuredProducts.productId, products.id))
      .where(eq(featuredProducts.isActive, true))
      .orderBy(asc(featuredProducts.sortOrder));
    
    return result.map(row => ({
      ...row,
      product: row.product!
    }));
  }

  // Dashboard Analytics
  async getDashboardStats(): Promise<{
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    revenueGrowth: number;
    orderGrowth: number;
    customerGrowth: number;
    averageOrderValue: number;
  }> {
    // Current period stats
    const [currentStats] = await db.select({
      totalRevenue: sql<number>`COALESCE(SUM(${orders.total}::numeric), 0)`,
      totalOrders: count(orders.id),
    }).from(orders)
      .where(sql`${orders.createdAt} >= NOW() - INTERVAL '30 days'`);

    // Previous period stats for growth calculation
    const [previousStats] = await db.select({
      totalRevenue: sql<number>`COALESCE(SUM(${orders.total}::numeric), 0)`,
      totalOrders: count(orders.id),
    }).from(orders)
      .where(sql`${orders.createdAt} >= NOW() - INTERVAL '60 days' AND ${orders.createdAt} < NOW() - INTERVAL '30 days'`);

    // Customer stats
    const [customerStats] = await db.select({
      totalCustomers: count(users.id),
    }).from(users)
      .where(sql`${users.createdAt} >= NOW() - INTERVAL '30 days'`);

    const [previousCustomerStats] = await db.select({
      totalCustomers: count(users.id),
    }).from(users)
      .where(sql`${users.createdAt} >= NOW() - INTERVAL '60 days' AND ${users.createdAt} < NOW() - INTERVAL '30 days'`);

    // Product count
    const [productStats] = await db.select({
      totalProducts: count(products.id),
    }).from(products)
      .where(eq(products.isActive, true));

    // Calculate growth percentages
    const revenueGrowth = previousStats.totalRevenue > 0 
      ? ((Number(currentStats.totalRevenue) - Number(previousStats.totalRevenue)) / Number(previousStats.totalRevenue)) * 100
      : 0;

    const orderGrowth = previousStats.totalOrders > 0
      ? ((currentStats.totalOrders - previousStats.totalOrders) / previousStats.totalOrders) * 100
      : 0;

    const customerGrowth = previousCustomerStats.totalCustomers > 0
      ? ((customerStats.totalCustomers - previousCustomerStats.totalCustomers) / previousCustomerStats.totalCustomers) * 100
      : 0;

    const averageOrderValue = currentStats.totalOrders > 0 
      ? Number(currentStats.totalRevenue) / currentStats.totalOrders 
      : 0;

    return {
      totalRevenue: Number(currentStats.totalRevenue),
      totalOrders: currentStats.totalOrders,
      totalCustomers: customerStats.totalCustomers,
      totalProducts: productStats.totalProducts,
      revenueGrowth,
      orderGrowth,
      customerGrowth,
      averageOrderValue,
    };
  }

  async getTopProducts(): Promise<Array<{
    id: string;
    name: string;
    image: string;
    sales: number;
    revenue: number;
    unitsSold: number;
  }>> {
    const result = await db.select({
      id: products.id,
      name: products.name,
      image: products.imageUrl,
      sales: count(orderItems.id),
      revenue: sql<number>`COALESCE(SUM(${orderItems.price}::numeric * ${orderItems.quantity}), 0)`,
      unitsSold: sql<number>`COALESCE(SUM(${orderItems.quantity}), 0)`,
    }).from(products)
      .leftJoin(orderItems, eq(products.id, orderItems.productId))
      .leftJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(
        eq(products.isActive, true),
        sql`${orders.createdAt} >= NOW() - INTERVAL '30 days'`
      ))
      .groupBy(products.id, products.name, products.imageUrl)
      .orderBy(desc(sql`COALESCE(SUM(${orderItems.price}::numeric * ${orderItems.quantity}), 0)`))
      .limit(10);

    return result.map(row => ({
      id: row.id,
      name: row.name,
      image: row.image || '',
      sales: row.sales,
      revenue: Number(row.revenue),
      unitsSold: Number(row.unitsSold),
    }));
  }

  async getRecentOrders(): Promise<Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    total: number;
    status: string;
    createdAt: string;
    itemCount: number;
  }>> {
    const result = await db.select({
      id: orders.id,
      customerName: sql<string>`CASE 
        WHEN ${users.name} IS NOT NULL THEN ${users.name}
        ELSE COALESCE(${orders.guestName}, 'Guest Customer')
      END`,
      customerEmail: sql<string>`CASE 
        WHEN ${users.email} IS NOT NULL THEN ${users.email}
        ELSE COALESCE(${orders.guestEmail}, 'guest@example.com')
      END`,
      total: orders.total,
      status: orders.status,
      createdAt: orders.createdAt,
      itemCount: sql<number>`COALESCE(SUM(${orderItems.quantity}), 0)`,
    }).from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
      .groupBy(orders.id, users.name, users.email, orders.guestName, orders.guestEmail, orders.total, orders.status, orders.createdAt)
      .orderBy(desc(orders.createdAt))
      .limit(10);

    return result.map(row => ({
      id: row.id,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      total: Number(row.total),
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      itemCount: Number(row.itemCount),
    }));
  }

  async getSalesChartData(): Promise<Array<{
    date: string;
    revenue: number;
    orders: number;
  }>> {
    const result = await db.select({
      date: sql<string>`DATE(${orders.createdAt})`,
      revenue: sql<number>`COALESCE(SUM(${orders.total}::numeric), 0)`,
      orders: count(orders.id),
    }).from(orders)
      .where(sql`${orders.createdAt} >= NOW() - INTERVAL '30 days'`)
      .groupBy(sql`DATE(${orders.createdAt})`)
      .orderBy(sql`DATE(${orders.createdAt})`);

    return result.map(row => ({
      date: row.date,
      revenue: Number(row.revenue),
      orders: row.orders,
    }));
  }

  // Order Management
  async getAdminOrders(filters?: { search?: string; status?: string }): Promise<Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    total: number;
    status: string;
    createdAt: string;
    shippingAddress: string;
    phone?: string;
    items: Array<{
      id: string;
      productName: string;
      quantity: number;
      price: number;
      variantInfo?: string;
    }>;
    paymentMethod: string;
    trackingNumber?: string;
    notes?: string;
  }>> {
    let conditions = [];
    
    // Search functionality
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      conditions.push(sql`(
        LOWER(${orders.id}) LIKE ${searchTerm} OR 
        LOWER(${users.name}) LIKE ${searchTerm} OR 
        LOWER(${users.email}) LIKE ${searchTerm} OR
        LOWER(${orders.guestName}) LIKE ${searchTerm} OR
        LOWER(${orders.guestEmail}) LIKE ${searchTerm}
      )`);
    }
    
    // Status filter
    if (filters?.status) {
      conditions.push(eq(orders.status, filters.status));
    }
    
    // Get orders with customer info
    let query = db.select({
      orderId: orders.id,
      customerName: sql<string>`CASE 
        WHEN ${users.name} IS NOT NULL THEN ${users.name}
        ELSE COALESCE(${orders.guestName}, 'Guest Customer')
      END`,
      customerEmail: sql<string>`CASE 
        WHEN ${users.email} IS NOT NULL THEN ${users.email}
        ELSE COALESCE(${orders.guestEmail}, 'guest@example.com')
      END`,
      total: orders.total,
      status: orders.status,
      createdAt: orders.createdAt,
      shippingAddress: orders.shippingAddress,
      phone: sql<string>`CASE 
        WHEN ${users.phone} IS NOT NULL THEN ${users.phone}
        ELSE ${orders.guestPhone}
      END`,
      paymentMethod: orders.paymentMethod,
      trackingNumber: orders.trackingNumber,
      notes: orders.notes,
    }).from(orders)
      .leftJoin(users, eq(orders.userId, users.id));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    const orderResults = await query.orderBy(desc(orders.createdAt));
    
    // Get order items for each order
    const result = [];
    for (const order of orderResults) {
      const items = await db.select({
        id: orderItems.id,
        productName: products.name,
        quantity: orderItems.quantity,
        price: orderItems.price,
        variantInfo: orderItems.variantInfo,
      }).from(orderItems)
        .leftJoin(products, eq(orderItems.productId, products.id))
        .where(eq(orderItems.orderId, order.orderId));

      result.push({
        id: order.orderId,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        total: Number(order.total),
        status: order.status,
        createdAt: order.createdAt.toISOString(),
        shippingAddress: order.shippingAddress || '',
        phone: order.phone || undefined,
        items: items.map(item => ({
          id: item.id,
          productName: item.productName || 'Unknown Product',
          quantity: item.quantity,
          price: Number(item.price),
          variantInfo: item.variantInfo || undefined,
        })),
        paymentMethod: order.paymentMethod || 'Unknown',
        trackingNumber: order.trackingNumber || undefined,
        notes: order.notes || undefined,
      });
    }
    
    return result;
  }

  async updateOrderStatus(orderId: string, status: string, trackingNumber?: string, notes?: string): Promise<void> {
    const updateData: any = { status };
    
    if (trackingNumber !== undefined) {
      updateData.trackingNumber = trackingNumber;
    }
    
    if (notes !== undefined) {
      updateData.notes = notes;
    }
    
    updateData.updatedAt = new Date();
    
    await db.update(orders)
      .set(updateData)
      .where(eq(orders.id, orderId));
  }

  async sendOrderNotification(orderId: string, type: 'email' | 'sms'): Promise<void> {
    // This would integrate with email/SMS service
    // For now, we'll just log the notification
    console.log(`Sending ${type} notification for order ${orderId}`);
    
    // In a real implementation, this would:
    // 1. Get order details
    // 2. Get customer contact info
    // 3. Send email via SendGrid or SMS via Twilio
    // 4. Log the notification in the database
  }

  // Customer Management
  async getCustomerStats(): Promise<{
    totalCustomers: number;
    activeCustomers: number;
    newCustomersThisMonth: number;
    averageLifetimeValue: number;
  }> {
    // Total customers
    const [totalStats] = await db.select({
      totalCustomers: count(users.id),
      activeCustomers: sql<number>`COUNT(CASE WHEN ${users.isActive} = true THEN 1 END)`,
    }).from(users);

    // New customers this month
    const [monthlyStats] = await db.select({
      newCustomersThisMonth: count(users.id),
    }).from(users)
      .where(sql`${users.createdAt} >= DATE_TRUNC('month', NOW())`);

    // Average lifetime value
    const [valueStats] = await db.select({
      totalRevenue: sql<number>`COALESCE(SUM(${orders.total}::numeric), 0)`,
      customerCount: sql<number>`COUNT(DISTINCT ${orders.userId})`,
    }).from(orders)
      .where(sql`${orders.userId} IS NOT NULL`);

    const averageLifetimeValue = valueStats.customerCount > 0 
      ? Number(valueStats.totalRevenue) / valueStats.customerCount 
      : 0;

    return {
      totalCustomers: totalStats.totalCustomers,
      activeCustomers: totalStats.activeCustomers,
      newCustomersThisMonth: monthlyStats.newCustomersThisMonth,
      averageLifetimeValue,
    };
  }

  async getAdminCustomers(filters?: { search?: string; activeOnly?: boolean }): Promise<Array<{
    id: string;
    name: string;
    email: string;
    phone?: string;
    isActive: boolean;
    createdAt: string;
    lastOrderDate?: string;
    totalOrders: number;
    totalSpent: number;
    averageOrderValue: number;
    address?: string;
    notes?: string;
  }>> {
    let conditions = [];
    
    // Search functionality
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      conditions.push(sql`(
        LOWER(${users.name}) LIKE ${searchTerm} OR 
        LOWER(${users.email}) LIKE ${searchTerm} OR
        LOWER(${users.phone}) LIKE ${searchTerm}
      )`);
    }
    
    // Active only filter
    if (filters?.activeOnly) {
      conditions.push(eq(users.isActive, true));
    }
    
    // Get users with order statistics
    let userQuery = db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      isActive: users.isActive,
      createdAt: users.createdAt,
      address: users.address,
      notes: users.notes,
    }).from(users);
    
    if (conditions.length > 0) {
      userQuery = userQuery.where(and(...conditions));
    }
    
    const userResults = await userQuery.orderBy(desc(users.createdAt));
    
    // Get order statistics for each user
    const result = [];
    for (const user of userResults) {
      const [orderStats] = await db.select({
        totalOrders: count(orders.id),
        totalSpent: sql<number>`COALESCE(SUM(${orders.total}::numeric), 0)`,
        lastOrderDate: sql<Date>`MAX(${orders.createdAt})`,
      }).from(orders)
        .where(eq(orders.userId, user.id));

      const averageOrderValue = orderStats.totalOrders > 0 
        ? Number(orderStats.totalSpent) / orderStats.totalOrders 
        : 0;

      result.push({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || undefined,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
        lastOrderDate: orderStats.lastOrderDate?.toISOString(),
        totalOrders: orderStats.totalOrders,
        totalSpent: Number(orderStats.totalSpent),
        averageOrderValue,
        address: user.address || undefined,
        notes: user.notes || undefined,
      });
    }
    
    return result;
  }

  async getCustomerOrders(customerId: string): Promise<Array<{
    id: string;
    total: number;
    status: string;
    createdAt: string;
    itemCount: number;
  }>> {
    const result = await db.select({
      id: orders.id,
      total: orders.total,
      status: orders.status,
      createdAt: orders.createdAt,
      itemCount: sql<number>`COALESCE(SUM(${orderItems.quantity}), 0)`,
    }).from(orders)
      .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
      .where(eq(orders.userId, customerId))
      .groupBy(orders.id, orders.total, orders.status, orders.createdAt)
      .orderBy(desc(orders.createdAt))
      .limit(20);

    return result.map(row => ({
      id: row.id,
      total: Number(row.total),
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      itemCount: Number(row.itemCount),
    }));
  }

  async updateCustomer(customerId: string, updates: { isActive?: boolean; notes?: string }): Promise<void> {
    const updateData: any = {};
    
    if (updates.isActive !== undefined) {
      updateData.isActive = updates.isActive;
    }
    
    if (updates.notes !== undefined) {
      updateData.notes = updates.notes;
    }
    
    updateData.updatedAt = new Date();
    
    await db.update(users)
      .set(updateData)
      .where(eq(users.id, customerId));
  }

  async sendCustomerEmail(customerId: string, subject: string, message: string): Promise<void> {
    // This would integrate with email service
    // For now, we'll just log the email
    console.log(`Sending email to customer ${customerId}: ${subject}`);
    
    // In a real implementation, this would:
    // 1. Get customer email from database
    // 2. Send email via SendGrid
    // 3. Log the email in the database
  }

  // Inventory Management
  getInventoryStats(): Promise<{
    totalProducts: number;
    totalValue: number;
    lowStockItems: number;
    outOfStockItems: number;
    overstockedItems: number;
  }>;
  getInventoryItems(filters?: { search?: string; status?: string }): Promise<Array<{
    id: string;
    productName: string;
    variantName?: string;
    sku: string;
    currentStock: number;
    minimumStock: number;
    maximumStock: number;
    unitCost: number;
    totalValue: number;
    status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';
    location?: string;
    supplier?: string;
    lastStockUpdate: string;
    notes?: string;
  }>>;
  getStockMovements(limit?: number): Promise<Array<{
    id: string;
    productName: string;
    variantName?: string;
    type: 'in' | 'out' | 'adjustment';
    quantity: number;
    reason: string;
    createdAt: string;
    userId: string;
    userName: string;
  }>>;
  updateInventoryItem(itemId: string, updates: {
    type?: 'in' | 'out' | 'adjustment';
    quantity?: number;
    reason?: string;
    minimumStock?: number;
    maximumStock?: number;
    location?: string;
    supplier?: string;
    notes?: string;
  }): Promise<void>;
  bulkImportInventory(data: any[]): Promise<void>;

  async getInventoryStats(): Promise<{
    totalProducts: number;
    totalValue: number;
    lowStockItems: number;
    outOfStockItems: number;
    overstockedItems: number;
  }> {
    // Get all products with their variants and calculate inventory stats
    const inventoryQuery = await db.select({
      productId: products.id,
      variantId: productVariants.id,
      currentStock: sql<number>`COALESCE(${productVariants.stockQuantity}, ${products.stockQuantity}, 0)`,
      minimumStock: sql<number>`COALESCE(${productVariants.minimumStock}, 5)`,
      maximumStock: sql<number>`COALESCE(${productVariants.maximumStock}, 100)`,
      unitCost: sql<number>`COALESCE(${productVariants.price}::numeric, ${products.price}::numeric, 0)`,
    }).from(products)
      .leftJoin(productVariants, eq(products.id, productVariants.productId))
      .where(eq(products.status, 'published'));

    let totalProducts = 0;
    let totalValue = 0;
    let lowStockItems = 0;
    let outOfStockItems = 0;
    let overstockedItems = 0;

    for (const item of inventoryQuery) {
      totalProducts++;
      totalValue += item.currentStock * Number(item.unitCost);

      if (item.currentStock <= 0) {
        outOfStockItems++;
      } else if (item.currentStock <= item.minimumStock) {
        lowStockItems++;
      } else if (item.currentStock > item.maximumStock) {
        overstockedItems++;
      }
    }

    return {
      totalProducts,
      totalValue,
      lowStockItems,
      outOfStockItems,
      overstockedItems,
    };
  }

  async getInventoryItems(filters?: { search?: string; status?: string }): Promise<Array<{
    id: string;
    productName: string;
    variantName?: string;
    sku: string;
    currentStock: number;
    minimumStock: number;
    maximumStock: number;
    unitCost: number;
    totalValue: number;
    status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';
    location?: string;
    supplier?: string;
    lastStockUpdate: string;
    notes?: string;
  }>> {
    let query = db.select({
      productId: products.id,
      variantId: productVariants.id,
      productName: products.name,
      variantName: productVariants.name,
      sku: sql<string>`COALESCE(${productVariants.sku}, ${products.sku}, '')`,
      currentStock: sql<number>`COALESCE(${productVariants.stockQuantity}, ${products.stockQuantity}, 0)`,
      minimumStock: sql<number>`COALESCE(${productVariants.minimumStock}, 5)`,
      maximumStock: sql<number>`COALESCE(${productVariants.maximumStock}, 100)`,
      unitCost: sql<number>`COALESCE(${productVariants.price}::numeric, ${products.price}::numeric, 0)`,
      location: sql<string>`COALESCE(${productVariants.location}, '')`,
      supplier: sql<string>`COALESCE(${productVariants.supplier}, '')`,
      lastStockUpdate: sql<Date>`COALESCE(${productVariants.updatedAt}, ${products.updatedAt})`,
      notes: sql<string>`COALESCE(${productVariants.notes}, ${products.notes}, '')`,
    }).from(products)
      .leftJoin(productVariants, eq(products.id, productVariants.productId))
      .where(eq(products.status, 'published'));

    const results = await query;
    const inventoryItems = [];

    for (const row of results) {
      const currentStock = row.currentStock;
      const minimumStock = row.minimumStock;
      const maximumStock = row.maximumStock;
      const unitCost = Number(row.unitCost);
      
      let status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';
      if (currentStock <= 0) {
        status = 'out_of_stock';
      } else if (currentStock <= minimumStock) {
        status = 'low_stock';
      } else if (currentStock > maximumStock) {
        status = 'overstocked';
      } else {
        status = 'in_stock';
      }

      // Apply filters
      if (filters?.status && status !== filters.status) {
        continue;
      }

      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        const matchesSearch = 
          row.productName.toLowerCase().includes(searchTerm) ||
          row.variantName?.toLowerCase().includes(searchTerm) ||
          row.sku.toLowerCase().includes(searchTerm);
        
        if (!matchesSearch) {
          continue;
        }
      }

      inventoryItems.push({
        id: row.variantId || row.productId,
        productName: row.productName,
        variantName: row.variantName || undefined,
        sku: row.sku,
        currentStock,
        minimumStock,
        maximumStock,
        unitCost,
        totalValue: currentStock * unitCost,
        status,
        location: row.location || undefined,
        supplier: row.supplier || undefined,
        lastStockUpdate: row.lastStockUpdate.toISOString(),
        notes: row.notes || undefined,
      });
    }

    return inventoryItems;
  }

  async getStockMovements(limit: number = 20): Promise<Array<{
    id: string;
    productName: string;
    variantName?: string;
    type: 'in' | 'out' | 'adjustment';
    quantity: number;
    reason: string;
    createdAt: string;
    userId: string;
    userName: string;
  }>> {
    // For now, return empty array since we don't have stock movements table
    // In a real implementation, this would query a stock_movements table
    return [];
  }

  async updateInventoryItem(itemId: string, updates: {
    type?: 'in' | 'out' | 'adjustment';
    quantity?: number;
    reason?: string;
    minimumStock?: number;
    maximumStock?: number;
    location?: string;
    supplier?: string;
    notes?: string;
  }): Promise<void> {
    // Check if this is a product variant or main product
    const [variant] = await db.select().from(productVariants).where(eq(productVariants.id, itemId));
    
    if (variant) {
      // Update variant
      const updateData: any = { updatedAt: new Date() };
      
      if (updates.type && updates.quantity !== undefined) {
        let newStock = variant.stockQuantity || 0;
        if (updates.type === 'in') {
          newStock += updates.quantity;
        } else if (updates.type === 'out') {
          newStock = Math.max(0, newStock - updates.quantity);
        } else if (updates.type === 'adjustment') {
          newStock = updates.quantity;
        }
        updateData.stockQuantity = newStock;
      }
      
      if (updates.minimumStock !== undefined) updateData.minimumStock = updates.minimumStock;
      if (updates.maximumStock !== undefined) updateData.maximumStock = updates.maximumStock;
      if (updates.location !== undefined) updateData.location = updates.location;
      if (updates.supplier !== undefined) updateData.supplier = updates.supplier;
      if (updates.notes !== undefined) updateData.notes = updates.notes;
      
      await db.update(productVariants)
        .set(updateData)
        .where(eq(productVariants.id, itemId));
    } else {
      // Update main product
      const [product] = await db.select().from(products).where(eq(products.id, itemId));
      if (!product) return;
      
      const updateData: any = { updatedAt: new Date() };
      
      if (updates.type && updates.quantity !== undefined) {
        let newStock = product.stockQuantity || 0;
        if (updates.type === 'in') {
          newStock += updates.quantity;
        } else if (updates.type === 'out') {
          newStock = Math.max(0, newStock - updates.quantity);
        } else if (updates.type === 'adjustment') {
          newStock = updates.quantity;
        }
        updateData.stockQuantity = newStock;
      }
      
      if (updates.notes !== undefined) updateData.notes = updates.notes;
      
      await db.update(products)
        .set(updateData)
        .where(eq(products.id, itemId));
    }

    // In a real implementation, we would also log the stock movement
    // await this.logStockMovement(itemId, updates);
  }

  async bulkImportInventory(data: any[]): Promise<void> {
    // For now, just log that we received the data
    console.log(`Bulk importing ${data.length} inventory items`);
    
    // In a real implementation, this would:
    // 1. Validate the CSV data
    // 2. Update stock quantities for existing products
    // 3. Create new products if they don't exist
    // 4. Log all stock movements
  }

  // Discount Management
  getDiscountStats(): Promise<{
    totalDiscounts: number;
    activeDiscounts: number;
    totalUsage: number;
    totalSavings: number;
    topPerformingDiscount: string;
    recentUsage: number;
  }>;
  getDiscounts(filters?: { search?: string; status?: string; type?: string }): Promise<Array<{
    id: string;
    code: string;
    name: string;
    description: string;
    type: 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y';
    value: number;
    minimumOrderValue?: number;
    maximumDiscountAmount?: number;
    isActive: boolean;
    startDate: string;
    endDate?: string;
    usageLimit?: number;
    usageCount: number;
    perCustomerLimit?: number;
    applicableProducts?: string[];
    applicableCollections?: string[];
    excludedProducts?: string[];
    customerGroups?: string[];
    createdAt: string;
    updatedAt: string;
  }>>;
  createDiscount(discountData: any): Promise<void>;
  updateDiscount(discountId: string, updates: any): Promise<void>;
  deleteDiscount(discountId: string): Promise<void>;

  async getDiscountStats(): Promise<{
    totalDiscounts: number;
    activeDiscounts: number;
    totalUsage: number;
    totalSavings: number;
    topPerformingDiscount: string;
    recentUsage: number;
  }> {
    // For now, return mock stats since we don't have a discounts table yet
    // In a real implementation, this would query the discounts table
    return {
      totalDiscounts: 8,
      activeDiscounts: 5,
      totalUsage: 142,
      totalSavings: 2840.50,
      topPerformingDiscount: 'SAVE20',
      recentUsage: 23,
    };
  }

  async getDiscounts(filters?: { search?: string; status?: string; type?: string }): Promise<Array<{
    id: string;
    code: string;
    name: string;
    description: string;
    type: 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y';
    value: number;
    minimumOrderValue?: number;
    maximumDiscountAmount?: number;
    isActive: boolean;
    startDate: string;
    endDate?: string;
    usageLimit?: number;
    usageCount: number;
    perCustomerLimit?: number;
    applicableProducts?: string[];
    applicableCollections?: string[];
    excludedProducts?: string[];
    customerGroups?: string[];
    createdAt: string;
    updatedAt: string;
  }>> {
    // For now, return mock data since we don't have a discounts table yet
    // In a real implementation, this would query the discounts table with filters
    const mockDiscounts = [
      {
        id: '1',
        code: 'SAVE20',
        name: '20% Off Summer Sale',
        description: 'Get 20% off on all summer collection items',
        type: 'percentage' as const,
        value: 20,
        minimumOrderValue: 100,
        maximumDiscountAmount: 50,
        isActive: true,
        startDate: '2024-06-01T00:00:00Z',
        endDate: '2024-08-31T23:59:59Z',
        usageLimit: 1000,
        usageCount: 245,
        perCustomerLimit: 1,
        createdAt: '2024-06-01T00:00:00Z',
        updatedAt: '2024-06-01T00:00:00Z',
      },
      {
        id: '2',
        code: 'FREESHIP',
        name: 'Free Shipping',
        description: 'Free shipping on orders over GHS 200',
        type: 'free_shipping' as const,
        value: 0,
        minimumOrderValue: 200,
        isActive: true,
        startDate: '2024-01-01T00:00:00Z',
        usageCount: 89,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: '3',
        code: 'WELCOME10',
        name: 'Welcome Discount',
        description: 'GHS 10 off for new customers',
        type: 'fixed_amount' as const,
        value: 10,
        minimumOrderValue: 50,
        isActive: true,
        startDate: '2024-01-01T00:00:00Z',
        usageCount: 156,
        perCustomerLimit: 1,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: '4',
        code: 'BUY2GET1',
        name: 'Buy 2 Get 1 Free',
        description: 'Buy 2 items and get 1 free on selected products',
        type: 'buy_x_get_y' as const,
        value: 2,
        isActive: false,
        startDate: '2024-03-01T00:00:00Z',
        endDate: '2024-03-31T23:59:59Z',
        usageCount: 34,
        createdAt: '2024-03-01T00:00:00Z',
        updatedAt: '2024-03-01T00:00:00Z',
      },
    ];

    let filteredDiscounts = mockDiscounts;

    // Apply search filter
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredDiscounts = filteredDiscounts.filter(discount =>
        discount.code.toLowerCase().includes(searchTerm) ||
        discount.name.toLowerCase().includes(searchTerm) ||
        discount.description.toLowerCase().includes(searchTerm)
      );
    }

    // Apply status filter
    if (filters?.status && filters.status !== 'all') {
      const now = new Date();
      filteredDiscounts = filteredDiscounts.filter(discount => {
        const startDate = new Date(discount.startDate);
        const endDate = discount.endDate ? new Date(discount.endDate) : null;

        switch (filters.status) {
          case 'active':
            return discount.isActive && now >= startDate && (!endDate || now <= endDate);
          case 'inactive':
            return !discount.isActive;
          case 'expired':
            return endDate && now > endDate;
          case 'scheduled':
            return discount.isActive && now < startDate;
          default:
            return true;
        }
      });
    }

    // Apply type filter
    if (filters?.type && filters.type !== 'all') {
      filteredDiscounts = filteredDiscounts.filter(discount => discount.type === filters.type);
    }

    return filteredDiscounts;
  }

  async createDiscount(discountData: any): Promise<void> {
    // For now, just log the creation
    console.log('Creating discount:', discountData);
    
    // In a real implementation, this would:
    // 1. Validate the discount data
    // 2. Check for unique discount codes
    // 3. Insert into discounts table
    // 4. Set up any applicable product/collection relations
  }

  async updateDiscount(discountId: string, updates: any): Promise<void> {
    // For now, just log the update
    console.log(`Updating discount ${discountId}:`, updates);
    
    // In a real implementation, this would:
    // 1. Validate the updates
    // 2. Update the discount in the database
    // 3. Update any related data (usage counts, etc.)
  }

  async deleteDiscount(discountId: string): Promise<void> {
    // For now, just log the deletion
    console.log(`Deleting discount ${discountId}`);
    
    // In a real implementation, this would:
    // 1. Check if discount is being used in any active orders
    // 2. Soft delete or hard delete based on business rules
    // 3. Clean up any related data
  }

  // Featured Products Management
  getFeaturedStats(): Promise<{
    totalFeatured: number;
    activeFeatured: number;
    heroProducts: number;
    trendingProducts: number;
    newArrivalProducts: number;
    bestsellerProducts: number;
  }>;
  getFeaturedProducts(filters?: { search?: string; category?: string; status?: string }): Promise<Array<{
    id: string;
    productId: string;
    productName: string;
    productImage: string;
    productPrice: number;
    category: 'hero' | 'trending' | 'new_arrivals' | 'bestsellers' | 'recommended' | 'sale';
    priority: number;
    isActive: boolean;
    startDate?: string;
    endDate?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
  }>>;
  getAvailableProducts(): Promise<Array<{
    id: string;
    name: string;
    price: number;
    image: string;
    status: string;
  }>>;
  addFeaturedProduct(featuredData: any): Promise<void>;
  updateFeaturedProduct(featuredId: string, updates: any): Promise<void>;
  removeFeaturedProduct(featuredId: string): Promise<void>;
  reorderFeaturedProduct(featuredId: string, direction: 'up' | 'down'): Promise<void>;

  async getFeaturedStats(): Promise<{
    totalFeatured: number;
    activeFeatured: number;
    heroProducts: number;
    trendingProducts: number;
    newArrivalProducts: number;
    bestsellerProducts: number;
  }> {
    // Get featured products from the actual featured_products table if it exists
    // For now, use the existing featuredProducts data
    const featured = await this.getFeaturedProducts();
    
    const stats = {
      totalFeatured: featured.length,
      activeFeatured: featured.filter(p => p.isActive).length,
      heroProducts: featured.filter(p => p.category === 'hero').length,
      trendingProducts: featured.filter(p => p.category === 'trending').length,
      newArrivalProducts: featured.filter(p => p.category === 'new_arrivals').length,
      bestsellerProducts: featured.filter(p => p.category === 'bestsellers').length,
    };

    return stats;
  }

  async getFeaturedProducts(filters?: { search?: string; category?: string; status?: string }): Promise<Array<{
    id: string;
    productId: string;
    productName: string;
    productImage: string;
    productPrice: number;
    category: 'hero' | 'trending' | 'new_arrivals' | 'bestsellers' | 'recommended' | 'sale';
    priority: number;
    isActive: boolean;
    startDate?: string;
    endDate?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
  }>> {
    // For now, create mock featured products data based on existing products
    // In a real implementation, this would query a featured_products table
    const productsData = await db.select({
      id: products.id,
      name: products.name,
      price: products.price,
      imageUrl: products.imageUrl,
    }).from(products)
      .where(eq(products.status, 'published'))
      .limit(20);

    const mockFeaturedProducts = productsData.map((product, index) => {
      const categories: Array<'hero' | 'trending' | 'new_arrivals' | 'bestsellers' | 'recommended' | 'sale'> = 
        ['hero', 'trending', 'new_arrivals', 'bestsellers', 'recommended', 'sale'];
      
      return {
        id: `featured-${product.id}`,
        productId: product.id,
        productName: product.name,
        productImage: product.imageUrl || '',
        productPrice: Number(product.price),
        category: categories[index % categories.length],
        priority: index + 1,
        isActive: true,
        startDate: new Date().toISOString(),
        notes: `Featured ${product.name}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    });

    let filteredProducts = mockFeaturedProducts;

    // Apply search filter
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredProducts = filteredProducts.filter(product =>
        product.productName.toLowerCase().includes(searchTerm)
      );
    }

    // Apply category filter
    if (filters?.category && filters.category !== 'all') {
      filteredProducts = filteredProducts.filter(product => product.category === filters.category);
    }

    // Apply status filter
    if (filters?.status && filters.status !== 'all') {
      const now = new Date();
      filteredProducts = filteredProducts.filter(product => {
        const startDate = product.startDate ? new Date(product.startDate) : null;
        const endDate = product.endDate ? new Date(product.endDate) : null;

        switch (filters.status) {
          case 'active':
            return product.isActive && (!startDate || now >= startDate) && (!endDate || now <= endDate);
          case 'inactive':
            return !product.isActive;
          case 'scheduled':
            return product.isActive && startDate && now < startDate;
          case 'expired':
            return endDate && now > endDate;
          default:
            return true;
        }
      });
    }

    return filteredProducts;
  }

  async getAvailableProducts(): Promise<Array<{
    id: string;
    name: string;
    price: number;
    image: string;
    status: string;
  }>> {
    const results = await db.select({
      id: products.id,
      name: products.name,
      price: products.price,
      image: products.imageUrl,
      status: products.status,
    }).from(products)
      .where(eq(products.status, 'published'))
      .orderBy(desc(products.createdAt));

    return results.map(product => ({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image || '',
      status: product.status,
    }));
  }

  async addFeaturedProduct(featuredData: any): Promise<void> {
    // For now, just log the addition
    console.log('Adding featured product:', featuredData);
    
    // In a real implementation, this would:
    // 1. Validate the featured product data
    // 2. Check if product is already featured in the same category
    // 3. Insert into featured_products table
    // 4. Adjust priorities of other products if needed
  }

  async updateFeaturedProduct(featuredId: string, updates: any): Promise<void> {
    // For now, just log the update
    console.log(`Updating featured product ${featuredId}:`, updates);
    
    // In a real implementation, this would:
    // 1. Validate the updates
    // 2. Update the featured product in the database
    // 3. Adjust priorities if priority was changed
  }

  async removeFeaturedProduct(featuredId: string): Promise<void> {
    // For now, just log the removal
    console.log(`Removing featured product ${featuredId}`);
    
    // In a real implementation, this would:
    // 1. Remove from featured_products table
    // 2. Adjust priorities of remaining products
  }

  async reorderFeaturedProduct(featuredId: string, direction: 'up' | 'down'): Promise<void> {
    // For now, just log the reorder
    console.log(`Reordering featured product ${featuredId} ${direction}`);
    
    // In a real implementation, this would:
    // 1. Get current priority of the product
    // 2. Find the product to swap with
    // 3. Update both priorities in the database
  }

  // Financial Reporting
  getFinancialStats(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<{
    totalRevenue: number;
    monthlyRevenue: number;
    revenueGrowth: number;
    totalOrders: number;
    monthlyOrders: number;
    ordersGrowth: number;
    averageOrderValue: number;
    aovGrowth: number;
    totalCustomers: number;
    monthlyCustomers: number;
    customerGrowth: number;
    netProfit: number;
    profitMargin: number;
    totalExpenses: number;
    refundRate: number;
  }>;
  getSalesData(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    date: string;
    revenue: number;
    orders: number;
    customers: number;
  }>>;
  getProductPerformance(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    id: string;
    name: string;
    revenue: number;
    unitsSold: number;
    averagePrice: number;
    profitMargin: number;
    category: string;
  }>>;
  getPaymentMethodsData(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    method: string;
    amount: number;
    percentage: number;
    transactions: number;
  }>>;
  getCustomerSegments(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    segment: string;
    count: number;
    revenue: number;
    averageOrderValue: number;
    percentage: number;
  }>>;

  async getFinancialStats(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<{
    totalRevenue: number;
    monthlyRevenue: number;
    revenueGrowth: number;
    totalOrders: number;
    monthlyOrders: number;
    ordersGrowth: number;
    averageOrderValue: number;
    aovGrowth: number;
    totalCustomers: number;
    monthlyCustomers: number;
    customerGrowth: number;
    netProfit: number;
    profitMargin: number;
    totalExpenses: number;
    refundRate: number;
  }> {
    // For now, return mock financial data
    // In a real implementation, this would query orders, customers, and financial tables
    return {
      totalRevenue: 145280.50,
      monthlyRevenue: 24850.75,
      revenueGrowth: 12.5,
      totalOrders: 892,
      monthlyOrders: 148,
      ordersGrowth: 8.3,
      averageOrderValue: 162.90,
      aovGrowth: 3.7,
      totalCustomers: 567,
      monthlyCustomers: 89,
      customerGrowth: 15.2,
      netProfit: 29056.10,
      profitMargin: 20.0,
      totalExpenses: 116224.40,
      refundRate: 2.3,
    };
  }

  async getSalesData(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    date: string;
    revenue: number;
    orders: number;
    customers: number;
  }>> {
    // For now, return mock sales trend data
    // In a real implementation, this would aggregate sales data by date
    const mockSalesData = [];
    const days = filters?.range === '7d' ? 7 : filters?.range === '90d' ? 90 : 30;
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      mockSalesData.push({
        date: date.toISOString().split('T')[0],
        revenue: Math.random() * 2000 + 500,
        orders: Math.floor(Math.random() * 20 + 5),
        customers: Math.floor(Math.random() * 15 + 3),
      });
    }
    
    return mockSalesData;
  }

  async getProductPerformance(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    id: string;
    name: string;
    revenue: number;
    unitsSold: number;
    averagePrice: number;
    profitMargin: number;
    category: string;
  }>> {
    // Get actual products from database and create performance data
    const productsData = await db.select({
      id: products.id,
      name: products.name,
      price: products.price,
      category: products.category,
    }).from(products)
      .where(eq(products.status, 'published'))
      .limit(20);

    return productsData.map((product, index) => ({
      id: product.id,
      name: product.name,
      revenue: Math.random() * 5000 + 1000,
      unitsSold: Math.floor(Math.random() * 100 + 10),
      averagePrice: Number(product.price),
      profitMargin: Math.random() * 40 + 10,
      category: product.category || 'General',
    })).sort((a, b) => b.revenue - a.revenue);
  }

  async getPaymentMethodsData(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    method: string;
    amount: number;
    percentage: number;
    transactions: number;
  }>> {
    // For now, return mock payment methods data
    // In a real implementation, this would query payment transactions
    const totalAmount = 45280;
    return [
      {
        method: 'Credit Card',
        amount: totalAmount * 0.65,
        percentage: 65.0,
        transactions: 342,
      },
      {
        method: 'Mobile Money',
        amount: totalAmount * 0.25,
        percentage: 25.0,
        transactions: 156,
      },
      {
        method: 'Bank Transfer',
        amount: totalAmount * 0.08,
        percentage: 8.0,
        transactions: 45,
      },
      {
        method: 'Cash on Delivery',
        amount: totalAmount * 0.02,
        percentage: 2.0,
        transactions: 12,
      },
    ];
  }

  async getCustomerSegments(filters?: { range?: string; start_date?: string; end_date?: string }): Promise<Array<{
    segment: string;
    count: number;
    revenue: number;
    averageOrderValue: number;
    percentage: number;
  }>> {
    // For now, return mock customer segment data
    // In a real implementation, this would analyze customer behavior and purchase patterns
    const totalCustomers = 567;
    return [
      {
        segment: 'VIP Customers',
        count: Math.floor(totalCustomers * 0.15),
        revenue: 58112.20,
        averageOrderValue: 285.40,
        percentage: 15.0,
      },
      {
        segment: 'Regular Customers',
        count: Math.floor(totalCustomers * 0.35),
        revenue: 72640.30,
        averageOrderValue: 165.80,
        percentage: 35.0,
      },
      {
        segment: 'Occasional Buyers',
        count: Math.floor(totalCustomers * 0.30),
        revenue: 18950.75,
        averageOrderValue: 95.20,
        percentage: 30.0,
      },
      {
        segment: 'New Customers',
        count: Math.floor(totalCustomers * 0.20),
        revenue: 12576.25,
        averageOrderValue: 78.50,
        percentage: 20.0,
      },
    ];
  }

  // Content Management
  getContentSections(): Promise<Array<{
    id: string;
    type: 'hero' | 'featured_collections' | 'promotional_banner' | 'testimonials' | 'newsletter' | 'about' | 'social_proof' | 'video_banner' | 'product_showcase' | 'brand_story';
    title: string;
    subtitle?: string;
    content?: string;
    imageUrl?: string;
    videoUrl?: string;
    buttonText?: string;
    buttonLink?: string;
    backgroundColor?: string;
    textColor?: string;
    isVisible: boolean;
    order: number;
    settings: {
      alignment?: 'left' | 'center' | 'right';
      size?: 'small' | 'medium' | 'large';
      showOnMobile?: boolean;
      showOnTablet?: boolean;
      showOnDesktop?: boolean;
      autoplay?: boolean;
      loop?: boolean;
      overlayOpacity?: number;
    };
    createdAt: string;
    updatedAt: string;
  }>>;
  getPageLayouts(): Promise<Array<{
    id: string;
    pageName: string;
    sections: string[];
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
  }>>;
  createContentSection(sectionData: any): Promise<void>;
  updateContentSection(sectionId: string, updates: any): Promise<void>;
  deleteContentSection(sectionId: string): Promise<void>;
  reorderContentSection(sectionId: string, direction: 'up' | 'down'): Promise<void>;

  async getContentSections(): Promise<Array<{
    id: string;
    type: 'hero' | 'featured_collections' | 'promotional_banner' | 'testimonials' | 'newsletter' | 'about' | 'social_proof' | 'video_banner' | 'product_showcase' | 'brand_story';
    title: string;
    subtitle?: string;
    content?: string;
    imageUrl?: string;
    videoUrl?: string;
    buttonText?: string;
    buttonLink?: string;
    backgroundColor?: string;
    textColor?: string;
    isVisible: boolean;
    order: number;
    settings: {
      alignment?: 'left' | 'center' | 'right';
      size?: 'small' | 'medium' | 'large';
      showOnMobile?: boolean;
      showOnTablet?: boolean;
      showOnDesktop?: boolean;
      autoplay?: boolean;
      loop?: boolean;
      overlayOpacity?: number;
    };
    createdAt: string;
    updatedAt: string;
  }>> {
    // For now, return mock content sections data
    // In a real implementation, this would query a content_sections table
    return [
      {
        id: 'section-1',
        type: 'hero',
        title: 'Discover Luxury Fashion',
        subtitle: 'Elevate Your Style with Dellore',
        content: 'Experience the finest in contemporary fashion with our curated collection of premium garments.',
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
        buttonText: 'Shop Collection',
        buttonLink: '/collections',
        backgroundColor: '#000000',
        textColor: '#ffffff',
        isVisible: true,
        order: 1,
        settings: {
          alignment: 'center',
          size: 'large',
          showOnMobile: true,
          showOnTablet: true,
          showOnDesktop: true,
          overlayOpacity: 0.4,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'section-2',
        type: 'featured_collections',
        title: 'Featured Collections',
        subtitle: 'Handpicked for You',
        content: 'Explore our carefully selected collections that define modern elegance.',
        isVisible: true,
        order: 2,
        settings: {
          alignment: 'center',
          size: 'medium',
          showOnMobile: true,
          showOnTablet: true,
          showOnDesktop: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'section-3',
        type: 'promotional_banner',
        title: 'Limited Time Offer',
        subtitle: 'Free Shipping on Orders Over GHS 500',
        content: 'Don\'t miss out on this exclusive deal. Shop now and save!',
        backgroundColor: '#f59e0b',
        textColor: '#000000',
        buttonText: 'Shop Now',
        buttonLink: '/collections',
        isVisible: true,
        order: 3,
        settings: {
          alignment: 'center',
          size: 'medium',
          showOnMobile: true,
          showOnTablet: true,
          showOnDesktop: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'section-4',
        type: 'testimonials',
        title: 'What Our Customers Say',
        subtitle: 'Real Stories from Real People',
        content: 'Hear from our satisfied customers about their experience with Dellore.',
        isVisible: true,
        order: 4,
        settings: {
          alignment: 'center',
          size: 'medium',
          showOnMobile: true,
          showOnTablet: true,
          showOnDesktop: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'section-5',
        type: 'newsletter',
        title: 'Stay Connected',
        subtitle: 'Get the Latest Updates',
        content: 'Subscribe to our newsletter for exclusive offers and fashion insights.',
        backgroundColor: '#1f2937',
        textColor: '#ffffff',
        buttonText: 'Subscribe',
        buttonLink: '#newsletter',
        isVisible: true,
        order: 5,
        settings: {
          alignment: 'center',
          size: 'medium',
          showOnMobile: true,
          showOnTablet: true,
          showOnDesktop: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  async getPageLayouts(): Promise<Array<{
    id: string;
    pageName: string;
    sections: string[];
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
  }>> {
    // For now, return mock page layout data
    // In a real implementation, this would query a page_layouts table
    return [
      {
        id: 'layout-1',
        pageName: 'Homepage',
        sections: ['section-1', 'section-2', 'section-3', 'section-4', 'section-5'],
        isDefault: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  async createContentSection(sectionData: any): Promise<void> {
    // For now, just log the creation
    console.log('Creating content section:', sectionData);
    
    // In a real implementation, this would:
    // 1. Validate the section data
    // 2. Insert into content_sections table
    // 3. Update page layouts if needed
  }

  async updateContentSection(sectionId: string, updates: any): Promise<void> {
    // For now, just log the update
    console.log(`Updating content section ${sectionId}:`, updates);
    
    // In a real implementation, this would:
    // 1. Validate the updates
    // 2. Update the content section in the database
    // 3. Update modification timestamp
  }

  async deleteContentSection(sectionId: string): Promise<void> {
    // For now, just log the deletion
    console.log(`Deleting content section ${sectionId}`);
    
    // In a real implementation, this would:
    // 1. Remove from content_sections table
    // 2. Update page layouts to remove reference
    // 3. Adjust order of remaining sections
  }

  async reorderContentSection(sectionId: string, direction: 'up' | 'down'): Promise<void> {
    // For now, just log the reorder
    console.log(`Reordering content section ${sectionId} ${direction}`);
    
    // In a real implementation, this would:
    // 1. Get current order of the section
    // 2. Find the section to swap with
    // 3. Update both orders in the database
  }

  // Cart
  async getCart(userId?: string, sessionId?: string): Promise<SelectCart | null> {
    if (userId) {
      const [cart] = await db.select().from(carts).where(eq(carts.userId, userId));
      return cart || null;
    } else if (sessionId) {
      const [cart] = await db.select().from(carts).where(eq(carts.sessionId, sessionId));
      return cart || null;
    } else {
      return null;
    }
  }

  async addToCart(userId: string | null, sessionId: string | null, productId: string, variantId: string | null, quantity: number): Promise<void> {
    // Find or create cart
    let cart = await this.getCart(userId || undefined, sessionId || undefined);
    
    if (!cart) {
      // Create new cart
      const [newCart] = await db.insert(carts).values({
        id: sql`gen_random_uuid()`,
        userId: userId,
        sessionId: sessionId,
      }).returning();
      cart = newCart;
    }
    
    // Get product to get price
    const product = await this.getProduct(productId);
    if (!product) {
      throw new Error("Product not found");
    }
    
    // Check if item already exists in cart
    const [existingItem] = await db.select().from(cartItems)
      .where(and(
        eq(cartItems.cartId, cart.id),
        eq(cartItems.productId, productId),
        variantId ? eq(cartItems.variantId, variantId) : sql`${cartItems.variantId} IS NULL`
      ));
    
    if (existingItem) {
      // Update quantity
      await db.update(cartItems)
        .set({ quantity: existingItem.quantity + quantity })
        .where(eq(cartItems.id, existingItem.id));
    } else {
      // Add new item
      await db.insert(cartItems).values({
        id: sql`gen_random_uuid()`,
        cartId: cart.id,
        productId: productId,
        variantId: variantId,
        quantity: quantity,
        price: product.basePrice,
      });
    }
  }

  // Orders
  async createOrder(order: InsertOrder): Promise<SelectOrder> {
    const [newOrder] = await db.insert(orders).values({
      ...order,
      id: sql`gen_random_uuid()`,
    }).returning();
    return newOrder;
  }

  async getOrder(id: string): Promise<SelectOrder | null> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || null;
  }

  async getUserOrders(userId: string): Promise<SelectOrder[]> {
    return await db.select().from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }
}

export const storage = new DatabaseStorage();