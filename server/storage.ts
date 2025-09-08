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
  createUser(user: InsertUser): Promise<User>;
  
  // Products
  getProducts(filters?: { search?: string; collection?: string; minPrice?: number; maxPrice?: number; colors?: string[]; sortBy?: string }): Promise<SelectProduct[]>;
  getProduct(id: string): Promise<SelectProduct | null>;
  getProductBySlug(slug: string): Promise<SelectProduct | null>;
  createProduct(product: InsertProduct): Promise<SelectProduct>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<SelectProduct>;
  
  // Collections
  getCollections(): Promise<SelectCollection[]>;
  getCollection(id: string): Promise<SelectCollection | null>;
  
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
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  // Products
  async getProducts(filters?: { search?: string; collection?: string; minPrice?: number; maxPrice?: number; colors?: string[]; sortBy?: string }): Promise<SelectProduct[]> {
    let query = db.select().from(products).where(eq(products.isActive, true));
    
    // Apply filters
    if (filters?.collection && filters.collection !== 'all') {
      query = query.where(and(
        eq(products.isActive, true),
        eq(products.collectionId, filters.collection)
      ));
    }
    
    if (filters?.minPrice) {
      query = query.where(and(
        eq(products.isActive, true),
        sql`${products.basePrice}::numeric >= ${filters.minPrice}`
      ));
    }
    
    if (filters?.maxPrice) {
      query = query.where(and(
        eq(products.isActive, true),
        sql`${products.basePrice}::numeric <= ${filters.maxPrice}`
      ));
    }
    
    // Search functionality
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      query = query.where(and(
        eq(products.isActive, true),
        sql`(LOWER(${products.name}) LIKE ${searchTerm} OR LOWER(${products.description}) LIKE ${searchTerm})`
      ));
    }
    
    // Apply sorting
    switch (filters?.sortBy) {
      case 'price-low':
        query = query.orderBy(sql`${products.basePrice}::numeric ASC`);
        break;
      case 'price-high':
        query = query.orderBy(sql`${products.basePrice}::numeric DESC`);
        break;
      case 'name':
        query = query.orderBy(asc(products.name));
        break;
      case 'newest':
      default:
        query = query.orderBy(desc(products.createdAt));
        break;
    }
    
    return await query;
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

  // Cart
  async getCart(userId?: string, sessionId?: string): Promise<SelectCart | null> {
    let query = db.select().from(carts);
    
    if (userId) {
      query = query.where(eq(carts.userId, userId));
    } else if (sessionId) {
      query = query.where(eq(carts.sessionId, sessionId));
    } else {
      return null;
    }
    
    const [cart] = await query;
    return cart || null;
  }

  async addToCart(userId: string | null, sessionId: string | null, productId: string, variantId: string | null, quantity: number): Promise<void> {
    // Implementation would go here - for now just a placeholder
    // This would need to handle cart creation if doesn't exist, then add item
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