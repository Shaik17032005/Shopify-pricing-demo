document.addEventListener('DOMContentLoaded', () => {
  // Config & State
  const state = {
    activeVariantId: 'standard',
    activeVariantName: 'Standard Edition',
    unitPrice: 1599.00, // Current applicable unit price
    baseVariantPrice: 1599.00, // Base price for variant without ZIP rules
    activeZip: '',
    quantity: 1,
    cartCount: 0,
    apiUrl: window.location.origin, // Dynamic host check
    shippingFee: 0.00,
    deliveryEstimate: 'Standard Delivery'
  };

  // Elements
  const mainPriceEl = document.getElementById('main-product-price');
  const selectedVariantLabel = document.getElementById('selected-variant-label');
  const variantChips = document.querySelectorAll('.variant-chip');
  
  const qtyMinusBtn = document.getElementById('qty-minus');
  const qtyPlusBtn = document.getElementById('qty-plus');
  const qtyInput = document.getElementById('quantity-input');
  
  const addToCartBtn = document.getElementById('add-to-cart-btn');
  const cartIconBtn = document.querySelector('.cart-button');
  const cartCountEl = document.querySelector('.cart-count');
  
  // Extension Elements
  const zipInput = document.getElementById('zip-pricing-input-mock-block');
  const zipBtn = document.getElementById('zip-pricing-btn-mock-block');
  const zipError = document.getElementById('zip-pricing-error-mock-block');
  const zipResults = document.getElementById('zip-pricing-results-mock-block');
  
  const displayZip = document.getElementById('zip-pricing-display-zip-mock-block');
  const displayPrice = document.getElementById('zip-pricing-display-price-mock-block');
  const displayDelivery = document.getElementById('zip-pricing-display-delivery-mock-block');
  const displayRegion = document.getElementById('zip-pricing-region-mock-block');

  // Cart Drawer Elements
  const cartDrawerOverlay = document.getElementById('cart-drawer');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const cartStageItems = document.getElementById('cart-stage-items');
  const cartStageCheckout = document.getElementById('cart-stage-checkout');
  const cartStageSuccess = document.getElementById('cart-stage-success');
  
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  
  const checkoutBtn = document.getElementById('checkout-btn');
  const backToItemsBtn = document.getElementById('back-to-items-btn');
  const shippingForm = document.getElementById('shipping-form');
  
  const checkoutZipInput = document.getElementById('checkout-zip');
  const checkoutShippingAlert = document.getElementById('checkout-shipping-alert');
  
  const checkoutItemPriceEl = document.getElementById('checkout-item-price');
  const checkoutQtyEl = document.getElementById('checkout-quantity');
  const checkoutShippingFeeEl = document.getElementById('checkout-shipping-fee');
  const checkoutGrandTotalEl = document.getElementById('checkout-grand-total');
  
  const successShippingName = document.getElementById('success-shipping-name');
  const successShippingAddress = document.getElementById('success-shipping-address');
  const successDeliveryEstimate = document.getElementById('success-delivery-estimate');
  const continueShoppingBtn = document.getElementById('continue-shopping-btn');

  // Variant Selection
  variantChips.forEach(chip => {
    chip.addEventListener('click', () => {
      variantChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      
      const variantId = chip.dataset.variantId;
      const basePrice = parseFloat(chip.dataset.basePrice);
      const variantName = chip.querySelector('.chip-title').textContent;
      
      state.activeVariantId = variantId;
      state.activeVariantName = variantName;
      state.baseVariantPrice = basePrice;
      selectedVariantLabel.textContent = variantName;
      
      // Reset main price color highlight
      mainPriceEl.style.color = '';
      
      if (state.activeZip) {
        // If we have an active ZIP code, query backend to apply rules for this variant
        checkZipPrice(state.activeZip, true);
      } else {
        // Otherwise, update with standard variant price
        state.unitPrice = basePrice;
        mainPriceEl.textContent = formatCurrency(basePrice);
      }
    });
  });

  // Quantity Controls
  qtyMinusBtn.addEventListener('click', () => {
    let val = parseInt(qtyInput.value) || 1;
    if (val > 1) {
      val--;
      qtyInput.value = val;
      state.quantity = val;
    }
  });

  qtyPlusBtn.addEventListener('click', () => {
    let val = parseInt(qtyInput.value) || 1;
    val++;
    qtyInput.value = val;
    state.quantity = val;
  });

  qtyInput.addEventListener('change', () => {
    let val = parseInt(qtyInput.value) || 1;
    if (val < 1) val = 1;
    qtyInput.value = val;
    state.quantity = val;
  });

  // Check Price click handler (Storefront Widget)
  zipBtn.addEventListener('click', () => {
    const zip = zipInput.value.trim();
    zipError.style.display = 'none';
    zipError.textContent = '';
    
    if (!/^\d{5}$/.test(zip)) {
      zipError.textContent = 'Please enter a valid 5-digit US ZIP code.';
      zipError.style.display = 'block';
      return;
    }
    
    state.activeZip = zip;
    checkZipPrice(zip, true);
  });

  // Check ZIP pricing via Backend API
  function checkZipPrice(zip, updateUI = true) {
    const btnText = zipBtn.querySelector('span');
    const spinner = zipBtn.querySelector('.zip-pricing-spinner');
    
    btnText.style.display = 'none';
    spinner.style.display = 'block';
    zipBtn.disabled = true;
    
    const queryUrl = `${state.apiUrl}/api/check-price?zip=${zip}&variantId=${state.activeVariantId}`;
    
    return fetch(queryUrl)
      .then(response => {
        if (!response.ok) {
          return response.json().then(err => { throw new Error(err.error || 'Server error') });
        }
        return response.json();
      })
      .then(data => {
        if (data.success) {
          // Update unit price and delivery details in state
          state.unitPrice = data.finalPrice;
          state.shippingFee = data.shippingFee;
          state.deliveryEstimate = data.estimatedDelivery;

          if (updateUI) {
            // Update ZIP Pricing widget details
            displayZip.textContent = data.zip;
            displayPrice.textContent = data.formattedPrice;
            displayDelivery.textContent = data.estimatedDelivery;
            displayRegion.textContent = `${data.region} (${data.isCustomZone ? 'Special Pricing Zone' : 'Standard Zone'})`;
            
            zipResults.style.display = 'flex';
            
            // Update storefront main price and highlight in red
            mainPriceEl.textContent = data.formattedPrice;
            mainPriceEl.style.transition = 'color 0.3s ease';
            mainPriceEl.style.color = '#ef4444';
          }
          return data;
        } else {
          throw new Error(data.error || 'Failed to check price.');
        }
      })
      .catch(err => {
        if (updateUI) {
          zipError.textContent = err.message || 'Error connecting to pricing engine.';
          zipError.style.display = 'block';
          zipResults.style.display = 'none';
        }
        console.error('[ZIP API Error]', err);
      })
      .finally(() => {
        btnText.style.display = 'block';
        spinner.style.display = 'none';
        zipBtn.disabled = false;
      });
  }

  // --- Cart Drawer Management ---

  // Open Drawer
  function openDrawer(stage = 'items') {
    // Render current cart items
    renderCart();
    
    // Switch to appropriate stage
    switchStage(stage);
    
    // Open overlay
    cartDrawerOverlay.classList.add('open');
    document.body.style.overflow = 'hidden'; // prevent page scroll
  }

  // Close Drawer
  function closeDrawer() {
    cartDrawerOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Switch Stages inside Drawer
  function switchStage(stageName) {
    cartStageItems.classList.remove('active');
    cartStageCheckout.classList.remove('active');
    cartStageSuccess.classList.remove('active');

    if (stageName === 'items') {
      cartStageItems.classList.add('active');
    } else if (stageName === 'checkout') {
      cartStageCheckout.classList.add('active');
      setupCheckoutSummary();
    } else if (stageName === 'success') {
      cartStageSuccess.classList.add('active');
    }
  }

  // Render Stage 1 (Cart Items)
  function renderCart() {
    cartItemsContainer.innerHTML = '';
    
    if (state.quantity <= 0) {
      cartItemsContainer.innerHTML = '<p class="empty-cart-message">Your cart is empty.</p>';
      checkoutBtn.disabled = true;
      cartSubtotalEl.textContent = formatCurrency(0);
      return;
    }

    checkoutBtn.disabled = false;
    
    // Create cart item element dynamically
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    
    const subtotal = state.unitPrice * state.quantity;
    cartSubtotalEl.textContent = formatCurrency(subtotal);

    itemEl.innerHTML = `
      <img src="product.png" alt="Aetheris Carbon Smart Bike" class="cart-item-img">
      <div class="cart-item-details">
        <div>
          <div class="cart-item-name">Aetheris Carbon Smart Bike</div>
          <div class="cart-item-variant">${state.activeVariantName}</div>
        </div>
        <div class="cart-item-meta">
          <span class="cart-item-qty">Qty: ${state.quantity}</span>
          <span class="cart-item-price">${formatCurrency(state.unitPrice)}</span>
        </div>
      </div>
    `;
    
    cartItemsContainer.appendChild(itemEl);
  }

  // Pre-populate and calculate totals for Stage 2 (Checkout)
  function setupCheckoutSummary() {
    // If a ZIP code was checked on the product page, pre-fill it in checkout
    if (state.activeZip && !checkoutZipInput.value) {
      checkoutZipInput.value = state.activeZip;
    }
    
    // Run recalculation based on active zip in input
    recalculateCheckoutTotals();
  }

  // Recalculate shipping and item prices based on ZIP input in Checkout
  function recalculateCheckoutTotals() {
    const zip = checkoutZipInput.value.trim();
    checkoutShippingAlert.style.display = 'none';
    checkoutShippingAlert.classList.remove('error-alert');
    
    if (!/^\d{5}$/.test(zip)) {
      // If ZIP is invalid/incomplete, use base product pricing and standard shipping
      const subtotal = state.baseVariantPrice * state.quantity;
      const defaultShipping = 20.00;
      
      checkoutItemPriceEl.textContent = formatCurrency(state.baseVariantPrice);
      checkoutQtyEl.textContent = state.quantity;
      checkoutShippingFeeEl.textContent = formatCurrency(defaultShipping);
      checkoutGrandTotalEl.textContent = formatCurrency(subtotal + defaultShipping);
      return;
    }

    // Call backend API to fetch location pricing for Checkout ZIP
    const queryUrl = `${state.apiUrl}/api/check-price?zip=${zip}&variantId=${state.activeVariantId}`;
    
    fetch(queryUrl)
      .then(response => {
        if (!response.ok) throw new Error('Invalid ZIP');
        return response.json();
      })
      .then(data => {
        if (data.success) {
          // Update local state details
          const itemsSubtotal = data.finalPrice * state.quantity;
          const grandTotal = itemsSubtotal + data.shippingFee;
          
          state.shippingFee = data.shippingFee;
          state.deliveryEstimate = data.estimatedDelivery;

          // Update UI
          checkoutItemPriceEl.textContent = data.formattedPrice;
          checkoutQtyEl.textContent = state.quantity;
          checkoutShippingFeeEl.textContent = data.formattedShippingFee;
          checkoutGrandTotalEl.textContent = formatCurrency(grandTotal);

          // Update main page active zip/price so they are in sync
          state.activeZip = zip;
          state.unitPrice = data.finalPrice;
          mainPriceEl.textContent = data.formattedPrice;
          mainPriceEl.style.color = '#ef4444';
          
          displayZip.textContent = data.zip;
          displayPrice.textContent = data.formattedPrice;
          displayDelivery.textContent = data.estimatedDelivery;
          displayRegion.textContent = `${data.region} (${data.isCustomZone ? 'Special Pricing Zone' : 'Standard Zone'})`;
          zipResults.style.display = 'flex';
          
          // Display shipping rate alert
          checkoutShippingAlert.innerHTML = `
            <strong>${data.region} pricing applied:</strong> Product price set to <strong>${data.formattedPrice}</strong>.<br>
            Estimated shipping: <strong>${data.formattedShippingFee}</strong> (${data.estimatedDelivery}).
          `;
          checkoutShippingAlert.style.display = 'block';
        }
      })
      .catch(err => {
        checkoutShippingAlert.textContent = 'Could not retrieve shipping rates for this ZIP code. Default shipping applied.';
        checkoutShippingAlert.classList.add('error-alert');
        checkoutShippingAlert.style.display = 'block';
      });
  }

  // Event Listeners for Cart Drawer
  addToCartBtn.addEventListener('click', () => {
    state.cartCount = state.quantity; // Set cart items count
    cartCountEl.textContent = state.cartCount;
    
    // Animate cart badge
    cartCountEl.classList.add('pulse-badge');
    setTimeout(() => cartCountEl.classList.remove('pulse-badge'), 400);

    // Open Cart Drawer directly to items list
    openDrawer('items');
  });

  cartIconBtn.addEventListener('click', () => openDrawer('items'));
  closeDrawerBtn.addEventListener('click', closeDrawer);
  
  // Close drawer if clicking outside the panel
  cartDrawerOverlay.addEventListener('click', (e) => {
    if (e.target === cartDrawerOverlay) closeDrawer();
  });

  // Stage 1 -> Stage 2 (Proceed to Shipping)
  checkoutBtn.addEventListener('click', () => switchStage('checkout'));
  
  // Stage 2 -> Stage 1 (Back to Cart)
  backToItemsBtn.addEventListener('click', () => switchStage('items'));

  // Listen to checkout ZIP field inputs to update pricing dynamically
  checkoutZipInput.addEventListener('input', () => {
    checkoutZipInput.value = checkoutZipInput.value.replace(/\D/g, ''); // strip non-numeric
    if (checkoutZipInput.value.length === 5) {
      recalculateCheckoutTotals();
    }
  });

  // Handle Checkout Order Form Submit (Stage 2 -> Stage 3)
  shippingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('checkout-name').value.trim();
    const address = document.getElementById('checkout-address').value.trim();
    const city = document.getElementById('checkout-city').value.trim();
    const stateVal = document.getElementById('checkout-state').value.trim();
    const zipVal = checkoutZipInput.value.trim();
    
    // Show loading text on button
    const placeOrderBtn = document.getElementById('place-order-btn');
    const originalBtnText = placeOrderBtn.textContent;
    placeOrderBtn.textContent = 'Processing...';
    placeOrderBtn.disabled = true;

    // Simulate short network delay
    setTimeout(() => {
      // Update success details screen
      successShippingName.textContent = name;
      successShippingAddress.textContent = `${address}, ${city}, ${stateVal} ${zipVal}`;
      successDeliveryEstimate.textContent = state.deliveryEstimate;
      
      // Update cart states
      state.cartCount = 0;
      cartCountEl.textContent = 0;
      qtyInput.value = 1;
      state.quantity = 1;
      
      // Reset button
      placeOrderBtn.textContent = originalBtnText;
      placeOrderBtn.disabled = false;
      
      // Navigate to success stage
      switchStage('success');
    }, 1200);
  });

  // Continue Shopping resets and closes drawer
  continueShoppingBtn.addEventListener('click', () => {
    // Reset forms
    shippingForm.reset();
    checkoutShippingAlert.style.display = 'none';
    closeDrawer();
  });

  // Helper: Format Currency
  function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }
});
