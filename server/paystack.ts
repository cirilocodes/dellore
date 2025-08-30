import crypto from "crypto";
import axios from "axios";

if (!process.env.PAYSTACK_SECRET_KEY) {
  throw new Error("PAYSTACK_SECRET_KEY environment variable must be set");
}

const PAYSTACK_BASE_URL = "https://api.paystack.co";
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

interface PaystackInitializeRequest {
  email: string;
  amount: number; // Amount in kobo (GHS cents)
  reference?: string;
  callback_url?: string;
  metadata?: Record<string, any>;
  channels?: string[];
  currency?: string;
}

interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    domain: string;
    status: "success" | "failed" | "abandoned";
    reference: string;
    amount: number;
    message: string | null;
    gateway_response: string;
    paid_at: string;
    created_at: string;
    channel: string;
    currency: string;
    ip_address: string;
    metadata: Record<string, any>;
    fees: number;
    fees_split: any;
    authorization: {
      authorization_code: string;
      bin: string;
      last4: string;
      exp_month: string;
      exp_year: string;
      channel: string;
      card_type: string;
      bank: string;
      country_code: string;
      brand: string;
      reusable: boolean;
      signature: string;
    };
    customer: {
      id: number;
      first_name: string;
      last_name: string;
      email: string;
      customer_code: string;
      phone: string;
      metadata: Record<string, any>;
      risk_action: string;
    };
    plan: any;
    subaccount: any;
    split: any;
    order_id: any;
    paidAt: string;
    createdAt: string;
    requested_amount: number;
    pos_transaction_data: any;
    source: any;
    fees_breakdown: any;
  };
}

export class PaystackService {
  private makeRequest = async <T>(
    method: "GET" | "POST" | "PUT",
    endpoint: string,
    data?: any
  ): Promise<T> => {
    try {
      const response = await axios({
        method,
        url: `${PAYSTACK_BASE_URL}${endpoint}`,
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        data,
      });

      return response.data;
    } catch (error: any) {
      console.error("Paystack API Error:", error.response?.data || error.message);
      throw new Error(
        error.response?.data?.message || "Payment processing failed"
      );
    }
  };

  /**
   * Initialize a payment transaction
   */
  async initializePayment(params: PaystackInitializeRequest): Promise<PaystackInitializeResponse> {
    // Convert GHS to kobo (multiply by 100)
    const amountInKobo = Math.round(params.amount * 100);

    const payload = {
      ...params,
      amount: amountInKobo,
      currency: params.currency || "GHS",
      channels: params.channels || ["card", "mobile_money", "bank_transfer"],
    };

    return this.makeRequest<PaystackInitializeResponse>("POST", "/transaction/initialize", payload);
  }

  /**
   * Verify a payment transaction
   */
  async verifyPayment(reference: string): Promise<PaystackVerifyResponse> {
    return this.makeRequest<PaystackVerifyResponse>("GET", `/transaction/verify/${reference}`);
  }

  /**
   * Get transaction details
   */
  async getTransaction(transactionId: string): Promise<PaystackVerifyResponse> {
    return this.makeRequest<PaystackVerifyResponse>("GET", `/transaction/${transactionId}`);
  }

  /**
   * List transactions with filters
   */
  async listTransactions(params?: {
    perPage?: number;
    page?: number;
    customer?: string;
    status?: string;
    from?: string;
    to?: string;
  }) {
    const queryParams = new URLSearchParams();
    
    if (params?.perPage) queryParams.append("perPage", params.perPage.toString());
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.customer) queryParams.append("customer", params.customer);
    if (params?.status) queryParams.append("status", params.status);
    if (params?.from) queryParams.append("from", params.from);
    if (params?.to) queryParams.append("to", params.to);

    const queryString = queryParams.toString();
    const endpoint = `/transaction${queryString ? `?${queryString}` : ""}`;

    return this.makeRequest("GET", endpoint);
  }

  /**
   * Create a customer
   */
  async createCustomer(params: {
    email: string;
    first_name: string;
    last_name: string;
    phone?: string;
    metadata?: Record<string, any>;
  }) {
    return this.makeRequest("POST", "/customer", params);
  }

  /**
   * Validate webhook signature
   */
  validateWebhookSignature(body: string, signature: string): boolean {
    const hash = crypto
      .createHmac("sha512", PAYSTACK_SECRET_KEY)
      .update(body)
      .digest("hex");
    
    return hash === signature;
  }

  /**
   * Process webhook event
   */
  processWebhookEvent(event: any): {
    eventType: string;
    data: any;
    reference?: string;
    status?: string;
  } {
    const { event: eventType, data } = event;

    return {
      eventType,
      data,
      reference: data?.reference,
      status: data?.status,
    };
  }

  /**
   * Calculate payment fees (Paystack charges)
   */
  calculatePaymentFees(amount: number): {
    paystackFee: number;
    netAmount: number;
    totalAmount: number;
  } {
    // Paystack GHS pricing: 2.9% + GHS 0.30 for local cards
    // 3.9% + GHS 0.30 for international cards
    // Using local card rate as default
    const feePercentage = 0.029; // 2.9%
    const fixedFee = 0.30; // GHS 0.30
    
    const paystackFee = (amount * feePercentage) + fixedFee;
    const netAmount = amount - paystackFee;
    const totalAmount = amount;

    return {
      paystackFee: Math.round(paystackFee * 100) / 100, // Round to 2 decimal places
      netAmount: Math.round(netAmount * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
    };
  }

  /**
   * Generate payment reference
   */
  generatePaymentReference(prefix: string = "DELLORE"): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}_${timestamp}_${random}`;
  }

  /**
   * Format amount for display
   */
  formatAmount(amount: number): string {
    return `GHS ${amount.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

export const paystackService = new PaystackService();