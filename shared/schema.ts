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
  serial,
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

// Products table - Core product information
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  shortDescription: text("short_description"),
  imageUrls: text("image_urls").array(),
  tags: text("tags").array(),
  status: varchar("status").default("draft"), // draft, ready, published
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Product variants table - SKUs, sizes, colors, pricing
export const variants = pgTable("variants", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  sku: varchar("sku", { length: 100 }).unique().notNull(),
  size: varchar("size", { length: 50 }),
  color: varchar("color", { length: 50 }),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: decimal("compare_at_price", { precision: 10, scale: 2 }),
  stockQuantity: integer("stock_quantity").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Many-to-many relationship between products and collections
export const productCollections = pgTable("product_collections", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  collectionId: uuid("collection_id").references(() => collections.id, { onDelete: "cascade" }).notNull(),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Suppliers table
export const suppliers = pgTable("suppliers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email").notNull(),
  phone: varchar("phone"),
  contactPerson: varchar("contact_person"),
  address: text("address"),
  country: varchar("country").default("Ghana"),
  currency: varchar("currency").default("USD"),
  paymentTerms: varchar("payment_terms"),
  leadTimeDays: integer("lead_time_days").default(7),
  minimumOrder: decimal("minimum_order", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Supplier items - what suppliers can provide
export const supplierItems = pgTable("supplier_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  supplierId: uuid("supplier_id").references(() => suppliers.id, { onDelete: "cascade" }).notNull(),
  supplierSku: varchar("supplier_sku", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category"),
  cost: decimal("cost", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD"),
  minimumOrderQuantity: integer("minimum_order_quantity").default(1),
  leadTimeDays: integer("lead_time_days").default(7),
  imageUrls: text("image_urls").array(),
  specifications: jsonb("specifications"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Inventory mapping - connects variants to preferred supplier sources
export const inventoryMaps = pgTable("inventory_maps", {
  id: uuid("id").defaultRandom().primaryKey(),
  variantId: uuid("variant_id").references(() => variants.id, { onDelete: "cascade" }).notNull(),
  supplierItemId: uuid("supplier_item_id").references(() => supplierItems.id, { onDelete: "cascade" }).notNull(),
  isPreferred: boolean("is_preferred").default(false),
  priority: integer("priority").default(1), // 1 = highest priority
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Stock policies for inventory management
export const stockPolicies = pgTable("stock_policies", {
  id: uuid("id").defaultRandom().primaryKey(),
  variantId: uuid("variant_id").references(() => variants.id, { onDelete: "cascade" }).notNull(),
  policy: varchar("policy").default("managed"), // infinite, managed
  lowStockThreshold: integer("low_stock_threshold").default(5),
  maxStockLevel: integer("max_stock_level"),
  reorderPoint: integer("reorder_point"),
  reorderQuantity: integer("reorder_quantity"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cost sheets for pricing calculations
export const costSheets = pgTable("cost_sheets", {
  id: uuid("id").defaultRandom().primaryKey(),
  variantId: uuid("variant_id").references(() => variants.id, { onDelete: "cascade" }).notNull(),
  
  // Cost components
  supplierCost: decimal("supplier_cost", { precision: 10, scale: 2 }).notNull(),
  supplierCurrency: varchar("supplier_currency").default("USD"),
  fxRate: decimal("fx_rate", { precision: 10, scale: 6 }).default("1.0"),
  shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }).default("0"),
  dutiesTaxes: decimal("duties_taxes", { precision: 10, scale: 2 }).default("0"),
  handlingFees: decimal("handling_fees", { precision: 10, scale: 2 }).default("0"),
  miscCosts: decimal("misc_costs", { precision: 10, scale: 2 }).default("0"),
  
  // Computed values
  landedCost: decimal("landed_cost", { precision: 10, scale: 2 }).notNull(),
  
  // Pricing rules
  pricingMethod: varchar("pricing_method").default("multiplier"), // multiplier, margin, fixed
  pricingValue: decimal("pricing_value", { precision: 10, scale: 2 }).default("1.5"),
  
  // Rounding rules
  roundingRule: varchar("rounding_rule").default("none"), // none, nearest_99, nearest_95, nearest_50
  
  // Computed pricing
  suggestedPrice: decimal("suggested_price", { precision: 10, scale: 2 }).notNull(),
  actualPrice: decimal("actual_price", { precision: 10, scale: 2 }).notNull(),
  margin: decimal("margin", { precision: 5, scale: 2 }), // percentage
  profit: decimal("profit", { precision: 10, scale: 2 }),
  
  // Approval tracking
  lastPriceChange: decimal("last_price_change", { precision: 5, scale: 2 }), // percentage change
  requiresApproval: boolean("requires_approval").default(false),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  
  // Amounts
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }).default("0"),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  
  // Status tracking
  status: varchar("status").default("pending"), // pending, paid, procuring, shipped, delivered, completed, cancelled
  
  // Addresses
  shippingAddress: jsonb("shipping_address"),
  billingAddress: jsonb("billing_address"),
  
  // Tracking
  trackingNumber: varchar("tracking_number"),
  
  // Timestamps
  paidAt: timestamp("paid_at"),
  shippedAt: timestamp("shipped_at"),
  deliveredAt: timestamp("delivered_at"),
  completedAt: timestamp("completed_at"),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order items table
export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  variantId: uuid("variant_id").references(() => variants.id).notNull(),
  productName: varchar("product_name", { length: 255 }).notNull(),
  variantName: varchar("variant_name", { length: 255 }),
  sku: varchar("sku", { length: 100 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payments table
export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  paymentMethod: varchar("payment_method").notNull(), // paystack, flutterwave, stripe
  paymentReference: varchar("payment_reference").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("GHS"),
  status: varchar("status").default("pending"), // pending, successful, failed, refunded
  gatewayResponse: jsonb("gateway_response"),
  fees: decimal("fees", { precision: 10, scale: 2 }).default("0"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Procurement orders table
export const procurementOrders = pgTable("procurement_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  poNumber: varchar("po_number", { length: 50 }).notNull().unique(),
  orderId: uuid("order_id").references(() => orders.id).notNull(),
  supplierId: uuid("supplier_id").references(() => suppliers.id).notNull(),
  
  // Amounts
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD"),
  
  // Status and timing
  status: varchar("status").default("pending"), // pending, sent, confirmed, received, cancelled
  expectedDeliveryDate: timestamp("expected_delivery_date"),
  actualDeliveryDate: timestamp("actual_delivery_date"),
  
  // Communication
  emailSent: boolean("email_sent").default(false),
  emailSentAt: timestamp("email_sent_at"),
  pdfUrl: varchar("pdf_url"),
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Procurement items table
export const procurementItems = pgTable("procurement_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  procurementOrderId: uuid("procurement_order_id").references(() => procurementOrders.id, { onDelete: "cascade" }).notNull(),
  orderItemId: uuid("order_item_id").references(() => orderItems.id).notNull(),
  supplierItemId: uuid("supplier_item_id").references(() => supplierItems.id).notNull(),
  
  quantity: integer("quantity").notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }).notNull(),
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).notNull(),
  
  specifications: jsonb("specifications"), // size, color, etc
  createdAt: timestamp("created_at").defaultNow(),
});

// Ledger entries for financial tracking
export const ledgerEntries = pgTable("ledger_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  
  // Transaction details
  transactionId: varchar("transaction_id").notNull(), // order ID, payment ID, etc
  transactionType: varchar("transaction_type").notNull(), // sale, payment_fee, refund, procurement
  
  // Amounts
  debit: decimal("debit", { precision: 10, scale: 2 }).default("0"),
  credit: decimal("credit", { precision: 10, scale: 2 }).default("0"),
  currency: varchar("currency").default("GHS"),
  
  // References
  orderId: uuid("order_id").references(() => orders.id),
  paymentId: uuid("payment_id").references(() => payments.id),
  procurementOrderId: uuid("procurement_order_id").references(() => procurementOrders.id),
  
  // Metadata
  description: text("description").notNull(),
  category: varchar("category").notNull(), // revenue, cogs, fees, refunds
  metadata: jsonb("metadata"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Audit log for tracking changes
export const auditLogs = pgTable("audit_log_new", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  action: varchar("action").notNull(),
  entityType: varchar("entity_type").notNull(),
  entityId: varchar("entity_id").notNull(),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  metadata: jsonb("metadata"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Settings table
export const settings = pgTable("settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // pricing, shipping, payment, general
  dataType: varchar("data_type").default("string"), // string, number, boolean, json
  updatedBy: varchar("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  variantId: uuid("variant_id").references(() => variants.id).notNull(),
  quantity: integer("quantity").notNull().default(1),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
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

// Review requests table
export const reviewRequests = pgTable("review_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id").references(() => users.id),
  email: varchar("email").notNull(),
  status: varchar("status").default("pending"), // pending, sent, completed, expired
  requestSentAt: timestamp("request_sent_at"),
  reminderSentAt: timestamp("reminder_sent_at"),
  reviewSubmittedAt: timestamp("review_submitted_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  wishlists: many(wishlists),
  reviews: many(reviews),
  carts: many(carts),
  auditLogs: many(auditLogs),
}));

export const collectionsRelations = relations(collections, ({ many }) => ({
  productCollections: many(productCollections),
}));

export const productsRelations = relations(products, ({ many }) => ({
  variants: many(variants),
  productCollections: many(productCollections),
  wishlists: many(wishlists),
  reviews: many(reviews),
}));

export const variantsRelations = relations(variants, ({ one, many }) => ({
  product: one(products, {
    fields: [variants.productId],
    references: [products.id],
  }),
  inventoryMaps: many(inventoryMaps),
  stockPolicies: many(stockPolicies),
  costSheets: many(costSheets),
  cartItems: many(cartItems),
  orderItems: many(orderItems),
}));

export const productCollectionsRelations = relations(productCollections, ({ one }) => ({
  product: one(products, {
    fields: [productCollections.productId],
    references: [products.id],
  }),
  collection: one(collections, {
    fields: [productCollections.collectionId],
    references: [collections.id],
  }),
}));

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  supplierItems: many(supplierItems),
  procurementOrders: many(procurementOrders),
}));

export const supplierItemsRelations = relations(supplierItems, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [supplierItems.supplierId],
    references: [suppliers.id],
  }),
  inventoryMaps: many(inventoryMaps),
  procurementItems: many(procurementItems),
}));

export const inventoryMapsRelations = relations(inventoryMaps, ({ one }) => ({
  variant: one(variants, {
    fields: [inventoryMaps.variantId],
    references: [variants.id],
  }),
  supplierItem: one(supplierItems, {
    fields: [inventoryMaps.supplierItemId],
    references: [supplierItems.id],
  }),
}));

export const stockPoliciesRelations = relations(stockPolicies, ({ one }) => ({
  variant: one(variants, {
    fields: [stockPolicies.variantId],
    references: [variants.id],
  }),
}));

export const costSheetsRelations = relations(costSheets, ({ one }) => ({
  variant: one(variants, {
    fields: [costSheets.variantId],
    references: [variants.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  orderItems: many(orderItems),
  payments: many(payments),
  procurementOrders: many(procurementOrders),
  ledgerEntries: many(ledgerEntries),
  reviews: many(reviews),
  reviewRequests: many(reviewRequests),
}));

export const orderItemsRelations = relations(orderItems, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  variant: one(variants, {
    fields: [orderItems.variantId],
    references: [variants.id],
  }),
  procurementItems: many(procurementItems),
}));

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
  ledgerEntries: many(ledgerEntries),
}));

export const procurementOrdersRelations = relations(procurementOrders, ({ one, many }) => ({
  order: one(orders, {
    fields: [procurementOrders.orderId],
    references: [orders.id],
  }),
  supplier: one(suppliers, {
    fields: [procurementOrders.supplierId],
    references: [suppliers.id],
  }),
  procurementItems: many(procurementItems),
  ledgerEntries: many(ledgerEntries),
}));

export const procurementItemsRelations = relations(procurementItems, ({ one }) => ({
  procurementOrder: one(procurementOrders, {
    fields: [procurementItems.procurementOrderId],
    references: [procurementOrders.id],
  }),
  orderItem: one(orderItems, {
    fields: [procurementItems.orderItemId],
    references: [orderItems.id],
  }),
  supplierItem: one(supplierItems, {
    fields: [procurementItems.supplierItemId],
    references: [supplierItems.id],
  }),
}));

export const ledgerEntriesRelations = relations(ledgerEntries, ({ one }) => ({
  order: one(orders, {
    fields: [ledgerEntries.orderId],
    references: [orders.id],
  }),
  payment: one(payments, {
    fields: [ledgerEntries.paymentId],
    references: [payments.id],
  }),
  procurementOrder: one(procurementOrders, {
    fields: [ledgerEntries.procurementOrderId],
    references: [procurementOrders.id],
  }),
}));

export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, {
    fields: [carts.userId],
    references: [users.id],
  }),
  cartItems: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id],
  }),
  variant: one(variants, {
    fields: [cartItems.variantId],
    references: [variants.id],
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
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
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

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type Collection = typeof collections.$inferSelect;
export type InsertCollection = typeof collections.$inferInsert;

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

export type Variant = typeof variants.$inferSelect;
export type InsertVariant = typeof variants.$inferInsert;

export type ProductCollection = typeof productCollections.$inferSelect;
export type InsertProductCollection = typeof productCollections.$inferInsert;

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;

export type SupplierItem = typeof supplierItems.$inferSelect;
export type InsertSupplierItem = typeof supplierItems.$inferInsert;

export type InventoryMap = typeof inventoryMaps.$inferSelect;
export type InsertInventoryMap = typeof inventoryMaps.$inferInsert;

export type StockPolicy = typeof stockPolicies.$inferSelect;
export type InsertStockPolicy = typeof stockPolicies.$inferInsert;

export type CostSheet = typeof costSheets.$inferSelect;
export type InsertCostSheet = typeof costSheets.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

export type ProcurementOrder = typeof procurementOrders.$inferSelect;
export type InsertProcurementOrder = typeof procurementOrders.$inferInsert;

export type ProcurementItem = typeof procurementItems.$inferSelect;
export type InsertProcurementItem = typeof procurementItems.$inferInsert;

export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type InsertLedgerEntry = typeof ledgerEntries.$inferInsert;

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = typeof settings.$inferInsert;

export type Cart = typeof carts.$inferSelect;
export type InsertCart = typeof carts.$inferInsert;

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = typeof wishlists.$inferInsert;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

export type ReviewRequest = typeof reviewRequests.$inferSelect;
export type InsertReviewRequest = typeof reviewRequests.$inferInsert;

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVariantSchema = createInsertSchema(variants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSupplierItemSchema = createInsertSchema(supplierItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCostSheetSchema = createInsertSchema(costSheets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});