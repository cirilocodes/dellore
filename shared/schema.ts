import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  phone: varchar("phone"),
  profileImageUrl: varchar("profile_image_url"),
  // Address fields
  addressLine1: varchar("address_line_1"),
  addressLine2: varchar("address_line_2"),
  city: varchar("city"),
  state: varchar("state"),
  postalCode: varchar("postal_code"),
  country: varchar("country").default("Ghana"),
  role: varchar("role").default("user"), // user, admin
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Collections table
export const collections = pgTable("collections", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  imageUrl: varchar("image_url"),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Products table
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  shortDescription: text("short_description"),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: decimal("compare_at_price", { precision: 10, scale: 2 }),
  sku: varchar("sku", { length: 100 }).unique(),
  collectionId: uuid("collection_id").references(() => collections.id),
  supplierProductId: uuid("supplier_product_id").references(() => supplierProducts.id),
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  stockQuantity: integer("stock_quantity").default(0),
  reservedQuantity: integer("reserved_quantity").default(0),
  pendingQuantity: integer("pending_quantity").default(0),
  lowStockThreshold: integer("low_stock_threshold").default(5),
  visibleStock: integer("visible_stock").default(5), // show "only X left" when stock <= this
  imageUrls: text("image_urls").array(),
  tags: text("tags").array(),
  sizes: text("sizes").array(), // S, M, L, XL
  colors: text("colors").array(), // black, white, gold
  // Advanced pricing fields
  supplierCost: decimal("supplier_cost", { precision: 10, scale: 2 }),
  supplierCurrency: varchar("supplier_currency").default("USD"),
  fxRate: decimal("fx_rate", { precision: 10, scale: 6 }).default("1.0"),
  intlShipping: decimal("intl_shipping", { precision: 10, scale: 2 }).default("0"),
  localShipping: decimal("local_shipping", { precision: 10, scale: 2 }).default("0"),
  duties: decimal("duties", { precision: 10, scale: 2 }).default("0"),
  feesPercentage: decimal("fees_percentage", { precision: 5, scale: 2 }).default("0"),
  miscCosts: decimal("misc_costs", { precision: 10, scale: 2 }).default("0"),
  landedCost: decimal("landed_cost", { precision: 10, scale: 2 }),
  pricingRule: varchar("pricing_rule").default("multiplier"), // multiplier, margin, fixed
  pricingArgument: decimal("pricing_argument", { precision: 10, scale: 2 }).default("1.5"),
  markdownPercentage: decimal("markdown_percentage", { precision: 5, scale: 2 }).default("0"),
  psychologicalRounding: varchar("psychological_rounding").default("none"), // none, 99, 95
  computedMargin: decimal("computed_margin", { precision: 5, scale: 2 }),
  profit: decimal("profit", { precision: 10, scale: 2 }),
  // Inventory policy
  inventoryPolicy: varchar("inventory_policy").default("stock"), // stock, order_first
  leadTimeDays: integer("lead_time_days").default(0),
  status: varchar("status").default("draft"), // draft, ready, published
  publishedAt: timestamp("published_at"),
  lastPriceUpdate: timestamp("last_price_update"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Featured products table (admin-curated for homepage)
export const featuredProducts = pgTable("featured_products", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Product variants table
export const productVariants = pgTable("product_variants", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  size: varchar("size", { length: 10 }),
  color: varchar("color", { length: 50 }),
  sku: varchar("sku", { length: 100 }).unique(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  stockQuantity: integer("stock_quantity").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Cart table
export const carts = pgTable("carts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  sessionId: varchar("session_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cart items table
export const cartItems = pgTable("cart_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  cartId: uuid("cart_id").references(() => carts.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => products.id).notNull(),
  variantId: uuid("variant_id").references(() => productVariants.id),
  quantity: integer("quantity").notNull().default(1),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
  userId: varchar("user_id").references(() => users.id),
  email: varchar("email").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  phone: varchar("phone"),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }).default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  
  // Enhanced status tracking: pending → paid → procured → shipped → ready_for_delivery → delivered → completed
  status: varchar("status").default("pending"), 
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, failed, refunded
  paymentMethod: varchar("payment_method"), // paystack, flutterwave, mobile_money
  paymentReference: varchar("payment_reference"),
  
  // Shipping and delivery information
  shippingAddress: jsonb("shipping_address"),
  billingAddress: jsonb("billing_address"),
  trackingNumber: varchar("tracking_number"),
  kartghTrackingNumber: varchar("kartgh_tracking_number"), // Kartgh delivery tracking
  
  // Status timestamps for complete order lifecycle tracking
  paidAt: timestamp("paid_at"),
  procuredAt: timestamp("procured_at"),
  shippedAt: timestamp("shipped_at"),
  readyForDeliveryAt: timestamp("ready_for_delivery_at"),
  deliveredAt: timestamp("delivered_at"),
  completedAt: timestamp("completed_at"),
  
  // Procurement information
  procuredBy: varchar("procured_by"), // Admin user who marked as procured
  supplierOrderReference: varchar("supplier_order_reference"),
  estimatedDeliveryDate: timestamp("estimated_delivery_date"),
  actualDeliveryDate: timestamp("actual_delivery_date"),
  
  notes: text("notes"),
  internalNotes: text("internal_notes"), // Admin-only notes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order items table
export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => products.id).notNull(),
  variantId: uuid("variant_id").references(() => productVariants.id),
  name: varchar("name", { length: 255 }).notNull(),
  size: varchar("size", { length: 10 }),
  color: varchar("color", { length: 50 }),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
});

// Order status history table for tracking status changes
export const orderStatusHistory = pgTable("order_status_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  status: varchar("status").notNull(),
  previousStatus: varchar("previous_status"),
  changedBy: varchar("changed_by"), // Admin user ID or system
  notes: text("notes"),
  metadata: jsonb("metadata"), // Additional data like tracking numbers, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Procurement orders table for managing supplier orders
export const procurementOrders = pgTable("procurement_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  procurementNumber: varchar("procurement_number", { length: 50 }).unique(),
  orderNumber: varchar("order_number", { length: 50 }),
  supplierId: uuid("supplier_id").references(() => suppliers.id),
  supplierName: varchar("supplier_name"),
  status: varchar("status").default("pending"), // pending, ordered, received, cancelled
  totalValue: decimal("total_value", { precision: 10, scale: 2 }),
  currency: varchar("currency").default("USD"),
  expectedDelivery: timestamp("expected_delivery"),
  actualDelivery: timestamp("actual_delivery"),
  emailSent: boolean("email_sent").default(false),
  pdfUrl: varchar("pdf_url"),
  csvUrl: varchar("csv_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Procurement order items table
export const procurementOrderItems = pgTable("procurement_order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  procurementOrderId: uuid("procurement_order_id").references(() => procurementOrders.id, { onDelete: "cascade" }).notNull(),
  supplierProductId: uuid("supplier_product_id").references(() => supplierProducts.id).notNull(),
  customerOrderId: uuid("customer_order_id").references(() => orders.id),
  quantity: integer("quantity").notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }).notNull(),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).notNull(),
  specifications: jsonb("specifications"), // size, color, etc
});

// Wishlist table
export const wishlists = pgTable("wishlists", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }),
  userId: varchar("user_id").references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email").notNull(),
  rating: integer("rating").notNull(), // 1-5
  title: varchar("title", { length: 255 }),
  comment: text("comment"),
  isApproved: boolean("is_approved").default(false),
  isVerifiedPurchase: boolean("is_verified_purchase").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Review requests table for tracking review invitations
export const reviewRequests = pgTable("review_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id").references(() => users.id),
  email: varchar("email").notNull(),
  status: varchar("status").default("pending"), // pending, sent, completed, expired
  requestSentAt: timestamp("request_sent_at"),
  reminderSentAt: timestamp("reminder_sent_at"),
  reviewSubmittedAt: timestamp("review_submitted_at"),
  expiresAt: timestamp("expires_at"), // Review requests expire after 30 days
  createdAt: timestamp("created_at").defaultNow(),
});

// Suppliers table
export const suppliers = pgTable("suppliers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }),
  email: varchar("email").notNull(),
  phone: varchar("phone"),
  contactPerson: varchar("contact_person"),
  contact: varchar("contact"), // phone/contact number
  address: text("address"),
  country: varchar("country").default("Ghana"),
  currency: varchar("currency").default("GHS"),
  paymentTerms: varchar("payment_terms"), // 30 days, 60 days, etc
  leadTime: integer("lead_time").default(7), // days
  minimumOrder: decimal("minimum_order", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Supplier Products (catalog from suppliers)
export const supplierProducts = pgTable("supplier_products", {
  id: uuid("id").defaultRandom().primaryKey(),
  supplierId: uuid("supplier_id").references(() => suppliers.id, { onDelete: "cascade" }).notNull(),
  supplierSku: varchar("supplier_sku", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category"),
  supplierCost: decimal("supplier_cost", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD"),
  moq: integer("moq").default(1), // minimum order quantity
  leadTime: integer("lead_time").default(7),
  imageUrls: text("image_urls").array(),
  specifications: jsonb("specifications"), // flexible product specs
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});


// Price History for tracking price changes
export const priceHistory = pgTable("price_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  oldPrice: decimal("old_price", { precision: 10, scale: 2 }).notNull(),
  newPrice: decimal("new_price", { precision: 10, scale: 2 }).notNull(),
  changePercentage: decimal("change_percentage", { precision: 5, scale: 2 }),
  reason: varchar("reason"), // cost_increase, promotion, market_adjustment, etc
  approvedBy: varchar("approved_by").references(() => users.id),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Global Settings for pricing and business rules
export const settings = pgTable("settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  category: varchar("category"), // pricing, shipping, general, etc
  updatedBy: varchar("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Audit Log for sensitive actions
export const auditLog = pgTable("audit_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  action: varchar("action").notNull(), // login, price_change, order_create, etc
  entityType: varchar("entity_type"), // product, order, user, etc
  entityId: varchar("entity_id"),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  wishlists: many(wishlists),
  reviews: many(reviews),
  carts: many(carts),
}));

export const collectionsRelations = relations(collections, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  collection: one(collections, {
    fields: [products.collectionId],
    references: [collections.id],
  }),
  supplierProduct: one(supplierProducts, {
    fields: [products.supplierProductId],
    references: [supplierProducts.id],
  }),
  variants: many(productVariants),
  cartItems: many(cartItems),
  orderItems: many(orderItems),
  wishlists: many(wishlists),
  reviews: many(reviews),
  featuredProducts: many(featuredProducts),
  priceHistory: many(priceHistory),
}));

export const featuredProductsRelations = relations(featuredProducts, ({ one }) => ({
  product: one(products, {
    fields: [featuredProducts.productId],
    references: [products.id],
  }),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));

export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, {
    fields: [carts.userId],
    references: [users.id],
  }),
  items: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [cartItems.variantId],
    references: [productVariants.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [orderItems.variantId],
    references: [productVariants.id],
  }),
}));

export const wishlistsRelations = relations(wishlists, ({ one }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [wishlists.productId],
    references: [products.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
}));

export const reviewRequestsRelations = relations(reviewRequests, ({ one }) => ({
  order: one(orders, {
    fields: [reviewRequests.orderId],
    references: [orders.id],
  }),
  user: one(users, {
    fields: [reviewRequests.userId],
    references: [users.id],
  }),
}));

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  supplierProducts: many(supplierProducts),
  procurementOrders: many(procurementOrders),
}));

export const supplierProductsRelations = relations(supplierProducts, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [supplierProducts.supplierId],
    references: [suppliers.id],
  }),
  products: many(products),
  procurementOrderItems: many(procurementOrderItems),
}));

export const procurementOrdersRelations = relations(procurementOrders, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [procurementOrders.supplierId],
    references: [suppliers.id],
  }),
  items: many(procurementOrderItems),
}));

export const procurementOrderItemsRelations = relations(procurementOrderItems, ({ one }) => ({
  procurementOrder: one(procurementOrders, {
    fields: [procurementOrderItems.procurementOrderId],
    references: [procurementOrders.id],
  }),
  supplierProduct: one(supplierProducts, {
    fields: [procurementOrderItems.supplierProductId],
    references: [supplierProducts.id],
  }),
  customerOrder: one(orders, {
    fields: [procurementOrderItems.customerOrderId],
    references: [orders.id],
  }),
}));

export const priceHistoryRelations = relations(priceHistory, ({ one }) => ({
  product: one(products, {
    fields: [priceHistory.productId],
    references: [products.id],
  }),
  approvedByUser: one(users, {
    fields: [priceHistory.approvedBy],
    references: [users.id],
  }),
}));

export const settingsRelations = relations(settings, ({ one }) => ({
  updatedByUser: one(users, {
    fields: [settings.updatedBy],
    references: [users.id],
  }),
}));

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  user: one(users, {
    fields: [auditLog.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginUserSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerUserSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const insertCollectionSchema = createInsertSchema(collections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFeaturedProductSchema = createInsertSchema(featuredProducts).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCartSchema = createInsertSchema(carts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
  createdAt: true,
});

export const insertWishlistSchema = createInsertSchema(wishlists).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertReviewRequestSchema = createInsertSchema(reviewRequests).omit({
  id: true,
  createdAt: true,
});

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSupplierProductSchema = createInsertSchema(supplierProducts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProcurementOrderSchema = createInsertSchema(procurementOrders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProcurementOrderItemSchema = createInsertSchema(procurementOrderItems).omit({
  id: true,
});

export const insertPriceHistorySchema = createInsertSchema(priceHistory).omit({
  id: true,
  createdAt: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLog).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type RegisterUser = z.infer<typeof registerUserSchema>;
export type Collection = typeof collections.$inferSelect;
export type InsertCollection = z.infer<typeof insertCollectionSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type FeaturedProduct = typeof featuredProducts.$inferSelect;
export type InsertFeaturedProduct = z.infer<typeof insertFeaturedProductSchema>;
export type ProductVariant = typeof productVariants.$inferSelect;
export type Cart = typeof carts.$inferSelect;
export type InsertCart = z.infer<typeof insertCartSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = z.infer<typeof insertWishlistSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;
export type SupplierProduct = typeof supplierProducts.$inferSelect;
export type InsertSupplierProduct = z.infer<typeof insertSupplierProductSchema>;
export type ProcurementOrder = typeof procurementOrders.$inferSelect;
export type InsertProcurementOrder = z.infer<typeof insertProcurementOrderSchema>;
export type ProcurementOrderItem = typeof procurementOrderItems.$inferSelect;
export type InsertProcurementOrderItem = z.infer<typeof insertProcurementOrderItemSchema>;
export type PriceHistory = typeof priceHistory.$inferSelect;
export type InsertPriceHistory = z.infer<typeof insertPriceHistorySchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type AuditLog = typeof auditLog.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// New order management types
export type OrderStatusHistory = typeof orderStatusHistory.$inferSelect;
export type InsertOrderStatusHistory = z.infer<typeof insertOrderStatusHistorySchema>;

// Missing insert schemas for new tables
export const insertOrderStatusHistorySchema = createInsertSchema(orderStatusHistory).omit({
  id: true,
  createdAt: true,
});

// Enhanced order status types
export const ORDER_STATUSES = {
  PENDING: "pending",
  PAID: "paid", 
  PROCURED: "procured",
  SHIPPED: "shipped",
  READY_FOR_DELIVERY: "ready_for_delivery",
  DELIVERED: "delivered",
  COMPLETED: "completed",
  CANCELLED: "cancelled"
} as const;

export type OrderStatus = typeof ORDER_STATUSES[keyof typeof ORDER_STATUSES];

export const PAYMENT_STATUSES = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed", 
  REFUNDED: "refunded"
} as const;

export type PaymentStatus = typeof PAYMENT_STATUSES[keyof typeof PAYMENT_STATUSES];

export const PROCUREMENT_STATUSES = {
  PENDING: "pending",
  ORDERED: "ordered",
  RECEIVED: "received",
  CANCELLED: "cancelled"
} as const;

export type ProcurementStatus = typeof PROCUREMENT_STATUSES[keyof typeof PROCUREMENT_STATUSES];

export const REVIEW_REQUEST_STATUSES = {
  PENDING: "pending",
  SENT: "sent", 
  COMPLETED: "completed",
  EXPIRED: "expired"
} as const;

export type ReviewRequestStatus = typeof REVIEW_REQUEST_STATUSES[keyof typeof REVIEW_REQUEST_STATUSES];

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Collection = typeof collections.$inferSelect;
export type InsertCollection = z.infer<typeof insertCollectionSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type ReviewRequest = typeof reviewRequests.$inferSelect;
export type InsertReviewRequest = z.infer<typeof insertReviewRequestSchema>;
