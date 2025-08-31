import { storage } from "./storage";
import { type CostSheet, type InsertCostSheet } from "@shared/schema";

export interface CostCalculationInput {
  variantId: string;
  supplierCost: number;
  supplierCurrency?: string;
  fxRate?: number;
  shippingCost?: number;
  dutiesTaxes?: number;
  handlingFees?: number;
  miscCosts?: number;
  pricingMethod?: 'multiplier' | 'margin' | 'fixed';
  pricingValue?: number;
  roundingRule?: 'none' | 'nearest_99' | 'nearest_95' | 'nearest_50';
}

export interface CostCalculationResult {
  landedCost: number;
  suggestedPrice: number;
  actualPrice: number;
  margin: number; // percentage
  profit: number;
  requiresApproval: boolean;
  priceChangePercentage?: number;
}

export interface PriceApprovalInfo {
  requiresApproval: boolean;
  reason: string;
  changePercentage: number;
  previousPrice?: number;
  newPrice: number;
}

export class CostingEngineService {
  /**
   * Calculate landed cost from all cost components
   */
  calculateLandedCost(components: {
    supplierCost: number;
    fxRate?: number;
    shippingCost?: number;
    dutiesTaxes?: number;
    handlingFees?: number;
    miscCosts?: number;
  }): number {
    const {
      supplierCost,
      fxRate = 1,
      shippingCost = 0,
      dutiesTaxes = 0,
      handlingFees = 0,
      miscCosts = 0
    } = components;

    // Convert supplier cost to local currency
    const supplierCostLocal = supplierCost * fxRate;
    
    // Sum all costs
    const landedCost = supplierCostLocal + shippingCost + dutiesTaxes + handlingFees + miscCosts;
    
    return Math.round(landedCost * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Calculate suggested price based on pricing method
   */
  calculateSuggestedPrice(landedCost: number, pricingMethod: string, pricingValue: number): number {
    let suggestedPrice: number;

    switch (pricingMethod) {
      case 'multiplier':
        suggestedPrice = landedCost * pricingValue;
        break;
      
      case 'margin':
        // Margin formula: Price = Cost / (1 - Margin%)
        const marginDecimal = pricingValue / 100;
        suggestedPrice = landedCost / (1 - marginDecimal);
        break;
      
      case 'fixed':
        suggestedPrice = pricingValue;
        break;
      
      default:
        throw new Error(`Unknown pricing method: ${pricingMethod}`);
    }

    return Math.round(suggestedPrice * 100) / 100;
  }

  /**
   * Apply rounding rules to price
   */
  applyRoundingRule(price: number, roundingRule: string): number {
    switch (roundingRule) {
      case 'none':
        return price;
      
      case 'nearest_99':
        // Round to nearest .99 (e.g., 24.99, 149.99)
        const wholePrice = Math.floor(price);
        return wholePrice + 0.99;
      
      case 'nearest_95':
        // Round to nearest .95 (e.g., 24.95, 149.95)
        const wholePriceFor95 = Math.floor(price);
        return wholePriceFor95 + 0.95;
      
      case 'nearest_50':
        // Round to nearest .50 or .00 (e.g., 24.50, 25.00)
        return Math.round(price * 2) / 2;
      
      default:
        return price;
    }
  }

  /**
   * Calculate margin percentage from cost and price
   */
  calculateMargin(landedCost: number, price: number): number {
    if (price === 0) return 0;
    const margin = ((price - landedCost) / price) * 100;
    return Math.round(margin * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Calculate profit from cost and price
   */
  calculateProfit(landedCost: number, price: number): number {
    return Math.round((price - landedCost) * 100) / 100;
  }

  /**
   * Check if price change requires approval (>10% change)
   */
  async checkPriceApprovalRequired(variantId: string, newPrice: number): Promise<PriceApprovalInfo> {
    try {
      // Get current variant price
      const variant = await storage.getVariant(variantId);
      if (!variant) {
        return {
          requiresApproval: false,
          reason: "No existing variant found",
          changePercentage: 0,
          newPrice
        };
      }

      const currentPrice = parseFloat(variant.price);
      if (currentPrice === 0) {
        return {
          requiresApproval: false,
          reason: "No previous price set",
          changePercentage: 0,
          newPrice
        };
      }

      // Calculate percentage change
      const changePercentage = Math.abs(((newPrice - currentPrice) / currentPrice) * 100);
      
      // Check if change exceeds 10% threshold
      const requiresApproval = changePercentage > 10;
      
      return {
        requiresApproval,
        reason: requiresApproval 
          ? `Price change of ${changePercentage.toFixed(1)}% exceeds 10% threshold`
          : `Price change of ${changePercentage.toFixed(1)}% is within acceptable range`,
        changePercentage,
        previousPrice: currentPrice,
        newPrice
      };
    } catch (error) {
      console.error("Error checking price approval:", error);
      return {
        requiresApproval: true,
        reason: "Error checking price change - approval required for safety",
        changePercentage: 0,
        newPrice
      };
    }
  }

  /**
   * Perform complete cost calculation
   */
  async calculateCosts(input: CostCalculationInput): Promise<CostCalculationResult> {
    try {
      // Calculate landed cost
      const landedCost = this.calculateLandedCost({
        supplierCost: input.supplierCost,
        fxRate: input.fxRate || 1,
        shippingCost: input.shippingCost || 0,
        dutiesTaxes: input.dutiesTaxes || 0,
        handlingFees: input.handlingFees || 0,
        miscCosts: input.miscCosts || 0
      });

      // Calculate suggested price
      const pricingMethod = input.pricingMethod || 'multiplier';
      const pricingValue = input.pricingValue || 1.5;
      
      const suggestedPrice = this.calculateSuggestedPrice(landedCost, pricingMethod, pricingValue);

      // Apply rounding rule
      const roundingRule = input.roundingRule || 'none';
      const actualPrice = this.applyRoundingRule(suggestedPrice, roundingRule);

      // Calculate margin and profit
      const margin = this.calculateMargin(landedCost, actualPrice);
      const profit = this.calculateProfit(landedCost, actualPrice);

      // Check if approval is required
      const approvalInfo = await this.checkPriceApprovalRequired(input.variantId, actualPrice);

      return {
        landedCost,
        suggestedPrice,
        actualPrice,
        margin,
        profit,
        requiresApproval: approvalInfo.requiresApproval,
        priceChangePercentage: approvalInfo.changePercentage
      };
    } catch (error) {
      console.error("Error calculating costs:", error);
      throw new Error("Failed to calculate costs");
    }
  }

  /**
   * Create or update cost sheet for a variant
   */
  async createOrUpdateCostSheet(input: CostCalculationInput): Promise<CostSheet> {
    try {
      // Calculate all costs
      const calculation = await this.calculateCosts(input);

      // Get existing cost sheet
      const existingCostSheet = await storage.getCostSheet(input.variantId);

      const costSheetData: Partial<InsertCostSheet> = {
        variantId: input.variantId,
        supplierCost: input.supplierCost.toString(),
        supplierCurrency: input.supplierCurrency || 'USD',
        fxRate: input.fxRate?.toString() || '1.0',
        shippingCost: (input.shippingCost || 0).toString(),
        dutiesTaxes: (input.dutiesTaxes || 0).toString(),
        handlingFees: (input.handlingFees || 0).toString(),
        miscCosts: (input.miscCosts || 0).toString(),
        landedCost: calculation.landedCost.toString(),
        pricingMethod: input.pricingMethod || 'multiplier',
        pricingValue: (input.pricingValue || 1.5).toString(),
        roundingRule: input.roundingRule || 'none',
        suggestedPrice: calculation.suggestedPrice.toString(),
        actualPrice: calculation.actualPrice.toString(),
        margin: calculation.margin.toString(),
        profit: calculation.profit.toString(),
        lastPriceChange: calculation.priceChangePercentage?.toString(),
        requiresApproval: calculation.requiresApproval,
        // Reset approval if new calculation
        approvedBy: calculation.requiresApproval ? undefined : existingCostSheet?.approvedBy,
        approvedAt: calculation.requiresApproval ? undefined : existingCostSheet?.approvedAt
      };

      let costSheet: CostSheet;

      if (existingCostSheet) {
        costSheet = await storage.updateCostSheet(existingCostSheet.id, costSheetData);
      } else {
        costSheet = await storage.createCostSheet(costSheetData as InsertCostSheet);
      }

      // Update variant price if not requiring approval
      if (!calculation.requiresApproval) {
        await storage.updateVariant(input.variantId, {
          price: calculation.actualPrice.toString()
        });
      }

      // Create audit log for cost calculation
      await storage.createAuditLog({
        action: 'cost_calculation',
        entityType: 'cost_sheet',
        entityId: costSheet.id,
        newValues: {
          landedCost: calculation.landedCost,
          suggestedPrice: calculation.suggestedPrice,
          actualPrice: calculation.actualPrice,
          margin: calculation.margin,
          requiresApproval: calculation.requiresApproval
        }
      });

      return costSheet;
    } catch (error) {
      console.error("Error creating/updating cost sheet:", error);
      throw new Error("Failed to create or update cost sheet");
    }
  }

  /**
   * Approve price change
   */
  async approvePriceChange(costSheetId: string, approvedBy: string): Promise<CostSheet> {
    try {
      const costSheet = await storage.updateCostSheet(costSheetId, {
        requiresApproval: false,
        approvedBy,
        approvedAt: new Date()
      });

      // Update variant price
      await storage.updateVariant(costSheet.variantId, {
        price: costSheet.actualPrice
      });

      // Create audit log
      await storage.createAuditLog({
        action: 'price_approval',
        entityType: 'cost_sheet',
        entityId: costSheetId,
        newValues: {
          approvedBy,
          approvedAt: new Date(),
          requiresApproval: false
        },
        userId: approvedBy
      });

      return costSheet;
    } catch (error) {
      console.error("Error approving price change:", error);
      throw new Error("Failed to approve price change");
    }
  }

  /**
   * Get cost breakdown for a variant
   */
  async getCostBreakdown(variantId: string): Promise<any> {
    try {
      const costSheet = await storage.getCostSheet(variantId);
      if (!costSheet) {
        return null;
      }

      const variant = await storage.getVariant(variantId);
      
      return {
        variantId,
        variantSku: variant?.sku,
        costs: {
          supplierCost: parseFloat(costSheet.supplierCost),
          fxRate: parseFloat(costSheet.fxRate),
          shippingCost: parseFloat(costSheet.shippingCost),
          dutiesTaxes: parseFloat(costSheet.dutiesTaxes),
          handlingFees: parseFloat(costSheet.handlingFees),
          miscCosts: parseFloat(costSheet.miscCosts),
          landedCost: parseFloat(costSheet.landedCost)
        },
        pricing: {
          method: costSheet.pricingMethod,
          value: parseFloat(costSheet.pricingValue),
          roundingRule: costSheet.roundingRule,
          suggestedPrice: parseFloat(costSheet.suggestedPrice),
          actualPrice: parseFloat(costSheet.actualPrice),
          margin: parseFloat(costSheet.margin),
          profit: parseFloat(costSheet.profit)
        },
        approval: {
          requiresApproval: costSheet.requiresApproval,
          lastPriceChange: costSheet.lastPriceChange ? parseFloat(costSheet.lastPriceChange) : null,
          approvedBy: costSheet.approvedBy,
          approvedAt: costSheet.approvedAt
        },
        updatedAt: costSheet.updatedAt
      };
    } catch (error) {
      console.error("Error getting cost breakdown:", error);
      throw new Error("Failed to get cost breakdown");
    }
  }

  /**
   * Batch calculate costs for multiple variants
   */
  async batchCalculateCosts(inputs: CostCalculationInput[]): Promise<CostCalculationResult[]> {
    const results = [];
    
    for (const input of inputs) {
      try {
        const result = await this.calculateCosts(input);
        results.push(result);
      } catch (error) {
        console.error(`Error calculating costs for variant ${input.variantId}:`, error);
        // Continue with other variants even if one fails
      }
    }
    
    return results;
  }
}

export const costingEngineService = new CostingEngineService();