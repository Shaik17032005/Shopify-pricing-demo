# Shopify ZIP Code-Based Product Pricing Demo

Welcome! This repository contains a fully functional, premium implementation of a Shopify ZIP Code–based product pricing system. 

It was built as an assignment for the Shopify App Developer role to demonstrate:
1. **API Development**: A Node.js & Express pricing rules engine.
2. **Shopify Integration**: A theme app extension (Liquid/JS block) for direct Shopify merchant stores.
3. **Productive Testing**: A beautiful local storefront mockup (inspired by the premium Shopify Dawn theme) that hooks directly into the Express API for immediate visual testing.

---

## ⚡ Quick Start (Run & Test Locally)

You can launch and test the entire project locally in under 30 seconds.

### 1. Install Dependencies
Make sure you have Node.js installed. Open your terminal in the project directory and run:
```bash
npm install
```

### 2. Start the Server
Run the start command to launch the Express API backend and serve the mock storefront:
```bash
npm start
```

### 3. Open the Demo Storefront
Once the server is running, open your web browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🧪 Testing the Pricing Rules Engine

On the product detail page for the **Aetheris Carbon Smart Bike**, find the Indigo-bordered section labeled **Shopify App Extension Block**. Enter any of the test ZIP codes to see the price and delivery estimates update instantly:

| ZIP Code | Region / Zone | Base Price | Delivery Estimate |
| :--- | :--- | :--- | :--- |
| **75028** | Texas (South) | **$1,499.00** | 3-5 business days |
| **10001** | New York (East Coast) | **$1,699.00** | 1-2 business days |
| **90210** | California (West Coast) | **$1,799.00** | 2-3 business days |
| **Any other 5-digit** | Standard Shipping Zone | **$1,599.00** (Default) | 4-7 business days |

### 🛠️ Advanced: Testing with Product Variants
The pricing engine combines **ZIP Code pricing rules** with **Shopify variant adjustments**:
- Click **Pro Edition** (adds `$300.00`) and test ZIP `10001` -> The price will correctly update to **`$1,999.00`** ($1,699 base + $300 adjustment).
- Click **Mini Edition** (subtracts `$200.00`) and test ZIP `75028` -> The price will update to **`$1,299.00`** ($1,499 base - $200 adjustment).

---

## 📁 Repository Structure

```
├── backend/
│   └── server.js                 # Express API server & location pricing rules engine
├── mock-storefront/
│   ├── index.html                # Premium mockup of Shopify product detail page
│   ├── style.css                 # Custom Plus Jakarta Sans, Dawn-theme-like styles
│   ├── app.js                    # Client-side storefront logic & REST API requests
│   └── product.png               # High-quality AI-generated product image
├── shopify-extension/
│   └── blocks/
│       └── zip-pricing.liquid    # Production Shopify Theme App Extension Liquid Block
├── package.json                  # NPM configuration
└── README.md                     # Documentation (this file)
```

---

## 🚀 Shopify Merchant Integration Guide

To deploy this block to a real, live Shopify development store, follow these standard steps:

### 1. Initialize Shopify CLI Project
If you haven't already, install the Shopify CLI and log in:
```bash
npm install -g @shopify/cli
shopify login
```
Create a new Shopify app in your developer account workspace:
```bash
shopify app init
```

### 2. Add a Theme App Extension
Generate a new Theme App Extension within the app directory:
```bash
shopify app generate extension
# Select: Theme app extension
# Provide name: zip-code-pricing
```

### 3. Copy our Liquid Block
Copy our production Liquid block into the newly generated extension's folder:
- Source: `shopify-extension/blocks/zip-pricing.liquid`
- Destination: `extensions/zip-code-pricing/blocks/zip-pricing.liquid`

### 4. Run Tunnel & Deploy App
Run the local dev tunnel to test it on your store:
```bash
shopify app dev
```
To publish the app and its extension block for production:
```bash
shopify app deploy
```

### 5. Install in Theme Editor
1. In your Shopify Partner Admin, install the app on your Development Store.
2. Go to **Online Store** -> **Themes** -> **Customize** (for your active theme, e.g. Dawn).
3. Navigate to any **Product Page** template.
4. In the left panel, click **Add Block** under the Product Information section.
5. Select the **ZIP Code Price Checker** block.
6. Configure the `API URL` setting in the editor panel to point to your hosted backend (e.g., your Heroku/Render service URL).
7. Save changes. The ZIP checker will render next to your product price and automatically query your API!
