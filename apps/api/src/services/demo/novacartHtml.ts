export function renderNovaCartHtml(mode: 'original' | 'improved'): string {
  const isImproved = mode === 'improved';

  return `<!doctype html>
<html lang="${isImproved ? 'en' : ''}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isImproved ? 'NovaCart — Modern Electronics & Everyday Gear' : ''}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #F8FAFC;
      color: #0F172A;
      line-height: 1.5;
    }
    ${
      isImproved
        ? `*:focus-visible { outline: 3px solid #FF6600; outline-offset: 2px; }`
        : `*:focus { outline: none; }`
    }
    header {
      background: #FFFFFF;
      border-bottom: 1px solid #E2E8F0;
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand { font-size: 20px; font-weight: 800; color: #0F172A; letter-spacing: -0.02em; }
    .brand span { color: #C2410C; }
    .search-wrap { display: flex; align-items: center; gap: 8px; flex: 1; max-width: 380px; }
    .search-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 14px;
      color: #0F172A;
      background: #FFFFFF;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: background 150ms ease;
    }
    .btn-primary {
      background: ${isImproved ? '#101010' : '#FF7A1A'};
      color: #FFFFFF;
      padding: ${isImproved ? '10px 16px' : '6px 10px'};
      min-height: ${isImproved ? '44px' : '24px'};
      font-size: 14px;
    }
    .btn-primary:hover { background: ${isImproved ? '#262626' : '#EA580C'}; }
    .btn-icon {
      background: #F1F5F9;
      color: #0F172A;
      border: 1px solid #CBD5E1;
      width: ${isImproved ? '44px' : '26px'};
      height: ${isImproved ? '44px' : '26px'};
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .hero {
      max-width: 1120px;
      margin: 24px auto 0;
      padding: 28px 24px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      flex-wrap: wrap;
    }
    .hero-title { font-size: 28px; font-weight: 800; color: #0F172A; margin-bottom: 8px; }
    .hero-desc {
      font-size: 15px;
      color: ${isImproved ? '#334155' : '#94A3B8'};
      max-width: 560px;
    }
    .container { max-width: 1120px; margin: 24px auto; padding: 0 16px 48px; }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      flex-wrap: wrap;
      gap: 12px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }
    .card {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .card img { width: 100%; height: 170px; object-fit: cover; background: #E2E8F0; }
    .card-body { padding: 16px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
    .card-title { font-size: 16px; font-weight: 700; color: #0F172A; }
    .card-desc { font-size: 13px; color: ${isImproved ? '#475569' : '#A1A1AA'}; }
    .stock-row { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; }
    .dot-in { width: 12px; height: 12px; border-radius: 50%; background: #16A34A; display: inline-block; }
    .dot-out { width: 12px; height: 12px; border-radius: 50%; background: #DC2626; display: inline-block; }
    .price-row { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 8px; }
    .price { font-size: 18px; font-weight: 800; color: #0F172A; }
    .checkout-panel {
      margin-top: 32px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 16px;
      padding: 24px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }
    .form-group { margin-bottom: 14px; }
    .form-label { display: block; font-size: 13px; font-weight: 600; color: #1E293B; margin-bottom: 4px; }
    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 14px;
    }
    .status-banner {
      margin-top: 12px;
      padding: 12px;
      border-radius: 8px;
      background: #ECFDF5;
      border: 1px solid #15803D;
      color: #14532D;
      font-weight: 600;
      display: none;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      border: 0;
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">Nova<span>Cart</span></div>
    <div class="search-wrap">
      ${isImproved ? '<label for="novacart-search" class="sr-only">Search products</label>' : ''}
      <input
        id="novacart-search"
        type="text"
        class="search-input"
        placeholder="Search headphones, keyboards, monitors..."
      />
      <button
        type="button"
        class="btn-icon"
        ${isImproved ? 'aria-label="Search products"' : ''}
        onclick="filterProducts()"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
        </svg>
      </button>
    </div>
    <nav aria-label="${isImproved ? 'Primary navigation' : ''}">
      <a href="#catalog" style="margin-right:16px;color:#0F172A;font-weight:600;text-decoration:none;">
        ${isImproved ? 'Browse Catalog' : 'Click here'}
      </a>
      <button
        type="button"
        id="cart-btn"
        class="btn btn-primary"
        ${isImproved ? 'aria-label="Shopping cart, 0 items"' : ''}
        onclick="document.getElementById('checkout-section').scrollIntoView()"
      >
        Cart (<span id="cart-count">0</span>)
      </button>
    </nav>
  </header>

  <main>
    <section class="hero">
      <div>
        <h1 class="hero-title">Precision Tech for Everyday Creators</h1>
        <p class="hero-desc">
          Explore curated studio headphones, mechanical keyboards, and ergonomic desk gear designed for clarity and focus.
        </p>
      </div>
      <div>
        ${
          isImproved
            ? `<label for="sort-select" class="form-label">Sort products</label>
               <select id="sort-select" class="form-control" style="min-width:180px;">
                 <option value="featured">Featured</option>
                 <option value="price-low">Price: Low to High</option>
               </select>`
            : `<div class="form-control" onclick="this.dataset.open = this.dataset.open === '1' ? '0' : '1'" style="min-width:180px;cursor:pointer;">
                 Sort: Featured ▾
               </div>`
        }
      </div>
    </section>

    <div class="container" id="catalog">
      <div class="toolbar">
        ${
          isImproved
            ? '<h2 style="font-size:20px;font-weight:700;">Featured Products</h2>'
            : '<h4 style="font-size:20px;font-weight:700;">Featured Products</h4>'
        }
        <a href="#checkout-section" style="color:#C2410C;font-weight:600;font-size:14px;">
          ${isImproved ? 'Jump to checkout form' : 'Read more'}
        </a>
      </div>

      <div class="grid" id="product-grid">
        <article class="card" data-name="Studio Pro Headphones">
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='220' viewBox='0 0 400 220'%3E%3Crect width='400' height='220' fill='%23E2E8F0'/%3E%3Ccircle cx='200' cy='110' r='55' fill='%231E293B'/%3E%3Ctext x='200' y='115' text-anchor='middle' fill='%23FFFFFF' font-family='sans-serif' font-size='16'%3EHeadphones%3C/text%3E%3C/svg%3E"
            ${isImproved ? 'alt="Matte black Studio Pro over-ear wireless headphones"' : ''}
          />
          <div class="card-body">
            <h3 class="card-title">Studio Pro Headphones</h3>
            <p class="card-desc">Active noise cancellation with 40-hour battery life and spatial audio.</p>
            <div class="stock-row">
              <span class="dot-in" aria-hidden="true"></span>
              <span>${isImproved ? 'In Stock (Ready to ship)' : 'Status'}</span>
            </div>
            <div class="price-row">
              <span class="price">$199</span>
              <button
                type="button"
                class="btn btn-primary"
                ${isImproved ? 'aria-label="Add Studio Pro Headphones to cart"' : ''}
                onclick="addToCart('Studio Pro Headphones', 199)"
              >
                ${isImproved ? 'Add to Cart' : '+'}
              </button>
            </div>
          </div>
        </article>

        <article class="card" data-name="Tactile Mechanical Keyboard">
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='220' viewBox='0 0 400 220'%3E%3Crect width='400' height='220' fill='%23F1F5F9'/%3E%3Crect x='90' y='70' width='220' height='80' rx='10' fill='%23334155'/%3E%3Ctext x='200' y='116' text-anchor='middle' fill='%23FFFFFF' font-family='sans-serif' font-size='16'%3EKeyboard%3C/text%3E%3C/svg%3E"
            ${isImproved ? 'alt="Compact 75% tactile mechanical keyboard with aluminum frame"' : ''}
          />
          <div class="card-body">
            <h3 class="card-title">Tactile Mechanical Keyboard</h3>
            <p class="card-desc">Hot-swappable switches, aluminum chassis, and wireless multi-host pairing.</p>
            <div class="stock-row">
              <span class="dot-in" aria-hidden="true"></span>
              <span>${isImproved ? 'In Stock (Ready to ship)' : 'Status'}</span>
            </div>
            <div class="price-row">
              <span class="price">$149</span>
              <button
                type="button"
                class="btn btn-primary"
                onclick="addToCart('Tactile Mechanical Keyboard', 149)"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </article>

        <article class="card" data-name="4K Reference Monitor">
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='220' viewBox='0 0 400 220'%3E%3Crect width='400' height='220' fill='%23E2E8F0'/%3E%3Crect x='110' y='50' width='180' height='110' rx='6' fill='%230F172A'/%3E%3Ctext x='200' y='110' text-anchor='middle' fill='%23FFFFFF' font-family='sans-serif' font-size='16'%3E4K Monitor%3C/text%3E%3C/svg%3E"
            ${isImproved ? 'alt="27-inch 4K IPS reference monitor on adjustable stand"' : ''}
          />
          <div class="card-body">
            <h3 class="card-title">4K Reference Monitor</h3>
            <p class="card-desc">Factory-calibrated 27-inch IPS display with USB-C 90W power delivery.</p>
            <div class="stock-row">
              <span class="dot-out" aria-hidden="true"></span>
              <span>${isImproved ? 'Out of Stock (Notify me)' : 'Status'}</span>
            </div>
            <div class="price-row">
              <span class="price">$429</span>
              <button
                type="button"
                class="btn btn-primary"
                disabled
                style="opacity:0.55;cursor:not-allowed;"
              >
                Unavailable
              </button>
            </div>
          </div>
        </article>
      </div>

      <section id="checkout-section" class="checkout-panel">
        <div>
          <h2 style="font-size:20px;font-weight:700;margin-bottom:8px;">Express Demo Checkout</h2>
          <p class="card-desc" style="margin-bottom:16px;">
            Demo-only checkout flow for keyboard journey testing. No real payment is processed.
          </p>
          <div style="padding:14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;">
            <div style="font-weight:600;margin-bottom:4px;">Selected Items: <span id="summary-items">None</span></div>
            <div style="font-weight:700;font-size:16px;">Total: $<span id="summary-total">0</span></div>
          </div>
        </div>

        <form onsubmit="submitDemoOrder(event)">
          <div class="form-group">
            ${isImproved ? '<label for="checkout-name" class="form-label">Full name</label>' : ''}
            <input id="checkout-name" type="text" class="form-control" placeholder="Full name" required />
          </div>
          <div class="form-group">
            ${isImproved ? '<label for="checkout-email" class="form-label">Email address</label>' : ''}
            <input id="checkout-email" type="email" class="form-control" placeholder="Email address" required />
          </div>
          <div class="form-group">
            ${isImproved ? '<label for="checkout-city" class="form-label">Shipping city</label>' : ''}
            <input id="checkout-city" type="text" class="form-control" placeholder="Shipping city" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">
            Complete Demo Order
          </button>
          <div id="order-confirmation" class="status-banner" role="status" aria-live="polite">
            Demo order confirmed! Thank you for testing NovaCart.
          </div>
        </form>
      </section>
    </div>
  </main>

  <script>
    const cart = [];
    function addToCart(name, price) {
      cart.push({ name, price });
      document.getElementById('cart-count').textContent = String(cart.length);
      document.getElementById('summary-items').textContent = cart.map(i => i.name).join(', ');
      const total = cart.reduce((sum, i) => sum + i.price, 0);
      document.getElementById('summary-total').textContent = String(total);
      const cartBtn = document.getElementById('cart-btn');
      if (cartBtn && cartBtn.hasAttribute('aria-label')) {
        cartBtn.setAttribute('aria-label', 'Shopping cart, ' + cart.length + ' items');
      }
    }
    function filterProducts() {
      const q = (document.getElementById('novacart-search').value || '').toLowerCase();
      document.querySelectorAll('#product-grid .card').forEach(card => {
        const name = (card.getAttribute('data-name') || '').toLowerCase();
        card.style.display = name.includes(q) ? 'flex' : 'none';
      });
    }
    function submitDemoOrder(e) {
      e.preventDefault();
      document.getElementById('order-confirmation').style.display = 'block';
    }
  </script>
</body>
</html>`;
}
