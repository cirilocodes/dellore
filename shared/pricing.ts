import { z } from "zod";

// Schema for pricing calculation inputs
export const pricingInputSchema = z.object({
  supplierCost: z.number().min(0),
  fxRate: z.number().min(0),
  intlShipping: z.number().min(0).default(0),
  localShipping: z.number().min(0).default(0),
  duties: z.number().min(0).default(0),
  feesPercentage: z.number().min(0).max(100).default(0),
  miscCosts: z.number().min(0).default(0),
  pricingRule: z.enum(["multiplier", "margin", "fixed"]).default("multiplier"),
  pricingArgument: z.number().min(0).default(1.5),
  markdownPercentage: z.number().min(0).max(100).default(0),
  psychologicalRounding: z.enum(["none", "99", "95"]).default("none"),
});

export type PricingInput = z.infer<typeof pricingInputSchema>;

export interface PricingResult {
  landedCost: number;
  basePrice: number;
  finalPrice: number;
  marginPercentage: number;
  profit: number;
  breakdown: {
    supplierCostConverted: number;
    shippingTotal: number;
    dutiesAndFees: number;
    miscCosts: number;
    markup: number;
    markdown: number;
  };
}

/**
 * Core pricing calculation engine
 * Formula: landed = (supplierCost * fx) + intl + local + duties + (supplierCost * fx * fees%) + misc
 * Price: rule=multiplier ? landed * arg : rule=margin ? landed/(1-arg/100) : arg
 * Apply markdownPct then psychological rounding
 */
export function calculatePricing(input: PricingInput): PricingResult {
  // Validate input
  const validated = pricingInputSchema.parse(input);
  
  // Step 1: Calculate landed cost
  const supplierCostConverted = validated.supplierCost * validated.fxRate;
  const shippingTotal = validated.intlShipping + validated.localShipping;
  const feesAmount = supplierCostConverted * (validated.feesPercentage / 100);
  const dutiesAndFees = validated.duties + feesAmount;
  
  const landedCost = supplierCostConverted + shippingTotal + dutiesAndFees + validated.miscCosts;
  
  // Step 2: Calculate base price according to pricing rule
  let basePrice: number;
  switch (validated.pricingRule) {
    case "multiplier":
      basePrice = landedCost * validated.pricingArgument;
      break;
    case "margin":
      basePrice = landedCost / (1 - validated.pricingArgument / 100);
      break;
    case "fixed":
      basePrice = validated.pricingArgument;
      break;
    default:
      basePrice = landedCost * 1.5; // fallback
  }
  
  // Step 3: Apply markdown
  const markdownAmount = basePrice * (validated.markdownPercentage / 100);
  const priceAfterMarkdown = basePrice - markdownAmount;
  
  // Step 4: Apply psychological rounding
  const finalPrice = applyPsychologicalRounding(priceAfterMarkdown, validated.psychologicalRounding);
  
  // Step 5: Calculate margin and profit
  const profit = finalPrice - landedCost;
  const marginPercentage = landedCost > 0 ? (profit / finalPrice) * 100 : 0;
  
  return {
    landedCost: roundToTwo(landedCost),
    basePrice: roundToTwo(basePrice),
    finalPrice: roundToTwo(finalPrice),
    marginPercentage: roundToTwo(marginPercentage),
    profit: roundToTwo(profit),
    breakdown: {
      supplierCostConverted: roundToTwo(supplierCostConverted),
      shippingTotal: roundToTwo(shippingTotal),
      dutiesAndFees: roundToTwo(dutiesAndFees),
      miscCosts: roundToTwo(validated.miscCosts),
      markup: roundToTwo(basePrice - landedCost),
      markdown: roundToTwo(markdownAmount),
    },
  };
}

/**
 * Apply psychological pricing rounding
 */
function applyPsychologicalRounding(price: number, rounding: "none" | "99" | "95"): number {
  if (rounding === "none") return price;
  
  const wholePrice = Math.floor(price);
  
  switch (rounding) {
    case "99":
      return wholePrice + 0.99;
    case "95":
      return wholePrice + 0.95;
    default:
      return price;
  }
}

/**
 * Round to 2 decimal places
 */
function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Calculate recommended pricing based on market analysis
 */
export function getRecommendedPricing(landedCost: number): {
  conservative: PricingInput;
  balanced: PricingInput;
  premium: PricingInput;
} {
  const baseInput: Partial<PricingInput> = {
    supplierCost: landedCost,
    fxRate: 1,
    pricingRule: "multiplier",
    psychologicalRounding: "99",
  };
  
  return {
    conservative: {
      ...baseInput,
      pricingArgument: 1.8,
      psychologicalRounding: "none",
    } as PricingInput,
    balanced: {
      ...baseInput,
      pricingArgument: 2.2,
      psychologicalRounding: "99",
    } as PricingInput,
    premium: {
      ...baseInput,
      pricingArgument: 3.0,
      psychologicalRounding: "95",
    } as PricingInput,
  };
}

/**
 * Validate if price change requires approval based on delta threshold
 */
export function requiresPriceApproval(
  oldPrice: number,
  newPrice: number,
  thresholdPercentage: number = 10
): boolean {
  if (oldPrice === 0) return false; // New products don't need approval
  
  const changePercentage = Math.abs((newPrice - oldPrice) / oldPrice) * 100;
  return changePercentage > thresholdPercentage;
}

/**
 * Calculate bulk pricing discounts
 */
export function calculateBulkPricing(
  basePrice: number,
  quantity: number,
  tiers: { minQty: number; discountPercentage: number }[] = [
    { minQty: 10, discountPercentage: 5 },
    { minQty: 50, discountPercentage: 10 },
    { minQty: 100, discountPercentage: 15 },
  ]
): { unitPrice: number; totalDiscount: number; tier?: { minQty: number; discountPercentage: number } } {
  const applicableTier = tiers
    .filter(tier => quantity >= tier.minQty)
    .sort((a, b) => b.discountPercentage - a.discountPercentage)[0];
  
  if (!applicableTier) {
    return { unitPrice: basePrice, totalDiscount: 0 };
  }
  
  const discountAmount = basePrice * (applicableTier.discountPercentage / 100);
  const unitPrice = basePrice - discountAmount;
  
  return {
    unitPrice: roundToTwo(unitPrice),
    totalDiscount: roundToTwo(discountAmount * quantity),
    tier: applicableTier,
  };
}

/**
 * Format price for display in GHS currency
 */
export function formatPrice(price: number, currency: string = "GHS"): string {
  return `${currency} ${price.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Format percentage for display
 */
export function formatPercentage(percentage: number): string {
  return `${percentage.toFixed(1)}%`;
}