import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import { insertProductSchema, insertFeaturedProductSchema, insertCollectionSchema, loginUserSchema, registerUserSchema, insertSupplierSchema, insertSupplierProductSchema, insertOrderSchema, insertReviewSchema, insertReviewRequestSchema, ORDER_STATUSES, insertGoogleSheetsSchemaSchema, insertGoogleSheetsInventorySchema, insertProductDraftSchema } from "@shared/schema";
import { calculatePricing, type PricingInput } from "@shared/pricing";
import { paystackService } from "./paystack";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { inventoryService } from "./inventoryService";
import { googleSheetsService } from "./googleSheetsService";

// Authentication middleware
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

// Admin middleware
function requireAdmin(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || req.user?.role !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

  // Validation endpoints
  app.post('/api/validate/login', async (req, res) => {
    try {
      const result = loginUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      res.json({ valid: true });
    } catch (error) {
      res.status(500).json({ message: "Validation failed" });
    }
  });

  app.post('/api/validate/register', async (req, res) => {
    try {
      const result = registerUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      res.json({ valid: true });
    } catch (error) {
      res.status(500).json({ message: "Validation failed" });
    }
  });

  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/products', requireAdmin, async (req: any, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Collection routes
  app.get('/api/collections', async (req, res) => {
    try {
      const collections = await storage.getCollections();
      res.json(collections);
    } catch (error) {
      console.error("Error fetching collections:", error);
      res.status(500).json({ message: "Failed to fetch collections" });
    }
  });

  app.get('/api/collections/:slug', async (req, res) => {
    try {
      const collection = await storage.getCollectionBySlug(req.params.slug);
      if (!collection) {
        return res.status(404).json({ message: "Collection not found" });
      }
      res.json(collection);
    } catch (error) {
      console.error("Error fetching collection:", error);
      res.status(500).json({ message: "Failed to fetch collection" });
    }
  });

  // Featured products routes
  app.get('/api/featured-products', async (req, res) => {
    try {
      const featuredProducts = await storage.getFeaturedProducts();
      res.json(featuredProducts);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  app.post('/api/featured-products', requireAdmin, async (req: any, res) => {
    try {
      const featuredProductData = insertFeaturedProductSchema.parse(req.body);
      const featuredProduct = await storage.addFeaturedProduct(featuredProductData);
      res.json(featuredProduct);
    } catch (error) {
      console.error("Error adding featured product:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid featured product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add featured product" });
    }
  });

  app.delete('/api/featured-products/:productId', requireAdmin, async (req: any, res) => {
    try {
      const success = await storage.removeFeaturedProduct(req.params.productId);
      if (!success) {
        return res.status(404).json({ message: "Featured product not found" });
      }
      res.json({ message: "Featured product removed successfully" });
    } catch (error) {
      console.error("Error removing featured product:", error);
      res.status(500).json({ message: "Failed to remove featured product" });
    }
  });

  // Cart routes
  app.get('/api/cart', async (req: any, res) => {
    try {
      const userId = req.isAuthenticated() ? req.user.id : undefined;
      const sessionId = req.sessionID;
      
      const cart = await storage.getCart(userId, sessionId);
      res.json(cart || { items: [] });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  // Wishlist routes
  app.get('/api/wishlist', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const wishlist = await storage.getUserWishlist(userId);
      res.json(wishlist);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.post('/api/wishlist', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { productId } = req.body;
      
      const wishlist = await storage.addToWishlist({ userId, productId });
      res.json(wishlist);
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ message: "Failed to add to wishlist" });
    }
  });

  app.delete('/api/wishlist/:productId', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const success = await storage.removeFromWishlist(userId, req.params.productId);
      
      if (!success) {
        return res.status(404).json({ message: "Wishlist item not found" });
      }
      res.json({ message: "Removed from wishlist" });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      res.status(500).json({ message: "Failed to remove from wishlist" });
    }
  });

  // Review routes
  app.get('/api/products/:productId/reviews', async (req, res) => {
    try {
      const reviews = await storage.getProductReviews(req.params.productId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching product reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post('/api/reviews', async (req, res) => {
    try {
      const reviewData = insertReviewSchema.parse(req.body);
      
      // If user is authenticated, use their ID and mark as verified purchase if they bought the product
      if (req.isAuthenticated()) {
        reviewData.userId = req.user.id;
        
        // Check if this is a verified purchase
        if (reviewData.orderId) {
          const order = await storage.getOrder(reviewData.orderId);
          if (order && order.userId === req.user.id && order.status === 'delivered') {
            reviewData.isVerifiedPurchase = true;
            
            // Update review request status if exists
            const reviewRequest = await storage.getReviewRequest(reviewData.orderId);
            if (reviewRequest) {
              await storage.updateReviewRequestStatus(reviewRequest.id, 'completed');
            }
          }
        }
      }
      
      const review = await storage.createReview(reviewData);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid review data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.put('/api/admin/reviews/:reviewId/approve', requireAdmin, async (req, res) => {
    try {
      const review = await storage.approveReview(req.params.reviewId);
      if (!review) {
        return res.status(404).json({ message: "Review not found" });
      }
      res.json(review);
    } catch (error) {
      console.error("Error approving review:", error);
      res.status(500).json({ message: "Failed to approve review" });
    }
  });

  // Review request routes
  app.get('/api/orders/:orderId/review-request', async (req, res) => {
    try {
      const reviewRequest = await storage.getReviewRequest(req.params.orderId);
      if (!reviewRequest) {
        return res.status(404).json({ message: "Review request not found" });
      }
      res.json(reviewRequest);
    } catch (error) {
      console.error("Error fetching review request:", error);
      res.status(500).json({ message: "Failed to fetch review request" });
    }
  });

  app.get('/api/orders/:orderId/reviews', async (req, res) => {
    try {
      const reviews = await storage.getOrderReviews(req.params.orderId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching order reviews:", error);
      res.status(500).json({ message: "Failed to fetch order reviews" });
    }
  });

  // Order routes
  app.get('/api/orders', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      let orders;
      if (user?.role === 'admin') {
        orders = await storage.getOrders();
      } else {
        orders = await storage.getUserOrders(userId);
      }
      
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Admin stats route
  app.get('/api/admin/stats', requireAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // Admin order management routes
  app.get('/api/admin/orders', requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getOrdersWithDetails();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching admin orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.put('/api/admin/orders/:orderId/status', requireAdmin, async (req, res) => {
    try {
      const { orderId } = req.params;
      const { status, notes, trackingNumber, kartghTrackingNumber } = req.body;

      if (!Object.values(ORDER_STATUSES).includes(status)) {
        return res.status(400).json({ message: "Invalid order status" });
      }

      const success = await storage.updateOrderStatus(orderId, {
        status,
        notes,
        trackingNumber,
        kartghTrackingNumber,
      });

      if (!success) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Create review request when order is marked as delivered
      if (status === 'delivered') {
        try {
          const order = await storage.getOrder(orderId);
          if (order) {
            // Check if review request already exists
            const existingRequest = await storage.getReviewRequest(orderId);
            if (!existingRequest) {
              const expiresAt = new Date();
              expiresAt.setDate(expiresAt.getDate() + 30); // 30 days to submit review
              
              await storage.createReviewRequest({
                orderId,
                userId: order.userId,
                email: order.email,
                status: 'pending',
                expiresAt,
              });
            }
          }
        } catch (error) {
          console.error("Error creating review request:", error);
          // Don't fail the order update if review request creation fails
        }
      }

      res.json({ message: "Order status updated successfully" });
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // ==================== ADVANCED FEATURES ====================

  // Supplier Management Routes
  app.get('/api/suppliers', requireAdmin, async (req, res) => {
    try {
      const suppliers = await storage.getSuppliers();
      res.json(suppliers);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      res.status(500).json({ message: "Failed to fetch suppliers" });
    }
  });

  app.post('/api/suppliers', requireAdmin, async (req, res) => {
    try {
      const result = insertSupplierSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      const supplier = await storage.createSupplier(result.data);
      res.status(201).json(supplier);
    } catch (error) {
      console.error("Error creating supplier:", error);
      res.status(500).json({ message: "Failed to create supplier" });
    }
  });

  app.put('/api/suppliers/:id', requireAdmin, async (req, res) => {
    try {
      const supplier = await storage.updateSupplier(req.params.id, req.body);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error) {
      console.error("Error updating supplier:", error);
      res.status(500).json({ message: "Failed to update supplier" });
    }
  });

  app.delete('/api/suppliers/:id', requireAdmin, async (req, res) => {
    try {
      const success = await storage.deleteSupplier(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json({ message: "Supplier deleted successfully" });
    } catch (error) {
      console.error("Error deleting supplier:", error);
      res.status(500).json({ message: "Failed to delete supplier" });
    }
  });

  // Supplier Products Routes
  app.get('/api/supplier-products', requireAdmin, async (req, res) => {
    try {
      const supplierId = req.query.supplierId as string;
      const supplierProducts = await storage.getSupplierProducts(supplierId);
      res.json(supplierProducts);
    } catch (error) {
      console.error("Error fetching supplier products:", error);
      res.status(500).json({ message: "Failed to fetch supplier products" });
    }
  });

  app.post('/api/supplier-products', requireAdmin, async (req, res) => {
    try {
      const result = insertSupplierProductSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      const supplierProduct = await storage.createSupplierProduct(result.data);
      res.status(201).json(supplierProduct);
    } catch (error) {
      console.error("Error creating supplier product:", error);
      res.status(500).json({ message: "Failed to create supplier product" });
    }
  });

  app.put('/api/supplier-products/:id', requireAdmin, async (req, res) => {
    try {
      const supplierProduct = await storage.updateSupplierProduct(req.params.id, req.body);
      if (!supplierProduct) {
        return res.status(404).json({ message: "Supplier product not found" });
      }
      res.json(supplierProduct);
    } catch (error) {
      console.error("Error updating supplier product:", error);
      res.status(500).json({ message: "Failed to update supplier product" });
    }
  });

  // Inventory Management Routes (Excel-like Grid)
  app.get('/api/admin/inventory', requireAdmin, async (req, res) => {
    try {
      const viewMode = req.query.viewMode as string;
      const filters = req.query.filters ? JSON.parse(req.query.filters as string) : {};
      const products = await storage.getInventoryItems(viewMode, filters);
      res.json(products);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.put('/api/admin/inventory/:id', requireAdmin, async (req, res) => {
    try {
      const product = await storage.updateProduct(req.params.id, req.body);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error updating inventory item:", error);
      res.status(500).json({ message: "Failed to update inventory item" });
    }
  });

  app.put('/api/admin/inventory/bulk', requireAdmin, async (req, res) => {
    try {
      const { updates } = req.body;
      const success = await storage.bulkUpdateProducts(updates);
      if (!success) {
        return res.status(500).json({ message: "Bulk update failed" });
      }
      res.json({ message: "Bulk update completed successfully" });
    } catch (error) {
      console.error("Error in bulk update:", error);
      res.status(500).json({ message: "Failed to perform bulk update" });
    }
  });

  app.post('/api/admin/inventory/recompute-pricing', requireAdmin, async (req, res) => {
    try {
      const { itemIds } = req.body;
      const success = await storage.recomputeProductPricing(itemIds);
      if (!success) {
        return res.status(500).json({ message: "Pricing recomputation failed" });
      }
      res.json({ message: "Pricing recomputed successfully" });
    } catch (error) {
      console.error("Error recomputing pricing:", error);
      res.status(500).json({ message: "Failed to recompute pricing" });
    }
  });

  // Pricing Calculation Endpoint
  app.post('/api/calculate-pricing', requireAdmin, async (req, res) => {
    try {
      const pricingInput: PricingInput = req.body;
      const result = calculatePricing(pricingInput);
      res.json(result);
    } catch (error) {
      console.error("Error calculating pricing:", error);
      res.status(500).json({ message: "Failed to calculate pricing" });
    }
  });

  // Settings Routes
  app.get('/api/settings', requireAdmin, async (req, res) => {
    try {
      const category = req.query.category as string;
      const settings = await storage.getSettings(category);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put('/api/settings/:key', requireAdmin, async (req: any, res) => {
    try {
      const { value } = req.body;
      const userId = req.user.id;
      const setting = await storage.updateSetting(req.params.key, value, userId);
      res.json(setting);
    } catch (error) {
      console.error("Error updating setting:", error);
      res.status(500).json({ message: "Failed to update setting" });
    }
  });

  // ==================== PAYMENT PROCESSING ====================

  // Get admin stats
  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getOrders();
      const products = await storage.getProducts();
      const users = await storage.getUsers();

      const revenue = orders
        .filter(order => order.paymentStatus === 'paid')
        .reduce((sum, order) => sum + parseFloat(order.total), 0);

      const stats = {
        revenue: revenue.toString(),
        orders: orders.length,
        products: products.length,
        customers: users.length,
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Initialize payment
  app.post('/api/payments/initialize', requireAuth, async (req: any, res) => {
    try {
      const { cartItems, totalAmount, shippingAddress, billingAddress } = req.body;
      const user = req.user;
      
      // Validate cart items and calculate total
      let calculatedTotal = 0;
      const orderItems = [];
      
      for (const item of cartItems) {
        const product = await storage.getProduct(item.productId);
        if (!product) {
          return res.status(400).json({ message: `Product ${item.productId} not found` });
        }
        
        // Check inventory policy
        if (product.inventoryPolicy === 'stock' && (product.stockQuantity || 0) < item.quantity) {
          return res.status(400).json({ 
            message: `Insufficient stock for ${product.name}. Only ${product.stockQuantity} available.` 
          });
        }
        
        const itemTotal = parseFloat(product.basePrice || "0") * item.quantity;
        calculatedTotal += itemTotal;
        
        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          price: parseFloat(product.basePrice || "0"),
          subtotal: itemTotal,
        });
      }
      
      // Validate total amount
      if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
        return res.status(400).json({ message: "Total amount mismatch" });
      }
      
      // Generate payment reference
      const paymentReference = paystackService.generatePaymentReference("DELLORE");
      
      // Create pending order
      const orderData = {
        email: user.email,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        orderNumber: `DELLORE-${Date.now()}`,
        subtotal: totalAmount.toString(),
        total: totalAmount.toString(),
        userId: user.id,
        items: JSON.stringify(orderItems),
        paymentStatus: 'pending' as const,
        status: 'pending' as const,
        paymentReference,
        shippingAddress: JSON.stringify(shippingAddress),
        billingAddress: JSON.stringify(billingAddress),
        paymentProvider: 'paystack' as const,
      };
      
      const order = await storage.createOrder(orderData);
      
      // Initialize Paystack payment
      const paymentData = await paystackService.initializePayment({
        email: user.email,
        amount: totalAmount,
        reference: paymentReference,
        callback_url: `${req.protocol}://${req.get('host')}/payment/callback`,
        metadata: {
          orderId: order.id,
          userId: user.id,
          customerName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        },
      });
      
      res.json({
        paymentUrl: paymentData.data.authorization_url,
        reference: paymentReference,
        orderId: order.id,
        accessCode: paymentData.data.access_code,
      });
      
    } catch (error) {
      console.error("Payment initialization error:", error);
      res.status(500).json({ message: "Failed to initialize payment" });
    }
  });

  // Verify payment
  app.post('/api/payments/verify', async (req, res) => {
    try {
      const { reference } = req.body;
      
      if (!reference) {
        return res.status(400).json({ message: "Payment reference is required" });
      }
      
      // Verify payment with Paystack
      const verification = await paystackService.verifyPayment(reference);
      
      if (!verification.status) {
        return res.status(400).json({ message: "Payment verification failed" });
      }
      
      const paymentData = verification.data;
      
      // Find order by payment reference
      const order = await storage.getOrderByPaymentReference(reference);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Update order based on payment status
      if (paymentData.status === 'success') {
        const updatedOrder = await storage.updateOrder(order.id, {
          paymentStatus: 'paid',
          status: 'processing',
          paidAt: new Date(paymentData.paid_at),
          paymentData: JSON.stringify(paymentData),
        });
        
        // Update inventory for stock-managed products
        const orderItems = JSON.parse(order.items);
        for (const item of orderItems) {
          const product = await storage.getProduct(item.productId);
          if (product?.inventoryPolicy === 'stock') {
            await storage.updateProduct(item.productId, {
              stockQuantity: Math.max(0, (product.stockQuantity || 0) - item.quantity),
            });
          }
        }
        
        // Create audit log
        await storage.createAuditLog({
          userId: order.userId,
          action: 'payment_completed',
          entityType: 'order',
          entityId: order.id,
        });
        
        res.json({
          status: 'success',
          order: updatedOrder,
          paymentData: {
            amount: paymentData.amount / 100, // Convert from kobo to GHS
            currency: paymentData.currency,
            paidAt: paymentData.paid_at,
            channel: paymentData.channel,
            reference: paymentData.reference,
          },
        });
        
      } else {
        await storage.updateOrder(order.id, {
          paymentStatus: 'failed',
          status: 'cancelled',
          paymentData: JSON.stringify(paymentData),
        });
        
        res.json({
          status: 'failed',
          message: paymentData.gateway_response || 'Payment failed',
        });
      }
      
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // Paystack webhook endpoint
  app.post('/api/webhooks/paystack', async (req, res) => {
    try {
      const signature = req.headers['x-paystack-signature'] as string;
      const body = JSON.stringify(req.body);
      
      // Validate webhook signature
      if (!paystackService.validateWebhookSignature(body, signature)) {
        return res.status(400).json({ message: "Invalid signature" });
      }
      
      const webhookEvent = paystackService.processWebhookEvent(req.body);
      
      // Handle different webhook events
      switch (webhookEvent.eventType) {
        case 'charge.success':
          // Payment successful - this is handled in verify endpoint
          console.log(`Payment successful: ${webhookEvent.reference}`);
          break;
          
        case 'charge.failed':
          // Payment failed
          console.log(`Payment failed: ${webhookEvent.reference}`);
          if (webhookEvent.reference) {
            const order = await storage.getOrderByPaymentReference(webhookEvent.reference);
            if (order) {
              await storage.updateOrder(order.id, {
                paymentStatus: 'failed',
                orderStatus: 'cancelled',
              });
            }
          }
          break;
          
        case 'transfer.success':
        case 'transfer.failed':
        case 'transfer.reversed':
          // Handle transfer events (for future marketplace features)
          console.log(`Transfer event: ${webhookEvent.eventType}`);
          break;
          
        default:
          console.log(`Unhandled webhook event: ${webhookEvent.eventType}`);
      }
      
      res.status(200).json({ message: "Webhook processed successfully" });
      
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  // Payment callback page (for redirect after payment)
  app.get('/payment/callback', async (req, res) => {
    const { reference, trxref } = req.query;
    const paymentReference = reference || trxref;
    
    if (paymentReference) {
      // Redirect to frontend with payment reference for verification
      res.redirect(`/?payment_reference=${paymentReference}&payment_status=callback`);
    } else {
      res.redirect('/?payment_status=error');
    }
  });

  // Get payment fees calculation
  app.post('/api/payments/calculate-fees', async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Valid amount is required" });
      }
      
      const fees = paystackService.calculatePaymentFees(amount);
      res.json(fees);
      
    } catch (error) {
      console.error("Fee calculation error:", error);
      res.status(500).json({ message: "Failed to calculate fees" });
    }
  });

  // List payment transactions (admin only)
  app.get('/api/payments/transactions', requireAdmin, async (req, res) => {
    try {
      const { page = 1, perPage = 50, status, from, to } = req.query;
      
      const transactions = await paystackService.listTransactions({
        page: parseInt(page as string),
        perPage: parseInt(perPage as string),
        status: status as string,
        from: from as string,
        to: to as string,
      });
      
      res.json(transactions);
      
    } catch (error) {
      console.error("Transaction listing error:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // ==================== SUPPLIER PRODUCT MANAGEMENT ====================

  // Get all supplier products
  app.get('/api/supplier-products', requireAdmin, async (req, res) => {
    try {
      const supplierProducts = await storage.getSupplierProducts();
      res.json(supplierProducts);
    } catch (error) {
      console.error("Error fetching supplier products:", error);
      res.status(500).json({ message: "Failed to fetch supplier products" });
    }
  });

  // Create supplier product
  app.post('/api/supplier-products', requireAdmin, async (req: any, res) => {
    try {
      const supplierProductData = req.body;
      const supplierProduct = await storage.createSupplierProduct({
        ...supplierProductData,
        images: JSON.stringify(supplierProductData.images || []),
      });
      res.status(201).json(supplierProduct);
    } catch (error) {
      console.error("Error creating supplier product:", error);
      res.status(500).json({ message: "Failed to create supplier product" });
    }
  });

  // Update supplier product
  app.put('/api/supplier-products/:id', requireAdmin, async (req, res) => {
    try {
      const supplierProduct = await storage.updateSupplierProduct(req.params.id, req.body);
      if (!supplierProduct) {
        return res.status(404).json({ message: "Supplier product not found" });
      }
      res.json(supplierProduct);
    } catch (error) {
      console.error("Error updating supplier product:", error);
      res.status(500).json({ message: "Failed to update supplier product" });
    }
  });

  // Delete supplier product
  app.delete('/api/supplier-products/:id', requireAdmin, async (req, res) => {
    try {
      await storage.deleteSupplierProduct(req.params.id);
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting supplier product:", error);
      res.status(500).json({ message: "Failed to delete supplier product" });
    }
  });

  // ==================== PROCUREMENT ORDERS ====================

  // Get all procurement orders
  app.get('/api/procurement-orders', requireAdmin, async (req, res) => {
    try {
      const procurementOrders = await storage.getProcurementOrders();
      res.json(procurementOrders);
    } catch (error) {
      console.error("Error fetching procurement orders:", error);
      res.status(500).json({ message: "Failed to fetch procurement orders" });
    }
  });

  // Create procurement order
  app.post('/api/procurement-orders', requireAdmin, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const procurementOrder = await storage.createProcurementOrder({
        ...req.body,
        createdBy: userId,
        items: JSON.stringify(req.body.items || []),
      });
      res.status(201).json(procurementOrder);
    } catch (error) {
      console.error("Error creating procurement order:", error);
      res.status(500).json({ message: "Failed to create procurement order" });
    }
  });

  // Update procurement order status
  app.put('/api/procurement-orders/:id/status', requireAdmin, async (req, res) => {
    try {
      const { status, notes } = req.body;
      const procurementOrder = await storage.updateProcurementOrder(req.params.id, {
        status,
        notes,
        updatedAt: new Date(),
      });
      
      if (!procurementOrder) {
        return res.status(404).json({ message: "Procurement order not found" });
      }
      
      res.json(procurementOrder);
    } catch (error) {
      console.error("Error updating procurement order:", error);
      res.status(500).json({ message: "Failed to update procurement order" });
    }
  });

  // Generate procurement order PDF
  app.get('/api/procurement-orders/:id/pdf', requireAdmin, async (req, res) => {
    try {
      const procurementOrder = await storage.getProcurementOrder(req.params.id);
      if (!procurementOrder) {
        return res.status(404).json({ message: "Procurement order not found" });
      }

      // For now, return JSON with PDF generation placeholder
      // In production, integrate with PDF generation library
      res.json({
        message: "PDF generation would happen here",
        procurementOrder,
        downloadUrl: `/api/procurement-orders/${req.params.id}/download-pdf`,
      });
    } catch (error) {
      console.error("Error generating procurement order PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // ==================== PRODUCT VALIDATION & PUBLISHING ====================

  // Validate products
  app.post('/api/products/validate', requireAdmin, async (req: any, res) => {
    try {
      const { productIds } = req.body;
      const validationResults = [];

      for (const productId of productIds) {
        const product = await storage.getProduct(productId);
        if (!product) continue;

        const errors = [];
        const warnings = [];

        // Validation rules
        if (!product.name || product.name.length < 3) {
          errors.push({ field: 'name', message: 'Product name must be at least 3 characters', severity: 'error' });
        }
        if (!product.description || product.description.length < 20) {
          errors.push({ field: 'description', message: 'Description must be at least 20 characters', severity: 'error' });
        }
        if (!product.basePrice || parseFloat(product.basePrice) <= 0) {
          errors.push({ field: 'basePrice', message: 'Price must be greater than 0', severity: 'error' });
        }
        if (!product.imageUrls || product.imageUrls.length === 0) {
          errors.push({ field: 'imageUrls', message: 'At least 1 product image is required', severity: 'error' });
        }

        // Warnings
        if (product.description && product.description.length < 50) {
          warnings.push({ field: 'description', message: 'Description is short', recommendation: 'Consider adding more detailed description' });
        }

        validationResults.push({
          productId,
          isValid: errors.length === 0,
          errors,
          warnings
        });
      }

      res.json(validationResults);
    } catch (error) {
      console.error("Error validating products:", error);
      res.status(500).json({ message: "Failed to validate products" });
    }
  });

  // Mark products as ready
  app.put('/api/products/mark-ready', requireAdmin, async (req: any, res) => {
    try {
      const { productIds } = req.body;
      const updatedProducts = [];

      for (const productId of productIds) {
        const product = await storage.updateProduct(productId, { 
          status: 'ready',
          updatedAt: new Date()
        });
        if (product) updatedProducts.push(product);
      }

      res.json({ 
        message: `${updatedProducts.length} products marked as ready`,
        products: updatedProducts 
      });
    } catch (error) {
      console.error("Error marking products ready:", error);
      res.status(500).json({ message: "Failed to mark products ready" });
    }
  });

  // Publish products
  app.put('/api/products/publish', requireAdmin, async (req: any, res) => {
    try {
      const { productIds } = req.body;
      const publishedProducts = [];

      for (const productId of productIds) {
        const product = await storage.updateProduct(productId, { 
          status: 'published',
          isActive: true,
          updatedAt: new Date()
        });
        if (product) publishedProducts.push(product);
      }

      res.json({ 
        message: `${publishedProducts.length} products published to storefront`,
        products: publishedProducts 
      });
    } catch (error) {
      console.error("Error publishing products:", error);
      res.status(500).json({ message: "Failed to publish products" });
    }
  });

  // Create product with variants
  app.post('/api/products/with-variants', requireAdmin, async (req: any, res) => {
    try {
      const { name, description, category, images, variants } = req.body;
      
      // Create base product
      const product = await storage.createProduct({
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        description,
        category,
        basePrice: variants[0]?.basePrice?.toString() || "0",
        imageUrls: JSON.stringify(images || []),
        stockQuantity: variants.reduce((sum: number, v: any) => sum + (v.stockQuantity || 0), 0),
        status: 'draft',
        isActive: false,
      });

      // Create product variants (if system supports variants)
      // For now, we'll store the first variant as the main product
      
      res.status(201).json({
        product,
        variantCount: variants.length,
        message: `Product created with ${variants.length} variants`
      });
    } catch (error) {
      console.error("Error creating product with variants:", error);
      res.status(500).json({ message: "Failed to create product with variants" });
    }
  });

  // ==================== FINANCE REPORTING ====================

  // Get finance metrics
  app.get('/api/admin/finance/metrics', requireAdmin, async (req, res) => {
    try {
      const { period = '30d' } = req.query;
      
      // Calculate date range
      const now = new Date();
      const startDate = new Date();
      
      switch (period) {
        case '7d':
          startDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
        case 'ytd':
          startDate.setMonth(0, 1);
          break;
        default:
          startDate.setDate(now.getDate() - 30);
      }

      // Get orders in period
      const orders = await storage.getOrders();
      const periodOrders = orders.filter(order => 
        new Date(order.createdAt) >= startDate && new Date(order.createdAt) <= now
      );

      // Calculate metrics
      const gmv = periodOrders.reduce((sum, order) => sum + parseFloat(order.total), 0);
      const paystackFees = gmv * 0.015; // 1.5% Paystack fee
      const processingFees = gmv * 0.005; // 0.5% processing fee
      const revenue = gmv - paystackFees - processingFees;
      
      const procurementCosts = gmv * 0.4; // 40% estimated procurement cost
      const shippingCosts = gmv * 0.05; // 5% shipping
      const operationalCosts = gmv * 0.1; // 10% operational
      
      const totalCosts = procurementCosts + shippingCosts + operationalCosts;
      const netProfit = revenue - totalCosts;
      const marginPercentage = gmv > 0 ? (netProfit / gmv) * 100 : 0;

      const metrics = {
        period,
        gmv,
        revenue,
        fees: {
          paystack: paystackFees,
          processing: processingFees,
          other: 0
        },
        costs: {
          procurement: procurementCosts,
          shipping: shippingCosts,
          duties: 0,
          operational: operationalCosts
        },
        margins: {
          gross: revenue,
          net: netProfit,
          percentage: marginPercentage
        },
        orders: {
          total: periodOrders.length,
          average: periodOrders.length > 0 ? gmv / periodOrders.length : 0,
          paid: periodOrders.filter(o => o.status === 'paid').length,
          pending: periodOrders.filter(o => o.status === 'pending').length
        },
        customers: {
          total: new Set(periodOrders.map(o => o.userId)).size,
          new: Math.floor(new Set(periodOrders.map(o => o.userId)).size * 0.3),
          returning: Math.floor(new Set(periodOrders.map(o => o.userId)).size * 0.7)
        }
      };

      res.json(metrics);
    } catch (error) {
      console.error("Error fetching finance metrics:", error);
      res.status(500).json({ message: "Failed to fetch finance metrics" });
    }
  });

  // Get finance transactions
  app.get('/api/admin/finance/transactions', requireAdmin, async (req, res) => {
    try {
      const { period = '30d' } = req.query;
      const orders = await storage.getOrders();
      
      const transactions = orders.map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        customerEmail: order.customerEmail || 'N/A',
        amount: parseFloat(order.total),
        fees: parseFloat(order.total) * 0.02, // 2% total fees
        netAmount: parseFloat(order.total) * 0.98,
        status: order.paymentStatus || order.status,
        provider: order.paymentMethod || 'paystack',
        createdAt: order.createdAt
      }));

      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Get procurement spending
  app.get('/api/admin/finance/procurement-spend', requireAdmin, async (req, res) => {
    try {
      const procurementOrders = await storage.getProcurementOrders();
      
      const spend = procurementOrders.map(order => ({
        id: order.id,
        supplierName: order.supplier?.name || 'Unknown Supplier',
        orderDate: order.createdAt,
        totalAmount: parseFloat(order.totalAmount || '0'),
        status: order.status,
        items: order.items?.length || 0
      }));

      res.json(spend);
    } catch (error) {
      console.error("Error fetching procurement spending:", error);
      res.status(500).json({ message: "Failed to fetch procurement spending" });
    }
  });

  // Export financial report
  app.get('/api/admin/finance/export', requireAdmin, async (req, res) => {
    try {
      const { period = '30d', format = 'csv' } = req.query;
      
      // Get basic metrics for export
      const orders = await storage.getOrders();
      const metrics = orders.map(order => ({
        'Order Number': order.orderNumber,
        'Date': new Date(order.createdAt).toISOString().split('T')[0],
        'Customer': order.customerEmail || 'N/A',
        'Total': parseFloat(order.total),
        'Status': order.status,
        'Payment Method': order.paymentMethod || 'paystack'
      }));

      if (format === 'csv') {
        const headers = Object.keys(metrics[0] || {}).join(',');
        const rows = metrics.map(row => Object.values(row).join(','));
        const csv = [headers, ...rows].join('\n');
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="finance-report-${period}.csv"`);
        res.send(csv);
      } else {
        // For XLSX, return CSV for now (can be enhanced with proper XLSX library)
        const headers = Object.keys(metrics[0] || {}).join(',');
        const rows = metrics.map(row => Object.values(row).join(','));
        const csv = [headers, ...rows].join('\n');
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="finance-report-${period}.csv"`);
        res.send(csv);
      }
    } catch (error) {
      console.error("Error exporting financial report:", error);
      res.status(500).json({ message: "Failed to export report" });
    }
  });

  // Object Storage Routes for Product Images
  const objectStorageService = new ObjectStorageService();

  // Endpoint for getting upload URL for product images
  app.post('/api/objects/upload', requireAdmin, async (req, res) => {
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error('Error getting upload URL:', error);
      res.status(500).json({ error: 'Failed to get upload URL' });
    }
  });

  // Endpoint for setting ACL policy for product images (make them public)
  app.put('/api/product-images', requireAdmin, async (req, res) => {
    try {
      if (!req.body.imageURL) {
        return res.status(400).json({ error: 'imageURL is required' });
      }

      const userId = req.user?.id;
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.imageURL,
        {
          owner: userId,
          visibility: 'public', // Product images should be public
        }
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error('Error setting product image ACL:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Endpoint for serving product images
  app.get('/objects/:objectPath(*)', async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error('Error serving object:', error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Endpoint for serving public assets (for any future public assets)
  app.get('/public-objects/:filePath(*)', async (req, res) => {
    try {
      const filePath = req.params.filePath;
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: 'File not found' });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error('Error searching for public object:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Google Sheets Inventory Management Routes
  
  // Detect field mappings from sheet
  app.post('/api/inventory/detect-mappings', requireAdmin, async (req, res) => {
    try {
      const { sheetUrl, worksheetName } = req.body;
      
      if (!sheetUrl || !worksheetName) {
        return res.status(400).json({ error: 'Sheet URL and worksheet name are required' });
      }

      const result = await inventoryService.detectFieldMappings(sheetUrl, worksheetName);
      res.json(result);
    } catch (error: any) {
      console.error('Error detecting field mappings:', error);
      res.status(500).json({ error: error.message || 'Failed to detect field mappings' });
    }
  });

  // Setup new sheet schema
  app.post('/api/inventory/setup-schema', requireAdmin, async (req, res) => {
    try {
      const result = insertGoogleSheetsSchemaSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }

      const schema = await inventoryService.setupSheetSchema(result.data);
      res.json(schema);
    } catch (error: any) {
      console.error('Error setting up schema:', error);
      res.status(500).json({ error: error.message || 'Failed to setup schema' });
    }
  });

  // Get all schemas
  app.get('/api/inventory/schemas', requireAdmin, async (req, res) => {
    try {
      const schemas = await inventoryService.getAllSchemas();
      res.json(schemas);
    } catch (error: any) {
      console.error('Error fetching schemas:', error);
      res.status(500).json({ error: 'Failed to fetch schemas' });
    }
  });

  // Sync sheet to inventory
  app.post('/api/inventory/sync/:schemaId', requireAdmin, async (req, res) => {
    try {
      const { schemaId } = req.params;
      const result = await inventoryService.syncSheetToInventory(schemaId);
      res.json(result);
    } catch (error: any) {
      console.error('Error syncing inventory:', error);
      res.status(500).json({ error: error.message || 'Failed to sync inventory' });
    }
  });

  // Get inventory items for a schema
  app.get('/api/inventory/:schemaId/items', requireAdmin, async (req, res) => {
    try {
      const { schemaId } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const items = await inventoryService.getInventoryItems(schemaId, limit, offset);
      res.json(items);
    } catch (error: any) {
      console.error('Error fetching inventory items:', error);
      res.status(500).json({ error: 'Failed to fetch inventory items' });
    }
  });

  // Update inventory item
  app.put('/api/inventory/items/:itemId', requireAdmin, async (req, res) => {
    try {
      const { itemId } = req.params;
      const updates = req.body;
      
      await inventoryService.updateInventoryItemManually(itemId, updates);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error updating inventory item:', error);
      res.status(500).json({ error: 'Failed to update inventory item' });
    }
  });

  // Create product draft from inventory item
  app.post('/api/inventory/items/:itemId/create-draft', requireAdmin, async (req, res) => {
    try {
      const { itemId } = req.params;
      const draftId = await inventoryService.createProductDraft(itemId);
      res.json({ draftId });
    } catch (error: any) {
      console.error('Error creating product draft:', error);
      res.status(500).json({ error: error.message || 'Failed to create product draft' });
    }
  });

  // Get sync history for a schema
  app.get('/api/inventory/:schemaId/sync-history', requireAdmin, async (req, res) => {
    try {
      const { schemaId } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const history = await inventoryService.getSyncHistory(schemaId, limit);
      res.json(history);
    } catch (error: any) {
      console.error('Error fetching sync history:', error);
      res.status(500).json({ error: 'Failed to fetch sync history' });
    }
  });

  // Delete schema
  app.delete('/api/inventory/schemas/:schemaId', requireAdmin, async (req, res) => {
    try {
      const { schemaId } = req.params;
      await inventoryService.deleteSchema(schemaId);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting schema:', error);
      res.status(500).json({ error: 'Failed to delete schema' });
    }
  });

  // Validate Google Sheets URL
  app.post('/api/inventory/validate-sheet', requireAdmin, async (req, res) => {
    try {
      const { sheetUrl } = req.body;
      
      if (!sheetUrl) {
        return res.status(400).json({ error: 'Sheet URL is required' });
      }

      const isValid = await googleSheetsService.validateSheetAccess(sheetUrl);
      const metadata = isValid ? await googleSheetsService.getSheetMetadata(sheetUrl) : null;
      
      res.json({ 
        valid: isValid,
        metadata
      });
    } catch (error: any) {
      console.error('Error validating sheet:', error);
      res.status(500).json({ error: error.message || 'Failed to validate sheet' });
    }
  });

  // Product Drafts Management Routes

  // Get all product drafts
  app.get('/api/product-drafts', requireAdmin, async (req, res) => {
    try {
      const drafts = await storage.getProductDrafts();
      res.json(drafts);
    } catch (error: any) {
      console.error('Error fetching product drafts:', error);
      res.status(500).json({ error: 'Failed to fetch product drafts' });
    }
  });

  // Get specific product draft
  app.get('/api/product-drafts/:draftId', requireAdmin, async (req, res) => {
    try {
      const { draftId } = req.params;
      const draft = await storage.getProductDraft(draftId);
      
      if (!draft) {
        return res.status(404).json({ error: 'Product draft not found' });
      }
      
      res.json(draft);
    } catch (error: any) {
      console.error('Error fetching product draft:', error);
      res.status(500).json({ error: 'Failed to fetch product draft' });
    }
  });

  // Update product draft
  app.put('/api/product-drafts/:draftId', requireAdmin, async (req, res) => {
    try {
      const { draftId } = req.params;
      const updates = req.body;

      const updatedDraft = await storage.updateProductDraft(draftId, updates);
      res.json(updatedDraft);
    } catch (error: any) {
      console.error('Error updating product draft:', error);
      res.status(500).json({ error: 'Failed to update product draft' });
    }
  });

  // Publish product draft
  app.post('/api/product-drafts/:draftId/publish', requireAdmin, async (req, res) => {
    try {
      const { draftId } = req.params;
      const product = await storage.publishProductDraft(draftId);
      res.json(product);
    } catch (error: any) {
      console.error('Error publishing product draft:', error);
      res.status(500).json({ error: error.message || 'Failed to publish product draft' });
    }
  });

  // Delete product draft
  app.delete('/api/product-drafts/:draftId', requireAdmin, async (req, res) => {
    try {
      const { draftId } = req.params;
      await storage.deleteProductDraft(draftId);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting product draft:', error);
      res.status(500).json({ error: 'Failed to delete product draft' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
