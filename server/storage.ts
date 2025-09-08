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
  
  // Collections
  getCollections(): Promise<SelectCollection[]>;
  getAdminCollections(filters?: { search?: string }): Promise<SelectCollection[]>;
  getCollection(id: string): Promise<SelectCollection | null>;
  createCollection(collection: InsertCollection): Promise<SelectCollection>;
  updateCollection(id: string, collection: Partial<InsertCollection>): Promise<SelectCollection>;
  deleteCollection(id: string): Promise<void>;
  getCollectionStats(): Promise<Record<string, { productCount: number; totalValue: number }>>;
  
  // Featured Products
  getFeaturedProducts(): Promise<(SelectFeaturedProduct & { product: SelectProduct })[]>;
  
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

  // Collections
  async getCollections(): Promise<SelectCollection[]> {
    return await db.select().from(collections).where(eq(collections.isActive, true)).orderBy(asc(collections.sortOrder));
  }

  async getAdminCollections(filters?: { search?: string }): Promise<SelectCollection[]> {
    let conditions = [];
    
    // Search functionality
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      conditions.push(sql`(LOWER(${collections.name}) LIKE ${searchTerm} OR LOWER(${collections.description}) LIKE ${searchTerm})`);
    }
    
    // Build query
    let query = db.select().from(collections);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(collections.createdAt));
  }

  async getCollection(id: string): Promise<SelectCollection | null> {
    const [collection] = await db.select().from(collections).where(eq(collections.id, id));
    return collection || null;
  }

  async createCollection(collection: InsertCollection): Promise<SelectCollection> {
    const [newCollection] = await db.insert(collections).values({
      ...collection,
      id: sql`gen_random_uuid()`,
      slug: collection.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    }).returning();
    return newCollection;
  }

  async updateCollection(id: string, collection: Partial<InsertCollection>): Promise<SelectCollection> {
    const [updatedCollection] = await db
      .update(collections)
      .set({
        ...collection,
        slug: collection.name ? collection.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') : undefined,
        updatedAt: new Date(),
      })
      .where(eq(collections.id, id))
      .returning();
    return updatedCollection;
  }

  async deleteCollection(id: string): Promise<void> {
    await db.delete(collections).where(eq(collections.id, id));
  }

  async getCollectionStats(): Promise<Record<string, { productCount: number; totalValue: number }>> {
    const stats = await db
      .select({
        collectionId: products.collectionId,
        productCount: count(products.id),
        totalValue: sql<number>`COALESCE(SUM(${products.basePrice}::numeric), 0)`,
      })
      .from(products)
      .where(eq(products.isActive, true))
      .groupBy(products.collectionId);

    return stats.reduce((acc, stat) => {
      if (stat.collectionId) {
        acc[stat.collectionId] = {
          productCount: stat.productCount,
          totalValue: Number(stat.totalValue),
        };
      }
      return acc;
    }, {} as Record<string, { productCount: number; totalValue: number }>);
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