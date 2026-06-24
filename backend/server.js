const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS so the Shopify Storefront (and local mock) can access the API
app.use(cors());

// Serve static mock storefront files
app.use(express.static(path.join(__dirname, '../mock-storefront')));

// Pricing Rules Engine Config
const ZIP_PRICING_RULES = {
  '75028': { basePrice: 1499.00, deliveryDays: '3-5 business days', region: 'Texas (South)', shippingFee: 15.00 },
  '10001': { basePrice: 1699.00, deliveryDays: '1-2 business days', region: 'New York (East Coast)', shippingFee: 30.00 },
  '90210': { basePrice: 1799.00, deliveryDays: '2-3 business days', region: 'California (West Coast)', shippingFee: 40.00 }
};

// Fallback pricing for other ZIP codes
const DEFAULT_PRICING = {
  basePrice: 1599.00,
  deliveryDays: '4-7 business days',
  region: 'Standard Shipping Zone',
  shippingFee: 20.00
};

// Variant modifiers (example: Pro edition costs more, Mini costs less)
const VARIANT_MODIFIERS = {
  'standard': { adjustment: 0, name: 'Standard Edition' },
  'pro': { adjustment: 300.00, name: 'Pro Edition' },
  'mini': { adjustment: -200.00, name: 'Mini Edition' }
};

/**
 * GET /api/check-price
 * Query params:
 *   - zip: 5-digit zip code (required)
 *   - variantId: string (optional, defaults to 'standard')
 */
app.get('/api/check-price', (req, res) => {
  const { zip, variantId } = req.query;

  if (!zip) {
    return res.status(400).json({
      success: false,
      error: 'ZIP code is required.'
    });
  }

  // Clean the ZIP code (remove spaces/dashes, take first 5 digits)
  const cleanZip = zip.trim().replace(/[-\s]/g, '').substring(0, 5);

  // Validate ZIP format (5-digit number)
  const isValidZip = /^\d{5}$/.test(cleanZip);
  if (!isValidZip) {
    return res.status(400).json({
      success: false,
      error: 'Invalid ZIP code format. Please enter a 5-digit US ZIP code.'
    });
  }

  // Determine base price based on ZIP code
  let priceRule = ZIP_PRICING_RULES[cleanZip];
  let isCustomZip = true;

  if (!priceRule) {
    priceRule = DEFAULT_PRICING;
    isCustomZip = false;
  }

  // Determine variant adjustment
  const activeVariantId = variantId ? variantId.toLowerCase() : 'standard';
  const variantRule = VARIANT_MODIFIERS[activeVariantId] || VARIANT_MODIFIERS['standard'];

  // Calculate final price
  const finalPrice = priceRule.basePrice + variantRule.adjustment;

  // Format currency helper
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  // Log request for debugging
  console.log(`[Pricing Query] ZIP: ${cleanZip} | Variant: ${activeVariantId} | Rule Found: ${isCustomZip} | Base: $${priceRule.basePrice} | Adjust: $${variantRule.adjustment} | Final: $${finalPrice} | Shipping: $${priceRule.shippingFee}`);

  // Return the calculated price and delivery estimate
  return res.json({
    success: true,
    zip: cleanZip,
    variantId: activeVariantId,
    variantName: variantRule.name,
    region: priceRule.region,
    basePrice: priceRule.basePrice,
    adjustment: variantRule.adjustment,
    finalPrice: finalPrice,
    formattedPrice: formatCurrency(finalPrice),
    shippingFee: priceRule.shippingFee,
    formattedShippingFee: formatCurrency(priceRule.shippingFee),
    estimatedDelivery: priceRule.deliveryDays,
    isCustomZone: isCustomZip
  });
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  Shopify ZIP Pricing Demo Backend is running!`);
  console.log(`  Local Storefront: http://localhost:${PORT}`);
  console.log(`  API Endpoint:     http://localhost:${PORT}/api/check-price`);
  console.log(`==================================================`);
});
