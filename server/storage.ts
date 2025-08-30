import {
  users,
  products,
  collections,
  featuredProducts,
  orders,
  carts,
  cartItems,
  wishlists,
  reviews,
  type User,
  type UpsertUser,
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
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<UpsertUser, 'id'>): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;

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
  getUserOrders(userId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;

  // Wishlist operations
  getUserWishlist(userId: string): Promise<(Wishlist & { product: Product })[]>;
  addToWishlist(wishlist: InsertWishlist): Promise<Wishlist>;
  removeFromWishlist(userId: string, productId: string): Promise<boolean>;

  // Review operations
  getProductReviews(productId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  approveReview(id: string): Promise<Review | undefined>;

  // Admin stats
  getAdminStats(): Promise<{
    revenue: string;
    orders: number;
    products: number;
    customers: number;
  }>;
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

  async createUser(userData: Omit<UpsertUser, 'id'>): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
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

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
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
}

export const storage = new DatabaseStorage();
