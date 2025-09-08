import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import {
  insertUserSchema,
  insertProductSchema,
  insertCollectionSchema,
  insertCartSchema,
  insertCartItemSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertWishlistSchema,
  insertReviewSchema,
  insertFeaturedProductSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@shared/schema";
import { emailService } from "./emailService";
import bcrypt from "bcryptjs";

// Admin middleware 
function requireAdmin(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || !req.user?.claims?.email || req.user?.claims?.email !== 'delloreofficial@gmail.com') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // User authentication  
  app.get('/api/user', isAuthenticated, async (req, res) => {
    try {
      const userClaims = (req.user as any)?.claims;
      if (!userClaims) {
        return res.status(401).json({ message: "Invalid user session" });
      }
      
      const user = await storage.getUser(userClaims.sub);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ 
        ...user, 
        password: undefined,
        id: userClaims.sub,
        email: userClaims.email,
        firstName: userClaims.first_name,
        lastName: userClaims.last_name
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/logout', isAuthenticated, (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Password Reset Routes
  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        // Return success even if user doesn't exist for security
        return res.json({ message: "If that email exists, you'll receive a password reset link" });
      }

      const token = emailService.generateSecureToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
      
      // Store reset token (would use the passwordResetTokens table when DB is updated)
      await storage.updateUser(user.id, {
        passwordResetToken: token,
        passwordResetExpires: expiresAt,
      });

      // Send password reset email
      await emailService.sendPasswordResetEmail(
        email, 
        token, 
        `${user.firstName} ${user.lastName}`
      );

      res.json({ message: "If that email exists, you'll receive a password reset link" });
    } catch (error) {
      console.error("Password reset error:", error);
      res.status(500).json({ message: "Failed to process password reset request" });
    }
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const { token, password } = resetPasswordSchema.parse(req.body);
      
      const user = await storage.getUserByResetToken(token);
      if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      
      await storage.updateUser(user.id, {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
      });

      res.json({ message: "Password successfully reset" });
    } catch (error) {
      console.error("Password reset error:", error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  // Email Verification Routes
  app.post('/api/auth/send-verification', isAuthenticated, async (req, res) => {
    try {
      const userClaims = (req.user as any)?.claims;
      const user = await storage.getUser(userClaims.sub);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.emailVerified) {
        return res.json({ message: "Email already verified" });
      }

      const token = emailService.generateSecureToken();
      
      await storage.updateUser(user.id, {
        emailVerificationToken: token,
      });

      await emailService.sendEmailVerificationEmail(
        user.email, 
        token, 
        `${user.firstName} ${user.lastName}`
      );

      res.json({ message: "Verification email sent" });
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({ message: "Failed to send verification email" });
    }
  });

  app.post('/api/auth/verify-email', async (req, res) => {
    try {
      const { token } = req.body;
      
      const user = await storage.getUserByVerificationToken(token);
      if (!user) {
        return res.status(400).json({ message: "Invalid verification token" });
      }

      await storage.updateUser(user.id, {
        emailVerified: true,
        emailVerificationToken: null,
      });

      res.json({ message: "Email successfully verified" });
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({ message: "Failed to verify email" });
    }
  });

  // Products
  app.get('/api/products', async (req, res) => {
    try {
      const { search, collection, minPrice, maxPrice, colors, sortBy } = req.query;
      
      const filters = {
        search: search as string,
        collection: collection as string,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
        colors: colors ? (colors as string).split(',') : undefined,
        sortBy: sortBy as string,
      };
      
      // Remove undefined values
      Object.keys(filters).forEach(key => 
        filters[key as keyof typeof filters] === undefined && delete filters[key as keyof typeof filters]
      );
      
      const products = await storage.getProducts(Object.keys(filters).length > 0 ? filters : undefined);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Search endpoint
  app.get('/api/search', async (req, res) => {
    try {
      const { q, limit = 10 } = req.query;
      
      if (!q) {
        return res.json({ products: [], collections: [] });
      }
      
      const searchFilters = {
        search: q as string,
      };
      
      const products = await storage.getProducts(searchFilters);
      const collections = await storage.getCollections();
      
      // Filter collections that match search term
      const filteredCollections = collections.filter(collection => 
        collection.name.toLowerCase().includes((q as string).toLowerCase()) ||
        (collection.description && collection.description.toLowerCase().includes((q as string).toLowerCase()))
      );
      
      res.json({
        products: products.slice(0, parseInt(limit as string)),
        collections: filteredCollections.slice(0, 5),
      });
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Search failed" });
    }
  });

  // Get product by slug
  app.get('/api/products/slug/:slug', async (req, res) => {
    try {
      const { slug } = req.params;
      const product = await storage.getProductBySlug(slug);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("Error fetching product by slug:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Create product (admin only)
  app.post('/api/products', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Collections
  app.get('/api/collections', async (req, res) => {
    try {
      const collections = await storage.getCollections();
      res.json(collections);
    } catch (error) {
      console.error("Error fetching collections:", error);
      res.status(500).json({ message: "Failed to fetch collections" });
    }
  });

  // Featured Products
  app.get('/api/featured-products', async (req, res) => {
    try {
      const featuredProducts = await storage.getFeaturedProducts();
      res.json(featuredProducts);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  // Cart operations
  app.get('/api/cart', async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const sessionId = req.sessionID;
      
      const cart = await storage.getCart(userId, sessionId);
      res.json(cart || { items: [] });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post('/api/cart/add', async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const sessionId = req.sessionID;
      const { productId, variantId, quantity } = req.body;
      
      await storage.addToCart(userId, sessionId, productId, variantId, quantity);
      res.json({ message: "Item added to cart" });
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add item to cart" });
    }
  });

  // Guest checkout - create guest user
  app.post('/api/guest/create', async (req, res) => {
    try {
      const { email, firstName, lastName, phone } = req.body;
      const sessionId = req.sessionID;
      
      const guestUser = await storage.createGuestUser({
        email,
        firstName,
        lastName,
        phone,
        sessionId,
      });

      res.json({ 
        message: "Guest checkout session created",
        guestId: guestUser.id,
        sessionId 
      });
    } catch (error) {
      console.error("Error creating guest user:", error);
      res.status(500).json({ message: "Failed to create guest checkout session" });
    }
  });

  // Order operations
  app.get('/api/orders', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const orders = await storage.getUserOrders(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const validatedData = insertOrderSchema.parse({
        ...req.body,
        userId,
      });
      const order = await storage.createOrder(validatedData);
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // ===== ADMIN PRODUCT MANAGEMENT ROUTES =====
  app.get('/api/admin/products', requireAdmin, async (req, res) => {
    try {
      const { search, collection, status } = req.query;
      const products = await storage.getAdminProducts({
        search: search as string,
        collection: collection as string,  
        status: status as string,
      });
      res.json(products);
    } catch (error) {
      console.error("Error fetching admin products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct({
        ...validatedData,
        slug: validatedData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      });
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid product data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create product" });
      }
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(id, {
        ...validatedData,
        slug: validatedData.name ? validatedData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') : undefined,
      });
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid product data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update product" });
      }
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteProduct(id);
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // ===== ADMIN DASHBOARD ANALYTICS ROUTES =====
  app.get('/api/admin/dashboard/stats', requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  app.get('/api/admin/dashboard/top-products', requireAdmin, async (req, res) => {
    try {
      const topProducts = await storage.getTopProducts();
      res.json(topProducts);
    } catch (error) {
      console.error("Error fetching top products:", error);
      res.status(500).json({ message: "Failed to fetch top products" });
    }
  });

  app.get('/api/admin/dashboard/recent-orders', requireAdmin, async (req, res) => {
    try {
      const recentOrders = await storage.getRecentOrders();
      res.json(recentOrders);
    } catch (error) {
      console.error("Error fetching recent orders:", error);
      res.status(500).json({ message: "Failed to fetch recent orders" });
    }
  });

  app.get('/api/admin/dashboard/sales-chart', requireAdmin, async (req, res) => {
    try {
      const salesData = await storage.getSalesChartData();
      res.json(salesData);
    } catch (error) {
      console.error("Error fetching sales chart data:", error);
      res.status(500).json({ message: "Failed to fetch sales chart data" });
    }
  });

  // ===== ADMIN ORDER MANAGEMENT ROUTES =====
  app.get('/api/admin/orders', requireAdmin, async (req, res) => {
    try {
      const { search, status } = req.query;
      const orders = await storage.getAdminOrders({
        search: search as string,
        status: status as string,
      });
      res.json(orders);
    } catch (error) {
      console.error("Error fetching admin orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.put('/api/admin/orders/:id/status', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { status, trackingNumber, notes } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      await storage.updateOrderStatus(id, status, trackingNumber, notes);
      res.json({ message: "Order status updated successfully" });
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  app.post('/api/admin/orders/:id/notify', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { type } = req.body;
      
      if (!type || !['email', 'sms'].includes(type)) {
        return res.status(400).json({ message: "Invalid notification type" });
      }
      
      await storage.sendOrderNotification(id, type);
      res.json({ message: "Notification sent successfully" });
    } catch (error) {
      console.error("Error sending order notification:", error);
      res.status(500).json({ message: "Failed to send notification" });
    }
  });

  // ===== ADMIN CUSTOMER MANAGEMENT ROUTES =====
  app.get('/api/admin/customer-stats', requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getCustomerStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching customer stats:", error);
      res.status(500).json({ message: "Failed to fetch customer statistics" });
    }
  });

  app.get('/api/admin/customers', requireAdmin, async (req, res) => {
    try {
      const { search, activeOnly } = req.query;
      const customers = await storage.getAdminCustomers({
        search: search as string,
        activeOnly: activeOnly === 'true',
      });
      res.json(customers);
    } catch (error) {
      console.error("Error fetching admin customers:", error);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.get('/api/admin/customers/:id/orders', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const orders = await storage.getCustomerOrders(id);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching customer orders:", error);
      res.status(500).json({ message: "Failed to fetch customer orders" });
    }
  });

  app.put('/api/admin/customers/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { isActive, notes } = req.body;
      
      await storage.updateCustomer(id, { isActive, notes });
      res.json({ message: "Customer updated successfully" });
    } catch (error) {
      console.error("Error updating customer:", error);
      res.status(500).json({ message: "Failed to update customer" });
    }
  });

  app.post('/api/admin/customers/:id/email', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { subject, message } = req.body;
      
      if (!subject || !message) {
        return res.status(400).json({ message: "Subject and message are required" });
      }
      
      await storage.sendCustomerEmail(id, subject, message);
      res.json({ message: "Email sent successfully" });
    } catch (error) {
      console.error("Error sending customer email:", error);
      res.status(500).json({ message: "Failed to send email" });
    }
  });

  // ===== ADMIN INVENTORY MANAGEMENT ROUTES =====
  app.get('/api/admin/inventory-stats', requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getInventoryStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching inventory stats:", error);
      res.status(500).json({ message: "Failed to fetch inventory statistics" });
    }
  });

  app.get('/api/admin/inventory', requireAdmin, async (req, res) => {
    try {
      const { search, status } = req.query;
      const inventoryItems = await storage.getInventoryItems({
        search: search as string,
        status: status as string,
      });
      res.json(inventoryItems);
    } catch (error) {
      console.error("Error fetching inventory items:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.get('/api/admin/stock-movements', requireAdmin, async (req, res) => {
    try {
      const { limit } = req.query;
      const movements = await storage.getStockMovements(
        limit ? parseInt(limit as string) : 20
      );
      res.json(movements);
    } catch (error) {
      console.error("Error fetching stock movements:", error);
      res.status(500).json({ message: "Failed to fetch stock movements" });
    }
  });

  app.put('/api/admin/inventory/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      await storage.updateInventoryItem(id, updates);
      res.json({ message: "Inventory updated successfully" });
    } catch (error) {
      console.error("Error updating inventory:", error);
      res.status(500).json({ message: "Failed to update inventory" });
    }
  });

  app.post('/api/admin/inventory/bulk-import', requireAdmin, async (req, res) => {
    try {
      // In a real implementation, this would parse the uploaded CSV file
      // For now, we'll just acknowledge the request
      const data = req.body.data || [];
      await storage.bulkImportInventory(data);
      res.json({ message: "Inventory imported successfully" });
    } catch (error) {
      console.error("Error importing inventory:", error);
      res.status(500).json({ message: "Failed to import inventory" });
    }
  });

  // ===== ADMIN DISCOUNT MANAGEMENT ROUTES =====
  app.get('/api/admin/discount-stats', requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getDiscountStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching discount stats:", error);
      res.status(500).json({ message: "Failed to fetch discount statistics" });
    }
  });

  app.get('/api/admin/discounts', requireAdmin, async (req, res) => {
    try {
      const { search, status, type } = req.query;
      const discounts = await storage.getDiscounts({
        search: search as string,
        status: status as string,
        type: type as string,
      });
      res.json(discounts);
    } catch (error) {
      console.error("Error fetching discounts:", error);
      res.status(500).json({ message: "Failed to fetch discounts" });
    }
  });

  app.post('/api/admin/discounts', requireAdmin, async (req, res) => {
    try {
      const discountData = req.body;
      await storage.createDiscount(discountData);
      res.json({ message: "Discount created successfully" });
    } catch (error) {
      console.error("Error creating discount:", error);
      res.status(500).json({ message: "Failed to create discount" });
    }
  });

  app.put('/api/admin/discounts/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      await storage.updateDiscount(id, updates);
      res.json({ message: "Discount updated successfully" });
    } catch (error) {
      console.error("Error updating discount:", error);
      res.status(500).json({ message: "Failed to update discount" });
    }
  });

  app.delete('/api/admin/discounts/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteDiscount(id);
      res.json({ message: "Discount deleted successfully" });
    } catch (error) {
      console.error("Error deleting discount:", error);
      res.status(500).json({ message: "Failed to delete discount" });
    }
  });

  // ===== ADMIN FEATURED PRODUCTS MANAGEMENT ROUTES =====
  app.get('/api/admin/featured-stats', requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getFeaturedStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching featured stats:", error);
      res.status(500).json({ message: "Failed to fetch featured statistics" });
    }
  });

  app.get('/api/admin/featured-products', requireAdmin, async (req, res) => {
    try {
      const { search, category, status } = req.query;
      const featuredProducts = await storage.getFeaturedProducts({
        search: search as string,
        category: category as string,
        status: status as string,
      });
      res.json(featuredProducts);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  app.get('/api/admin/products-available', requireAdmin, async (req, res) => {
    try {
      const products = await storage.getAvailableProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching available products:", error);
      res.status(500).json({ message: "Failed to fetch available products" });
    }
  });

  app.post('/api/admin/featured-products', requireAdmin, async (req, res) => {
    try {
      const featuredData = req.body;
      await storage.addFeaturedProduct(featuredData);
      res.json({ message: "Product added to featured successfully" });
    } catch (error) {
      console.error("Error adding featured product:", error);
      res.status(500).json({ message: "Failed to add featured product" });
    }
  });

  app.put('/api/admin/featured-products/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      await storage.updateFeaturedProduct(id, updates);
      res.json({ message: "Featured product updated successfully" });
    } catch (error) {
      console.error("Error updating featured product:", error);
      res.status(500).json({ message: "Failed to update featured product" });
    }
  });

  app.delete('/api/admin/featured-products/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.removeFeaturedProduct(id);
      res.json({ message: "Product removed from featured successfully" });
    } catch (error) {
      console.error("Error removing featured product:", error);
      res.status(500).json({ message: "Failed to remove featured product" });
    }
  });

  app.put('/api/admin/featured-products/:id/reorder', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { direction } = req.body;
      await storage.reorderFeaturedProduct(id, direction);
      res.json({ message: "Featured products reordered successfully" });
    } catch (error) {
      console.error("Error reordering featured product:", error);
      res.status(500).json({ message: "Failed to reorder featured product" });
    }
  });

  // ===== ADMIN FINANCIAL REPORTING ROUTES =====
  app.get('/api/admin/financial-stats', requireAdmin, async (req, res) => {
    try {
      const { range, start_date, end_date } = req.query;
      const stats = await storage.getFinancialStats({
        range: range as string,
        start_date: start_date as string,
        end_date: end_date as string,
      });
      res.json(stats);
    } catch (error) {
      console.error("Error fetching financial stats:", error);
      res.status(500).json({ message: "Failed to fetch financial statistics" });
    }
  });

  app.get('/api/admin/sales-data', requireAdmin, async (req, res) => {
    try {
      const { range, start_date, end_date } = req.query;
      const salesData = await storage.getSalesData({
        range: range as string,
        start_date: start_date as string,
        end_date: end_date as string,
      });
      res.json(salesData);
    } catch (error) {
      console.error("Error fetching sales data:", error);
      res.status(500).json({ message: "Failed to fetch sales data" });
    }
  });

  app.get('/api/admin/product-performance', requireAdmin, async (req, res) => {
    try {
      const { range, start_date, end_date } = req.query;
      const productPerformance = await storage.getProductPerformance({
        range: range as string,
        start_date: start_date as string,
        end_date: end_date as string,
      });
      res.json(productPerformance);
    } catch (error) {
      console.error("Error fetching product performance:", error);
      res.status(500).json({ message: "Failed to fetch product performance" });
    }
  });

  app.get('/api/admin/payment-methods', requireAdmin, async (req, res) => {
    try {
      const { range, start_date, end_date } = req.query;
      const paymentMethods = await storage.getPaymentMethodsData({
        range: range as string,
        start_date: start_date as string,
        end_date: end_date as string,
      });
      res.json(paymentMethods);
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      res.status(500).json({ message: "Failed to fetch payment methods data" });
    }
  });

  app.get('/api/admin/customer-segments', requireAdmin, async (req, res) => {
    try {
      const { range, start_date, end_date } = req.query;
      const customerSegments = await storage.getCustomerSegments({
        range: range as string,
        start_date: start_date as string,
        end_date: end_date as string,
      });
      res.json(customerSegments);
    } catch (error) {
      console.error("Error fetching customer segments:", error);
      res.status(500).json({ message: "Failed to fetch customer segments" });
    }
  });

  // ===== ADMIN CONTENT MANAGEMENT ROUTES =====
  app.get('/api/admin/content-sections', requireAdmin, async (req, res) => {
    try {
      const sections = await storage.getContentSections();
      res.json(sections);
    } catch (error) {
      console.error("Error fetching content sections:", error);
      res.status(500).json({ message: "Failed to fetch content sections" });
    }
  });

  app.get('/api/admin/page-layouts', requireAdmin, async (req, res) => {
    try {
      const layouts = await storage.getPageLayouts();
      res.json(layouts);
    } catch (error) {
      console.error("Error fetching page layouts:", error);
      res.status(500).json({ message: "Failed to fetch page layouts" });
    }
  });

  app.post('/api/admin/content-sections', requireAdmin, async (req, res) => {
    try {
      const sectionData = req.body;
      await storage.createContentSection(sectionData);
      res.json({ message: "Content section created successfully" });
    } catch (error) {
      console.error("Error creating content section:", error);
      res.status(500).json({ message: "Failed to create content section" });
    }
  });

  app.put('/api/admin/content-sections/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      await storage.updateContentSection(id, updates);
      res.json({ message: "Content section updated successfully" });
    } catch (error) {
      console.error("Error updating content section:", error);
      res.status(500).json({ message: "Failed to update content section" });
    }
  });

  app.delete('/api/admin/content-sections/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteContentSection(id);
      res.json({ message: "Content section deleted successfully" });
    } catch (error) {
      console.error("Error deleting content section:", error);
      res.status(500).json({ message: "Failed to delete content section" });
    }
  });

  app.put('/api/admin/content-sections/:id/reorder', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { direction } = req.body;
      await storage.reorderContentSection(id, direction);
      res.json({ message: "Content sections reordered successfully" });
    } catch (error) {
      console.error("Error reordering content section:", error);
      res.status(500).json({ message: "Failed to reorder content section" });
    }
  });

  // ===== PRODUCT IMAGE UPLOAD ROUTES =====
  app.post('/api/admin/product-images/upload', requireAdmin, async (req, res) => {
    try {
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      const { uploadURL, imageId } = await objectStorageService.getProductImageUploadURL();
      res.json({ uploadURL, imageId });
    } catch (error) {
      console.error("Error getting product image upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  app.post('/api/admin/product-images/public', requireAdmin, async (req, res) => {
    try {
      const { imageId } = req.body;
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      const imageUrl = await objectStorageService.setProductImagePublic(imageId);
      res.json({ imageUrl });
    } catch (error) {
      console.error("Error setting product image public:", error);
      res.status(500).json({ message: "Failed to make image public" });
    }
  });

  app.get('/api/product-images/:imageId', async (req, res) => {
    try {
      const { imageId } = req.params;
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      const imageFile = await objectStorageService.getProductImageFile(imageId);
      
      // Check if image is public
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile: imageFile,
        requestedPermission: (await import('./objectAcl.js')).ObjectPermission.READ,
      });
      
      if (!canAccess) {
        return res.status(404).json({ message: "Image not found" });
      }
      
      await objectStorageService.downloadObject(imageFile, res);
    } catch (error) {
      console.error("Error serving product image:", error);
      if (error.name === 'ObjectNotFoundError') {
        return res.status(404).json({ message: "Image not found" });
      }
      res.status(500).json({ message: "Failed to serve image" });
    }
  });

  app.delete('/api/admin/product-images/:imageId', requireAdmin, async (req, res) => {
    try {
      const { imageId } = req.params;
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      await objectStorageService.deleteProductImage(imageId);
      res.json({ message: "Image deleted successfully" });
    } catch (error) {
      console.error("Error deleting product image:", error);
      res.status(500).json({ message: "Failed to delete image" });
    }
  });

  // ===== PRODUCT VIDEO UPLOAD ROUTES =====
  app.post('/api/admin/product-videos/upload', requireAdmin, async (req, res) => {
    try {
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      const { uploadURL, videoId } = await objectStorageService.getProductVideoUploadURL();
      res.json({ uploadURL, videoId });
    } catch (error) {
      console.error("Error getting product video upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  app.post('/api/admin/product-videos/public', requireAdmin, async (req, res) => {
    try {
      const { videoId } = req.body;
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      const videoUrl = await objectStorageService.setProductVideoPublic(videoId);
      res.json({ videoUrl });
    } catch (error) {
      console.error("Error setting product video public:", error);
      res.status(500).json({ message: "Failed to make video public" });
    }
  });

  app.get('/api/product-videos/:videoId', async (req, res) => {
    try {
      const { videoId } = req.params;
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      const videoFile = await objectStorageService.getProductVideoFile(videoId);
      
      // Check if video is public
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile: videoFile,
        requestedPermission: (await import('./objectAcl.js')).ObjectPermission.READ,
      });
      
      if (!canAccess) {
        return res.status(404).json({ message: "Video not found" });
      }
      
      // Set video-specific headers
      const [metadata] = await videoFile.getMetadata();
      res.set({
        'Content-Type': metadata.contentType || 'video/mp4',
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=3600',
      });
      
      await objectStorageService.downloadObject(videoFile, res);
    } catch (error) {
      console.error("Error serving product video:", error);
      if (error.name === 'ObjectNotFoundError') {
        return res.status(404).json({ message: "Video not found" });
      }
      res.status(500).json({ message: "Failed to serve video" });
    }
  });

  app.delete('/api/admin/product-videos/:videoId', requireAdmin, async (req, res) => {
    try {
      const { videoId } = req.params;
      const ObjectStorageService = (await import('./objectStorage.js')).ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      await objectStorageService.deleteProductVideo(videoId);
      res.json({ message: "Video deleted successfully" });
    } catch (error) {
      console.error("Error deleting product video:", error);
      res.status(500).json({ message: "Failed to delete video" });
    }
  });

  // ===== PRODUCT VARIANT ROUTES =====
  app.get('/api/admin/products/:productId/variants', requireAdmin, async (req, res) => {
    try {
      const { productId } = req.params;
      const variants = await storage.getVariants(productId);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching variants:", error);
      res.status(500).json({ message: "Failed to fetch variants" });
    }
  });

  app.post('/api/admin/products/:productId/variants', requireAdmin, async (req, res) => {
    try {
      const { productId } = req.params;
      const variantData = req.body;
      
      // Generate SKU if not provided
      if (!variantData.sku) {
        const product = await storage.getProduct(productId);
        if (!product) {
          return res.status(404).json({ message: "Product not found" });
        }
        
        const productCode = product.name.substring(0, 3).toUpperCase();
        const sizeCode = variantData.size ? variantData.size.substring(0, 2).toUpperCase() : 'NS';
        const colorCode = variantData.color ? variantData.color.substring(0, 2).toUpperCase() : 'NC';
        const randomCode = Math.random().toString(36).substring(2, 5).toUpperCase();
        variantData.sku = `${productCode}-${sizeCode}${colorCode}-${randomCode}`;
      }
      
      const variant = await storage.createVariant({
        ...variantData,
        productId,
      });
      
      res.status(201).json(variant);
    } catch (error) {
      console.error("Error creating variant:", error);
      res.status(500).json({ message: "Failed to create variant" });
    }
  });

  app.put('/api/admin/products/:productId/variants/:variantId', requireAdmin, async (req, res) => {
    try {
      const { variantId } = req.params;
      const variantData = req.body;
      
      const updatedVariant = await storage.updateVariant(variantId, variantData);
      res.json(updatedVariant);
    } catch (error) {
      console.error("Error updating variant:", error);
      res.status(500).json({ message: "Failed to update variant" });
    }
  });

  app.delete('/api/admin/products/:productId/variants/:variantId', requireAdmin, async (req, res) => {
    try {
      const { variantId } = req.params;
      await storage.deleteVariant(variantId);
      res.json({ message: "Variant deleted successfully" });
    } catch (error) {
      console.error("Error deleting variant:", error);
      res.status(500).json({ message: "Failed to delete variant" });
    }
  });

  app.post('/api/admin/products/:productId/variants/bulk-update', requireAdmin, async (req, res) => {
    try {
      const { updates } = req.body;
      
      for (const update of updates) {
        await storage.updateVariant(update.variantId, update.data);
      }
      
      res.json({ message: "Variants updated successfully" });
    } catch (error) {
      console.error("Error bulk updating variants:", error);
      res.status(500).json({ message: "Failed to update variants" });
    }
  });

  // Public variant routes for customer-facing functionality
  app.get('/api/products/:productId/variants', async (req, res) => {
    try {
      const { productId } = req.params;
      const variants = await storage.getActiveVariants(productId);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching product variants:", error);
      res.status(500).json({ message: "Failed to fetch variants" });
    }
  });

  // ===== REVIEW ROUTES =====
  // Get reviews for a product
  app.get('/api/products/:productId/reviews', async (req, res) => {
    try {
      const { productId } = req.params;
      const reviews = await storage.getProductReviews(productId, true); // Only approved reviews
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching product reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Get review statistics for a product
  app.get('/api/products/:productId/review-stats', async (req, res) => {
    try {
      const { productId } = req.params;
      const stats = await storage.getReviewStats(productId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching review stats:", error);
      res.status(500).json({ message: "Failed to fetch review statistics" });
    }
  });

  // Create a new review
  app.post('/api/reviews', async (req, res) => {
    try {
      const reviewData = req.body;
      
      // Validate review data
      const validatedData = insertReviewSchema.parse(reviewData);
      
      const review = await storage.createReview(validatedData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid review data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Admin review management routes
  app.get('/api/admin/reviews', requireAdmin, async (req, res) => {
    try {
      const { search, approved, productId } = req.query;
      
      const filters = {
        search: search as string,
        approved: approved === 'true' ? true : approved === 'false' ? false : undefined,
        productId: productId as string,
      };
      
      const reviews = await storage.getAdminReviews(filters);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching admin reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.put('/api/admin/reviews/:reviewId/approve', requireAdmin, async (req, res) => {
    try {
      const { reviewId } = req.params;
      await storage.approveReview(reviewId);
      res.json({ message: "Review approved successfully" });
    } catch (error) {
      console.error("Error approving review:", error);
      res.status(500).json({ message: "Failed to approve review" });
    }
  });

  app.put('/api/admin/reviews/:reviewId/reject', requireAdmin, async (req, res) => {
    try {
      const { reviewId } = req.params;
      await storage.rejectReview(reviewId);
      res.json({ message: "Review rejected successfully" });
    } catch (error) {
      console.error("Error rejecting review:", error);
      res.status(500).json({ message: "Failed to reject review" });
    }
  });

  app.delete('/api/admin/reviews/:reviewId', requireAdmin, async (req, res) => {
    try {
      const { reviewId } = req.params;
      await storage.deleteReview(reviewId);
      res.json({ message: "Review deleted successfully" });
    } catch (error) {
      console.error("Error deleting review:", error);
      res.status(500).json({ message: "Failed to delete review" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}