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
  unique,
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

// Supplier table
export const suppliers = pgTable("suppliers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  url: varchar("url"),
  contactName: varchar("contact_name"),
  email: varchar("email"),
  phone: varchar("phone"),
  leadTimeDays: integer("lead_time_days"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// SupplierItem table
export const supplierItems = pgTable("supplier_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  supplierId: uuid("supplier_id").references(() => suppliers.id).notNull(),
  externalSku: varchar("external_sku", { length: 255 }).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  url: varchar("url"),
  baseCost: decimal("base_cost", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  defaultIntlShipping: decimal("default_intl_shipping", { precision: 10, scale: 2 }),
  defaultLocalShipping: decimal("default_local_shipping", { precision: 10, scale: 2 }),
  imageUrls: text("image_urls").array(),
  options: jsonb("options"),
  lastVerifiedAt: timestamp("last_verified_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.supplierId, table.externalSku)
]);

// InventoryItem table
export const inventoryItems = pgTable("inventory_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  supplierItemId: uuid("supplier_item_id").references(() => supplierItems.id).notNull(),
  normalizedTitle: varchar("normalized_title", { length: 500 }).notNull(),
  category: varchar("category", { length: 100 }),
  tags: text("tags").array(),
  sizeOptions: text("size_options").array(),
  colorOptions: text("color_options").array(),
  description: text("description"),
  weight: decimal("weight", { precision: 8, scale: 2 }),
  dimensionalWeight: decimal("dimensional_weight", { precision: 8, scale: 2 }),
  duties: decimal("duties", { precision: 8, scale: 2 }),
  platformFeesPct: decimal("platform_fees_pct", { precision: 5, scale: 2 }),
  miscFees: decimal("misc_fees", { precision: 8, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Product table
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  status: varchar("status", { length: 20 }).default("draft").notNull(), // draft, ready, published
  title: varchar("title", { length: 500 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  category: varchar("category", { length: 100 }),
  tags: text("tags").array(),
  description: text("description"),
  heroImage: varchar("hero_image"),
  gallery: text("gallery").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ProductVariant table
export const productVariants = pgTable("product_variants", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => products.id).notNull(),
  inventoryItemId: uuid("inventory_item_id").references(() => inventoryItems.id),
  sku: varchar("sku", { length: 100 }).notNull(),
  size: varchar("size", { length: 50 }),
  color: varchar("color", { length: 50 }),
  priceGHS: decimal("price_ghs", { precision: 10, scale: 2 }),
  compareAtPriceGHS: decimal("compare_at_price_ghs", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  attributes: jsonb("attributes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// InventoryMap table
export const inventoryMaps = pgTable("inventory_maps", {
  id: uuid("id").defaultRandom().primaryKey(),
  variantId: uuid("variant_id").references(() => productVariants.id).notNull(),
  supplierItemId: uuid("supplier_item_id").references(() => supplierItems.id).notNull(),
  preferred: boolean("preferred").default(true),
  notes: text("notes"),
});

// CostSheet table
export const costSheets = pgTable("cost_sheets", {
  id: uuid("id").defaultRandom().primaryKey(),
  variantId: uuid("variant_id").references(() => productVariants.id).notNull(),
  supplierCost: decimal("supplier_cost", { precision: 10, scale: 2 }).notNull(),
  supplierCurrency: varchar("supplier_currency", { length: 3 }).notNull(),
  fxRateToGHS: decimal("fx_rate_to_ghs", { precision: 10, scale: 6 }).notNull(),
  intlShipping: decimal("intl_shipping", { precision: 10, scale: 2 }).notNull(),
  localShipping: decimal("local_shipping", { precision: 10, scale: 2 }).notNull(),
  duties: decimal("duties", { precision: 10, scale: 2 }).notNull(),
  platformFeesPct: decimal("platform_fees_pct", { precision: 5, scale: 2 }).notNull(),
  miscFees: decimal("misc_fees", { precision: 10, scale: 2 }).notNull(),
  pricingRule: varchar("pricing_rule", { length: 20 }).notNull(), // margin, multiplier, fixed
  pricingArg: decimal("pricing_arg", { precision: 10, scale: 2 }).notNull(),
  markdownPct: decimal("markdown_pct", { precision: 5, scale: 2 }).default("0.00"),
  computed: jsonb("computed"), // stores computed values like landed cost, suggested price
  version: integer("version").default(1).notNull(),
  approvedBy: varchar("approved_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ProcurementOrder table
export const procurementOrders = pgTable("procurement_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: varchar("order_id"), // optional reference to customer order
  supplierId: uuid("supplier_id").references(() => suppliers.id).notNull(),
  status: varchar("status", { length: 20 }).default("queued").notNull(), // queued, sent, confirmed, shipped, received, cancelled
  expectedShipDate: timestamp("expected_ship_date"),
  expectedArrivalDate: timestamp("expected_arrival_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ProcurementItem table
export const procurementItems = pgTable("procurement_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  procurementOrderId: uuid("procurement_order_id").references(() => procurementOrders.id).notNull(),
  supplierItemId: uuid("supplier_item_id").references(() => supplierItems.id).notNull(),
  qty: integer("qty").notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  actualShipDate: timestamp("actual_ship_date"),
  actualArrivalDate: timestamp("actual_arrival_date"),
});

// StockPolicy table
export const stockPolicies = pgTable("stock_policies", {
  variantId: uuid("variant_id").references(() => productVariants.id).primaryKey(),
  policy: varchar("policy", { length: 20 }).default("infinite").notNull(), // infinite, managed
  safetyDays: integer("safety_days").default(0).notNull(),
  visibleStock: integer("visible_stock").default(0).notNull(),
});

// AuditLog table
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  entity: varchar("entity", { length: 100 }).notNull(),
  entityId: varchar("entity_id").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  before: jsonb("before"),
  after: jsonb("after"),
  userId: varchar("user_id"),
  ts: timestamp("ts").defaultNow(),
});

// Relations
export const supplierRelations = relations(suppliers, ({ many }) => ({
  supplierItems: many(supplierItems),
  procurementOrders: many(procurementOrders),
}));

export const supplierItemRelations = relations(supplierItems, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [supplierItems.supplierId],
    references: [suppliers.id],
  }),
  inventoryItems: many(inventoryItems),
  inventoryMaps: many(inventoryMaps),
  procurementItems: many(procurementItems),
}));

export const inventoryItemRelations = relations(inventoryItems, ({ one, many }) => ({
  supplierItem: one(supplierItems, {
    fields: [inventoryItems.supplierItemId],
    references: [supplierItems.id],
  }),
  productVariants: many(productVariants),
}));

export const productRelations = relations(products, ({ many }) => ({
  variants: many(productVariants),
}));

export const productVariantRelations = relations(productVariants, ({ one, many }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
  inventoryItem: one(inventoryItems, {
    fields: [productVariants.inventoryItemId],
    references: [inventoryItems.id],
  }),
  inventoryMaps: many(inventoryMaps),
  costSheets: many(costSheets),
  stockPolicy: one(stockPolicies, {
    fields: [productVariants.id],
    references: [stockPolicies.variantId],
  }),
}));

export const inventoryMapRelations = relations(inventoryMaps, ({ one }) => ({
  variant: one(productVariants, {
    fields: [inventoryMaps.variantId],
    references: [productVariants.id],
  }),
  supplierItem: one(supplierItems, {
    fields: [inventoryMaps.supplierItemId],
    references: [supplierItems.id],
  }),
}));

export const costSheetRelations = relations(costSheets, ({ one }) => ({
  variant: one(productVariants, {
    fields: [costSheets.variantId],
    references: [productVariants.id],
  }),
}));

export const procurementOrderRelations = relations(procurementOrders, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [procurementOrders.supplierId],
    references: [suppliers.id],
  }),
  items: many(procurementItems),
}));

export const procurementItemRelations = relations(procurementItems, ({ one }) => ({
  procurementOrder: one(procurementOrders, {
    fields: [procurementItems.procurementOrderId],
    references: [procurementOrders.id],
  }),
  supplierItem: one(supplierItems, {
    fields: [procurementItems.supplierItemId],
    references: [supplierItems.id],
  }),
}));

export const stockPolicyRelations = relations(stockPolicies, ({ one }) => ({
  variant: one(productVariants, {
    fields: [stockPolicies.variantId],
    references: [productVariants.id],
  }),
}));

// Zod schemas for validation
export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;
export type SelectSupplier = typeof suppliers.$inferSelect;

export const insertSupplierItemSchema = createInsertSchema(supplierItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSupplierItem = z.infer<typeof insertSupplierItemSchema>;
export type SelectSupplierItem = typeof supplierItems.$inferSelect;

export const insertInventoryItemSchema = createInsertSchema(inventoryItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;
export type SelectInventoryItem = typeof inventoryItems.$inferSelect;

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type SelectProduct = typeof products.$inferSelect;

export const insertProductVariantSchema = createInsertSchema(productVariants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProductVariant = z.infer<typeof insertProductVariantSchema>;
export type SelectProductVariant = typeof productVariants.$inferSelect;

export const insertInventoryMapSchema = createInsertSchema(inventoryMaps).omit({
  id: true,
});
export type InsertInventoryMap = z.infer<typeof insertInventoryMapSchema>;
export type SelectInventoryMap = typeof inventoryMaps.$inferSelect;

export const insertCostSheetSchema = createInsertSchema(costSheets).omit({
  id: true,
  createdAt: true,
});
export type InsertCostSheet = z.infer<typeof insertCostSheetSchema>;
export type SelectCostSheet = typeof costSheets.$inferSelect;

export const insertProcurementOrderSchema = createInsertSchema(procurementOrders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProcurementOrder = z.infer<typeof insertProcurementOrderSchema>;
export type SelectProcurementOrder = typeof procurementOrders.$inferSelect;

export const insertProcurementItemSchema = createInsertSchema(procurementItems).omit({
  id: true,
});
export type InsertProcurementItem = z.infer<typeof insertProcurementItemSchema>;
export type SelectProcurementItem = typeof procurementItems.$inferSelect;

export const insertStockPolicySchema = createInsertSchema(stockPolicies);
export type InsertStockPolicy = z.infer<typeof insertStockPolicySchema>;
export type SelectStockPolicy = typeof stockPolicies.$inferSelect;

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  ts: true,
});
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type SelectAuditLog = typeof auditLogs.$inferSelect;

// User schema (keep existing)
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Auth schemas
export const loginUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type LoginUser = z.infer<typeof loginUserSchema>;

export const registerUserSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});
export type RegisterUser = z.infer<typeof registerUserSchema>;