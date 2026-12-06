(function () {
  const {
    loadDB,
    saveDB,
    resetDB,
    uid,
    escHtml,
    formatMoney,
    formatDateTime,
    localDateKey,
    generateEan13,
    renderBarcodeSvg,
    downloadCsv
  } = window.RetailStore;

  let db = loadDB();
  let currentView = 'dashboard';
  let cart = [];
  let posCategory = 'All';
  let posSearchQuery = '';
  let paymentMethod = 'Cash';
  let productSort = { key: 'name', dir: 1 };
  let scannerStream = null;
  let scannerTimer = null;
  let activeReceiptSaleId = null;

  const VIEW_META = {
    dashboard: { title: 'Dashboard', subtitle: 'Live store overview & performance' },
    pos: { title: 'Cashier / POS', subtitle: 'Scan barcodes, build cart & print receipts' },
    products: { title: 'Products & Stock', subtitle: 'Inventory, barcodes, pricing & margins' },
    customers: { title: 'Customers', subtitle: 'Customer directory & purchase totals' },
    sales: { title: 'Sales & Receipts', subtitle: 'Transaction data table, reprints & refunds' },
    reports: { title: 'Daily Report & P&L', subtitle: 'Profit, loss, expenses & Z-report' },
    settings: { title: 'Shop Settings', subtitle: 'Receipt profile, tax & backups' }
  };

  const $ = (id) => document.getElementById(id);
  const money = (v) => formatMoney(v, db.settings.currency || '$');

  function showToast(message, type = '') {
    const container = $('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function persist() {
    saveDB(db);
    updateLowStockBadge();
  }

  function updateLowStockBadge() {
    const lowCount = db.products.filter((p) => p.stock <= p.minStock).length;
    const badge = $('lowStockNavBadge');
    if (lowCount > 0) {
      badge.textContent = lowCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function syncBrandHeader() {
    const name = db.settings.shopName || 'Nova Mart Retail';
    $('sidebarShopName').textContent = name;
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'NP';
    $('brandLogo').textContent = initials;
  }

  function switchView(view) {
    if (!VIEW_META[view]) return;
    currentView = view;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    $(`view-${view}`).classList.add('active');

    document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    $('pageTitle').textContent = VIEW_META[view].title;
    $('pageSubtitle').textContent = VIEW_META[view].subtitle;

    $('sidebar').classList.remove('open');
    $('sidebarBackdrop').classList.remove('open');

    renderCurrentView();
    if (view === 'pos') {
      setTimeout(() => $('posBarcodeInput')?.focus(), 80);
    }
  }

  function renderCurrentView() {
    syncBrandHeader();
    updateLowStockBadge();
    if (currentView === 'dashboard') renderDashboard();
    if (currentView === 'pos') renderPOS();
    if (currentView === 'products') renderProductsTable();
    if (currentView === 'customers') renderCustomersTable();
    if (currentView === 'sales') renderSalesTable();
    if (currentView === 'reports') renderReports();
    if (currentView === 'settings') renderSettings();
  }

  /* ---------------- GLOBAL SEARCH ---------------- */
  function handleGlobalSearch() {
    const q = $('globalSearchInput').value.trim().toLowerCase();
    const box = $('globalSearchResults');
    if (!q) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }

    const matchedProducts = db.products
      .filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedCustomers = db.customers
      .filter((c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedSales = db.sales
      .filter((s) =>
        s.receiptNo.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q)
      )
      .slice(0, 4);

    let html = '';
    if (matchedProducts.length) {
      html += `<div class="search-group-title">Products (${matchedProducts.length})</div>`;
      html += matchedProducts
        .map(
          (p) => `
          <button type="button" class="search-item" data-search-type="product" data-id="${escHtml(p.id)}">
            <div>
              <strong>${escHtml(p.name)}</strong>
              <div class="muted" style="font-size:11px;">${escHtml(p.barcode)} • Stock: ${p.stock}</div>
            </div>
            <strong class="num">${money(p.price)}</strong>
          </button>`
        )
        .join('');
    }
    if (matchedCustomers.length) {
      html += `<div class="search-group-title">Customers (${matchedCustomers.length})</div>`;
      html += matchedCustomers
        .map(
          (c) => `
          <button type="button" class="search-item" data-search-type="customer" data-id="${escHtml(c.id)}">
            <div>
              <strong>${escHtml(c.name)}</strong>
              <div class="muted" style="font-size:11px;">${escHtml(c.phone)}</div>
            </div>
            <span class="badge badge-neutral">${c.orders} orders</span>
          </button>`
        )
        .join('');
    }
    if (matchedSales.length) {
      html += `<div class="search-group-title">Receipts (${matchedSales.length})</div>`;
      html += matchedSales
        .map(
          (s) => `
          <button type="button" class="search-item" data-search-type="sale" data-id="${escHtml(s.id)}">
            <div>
              <strong>${escHtml(s.receiptNo)}</strong>
              <div class="muted" style="font-size:11px;">${escHtml(s.customerName)} • ${formatDateTime(s.date)}</div>
            </div>
            <strong class="num">${money(s.total)}</strong>
          </button>`
        )
        .join('');
    }

    if (!html) {
      html = `<div class="empty-state" style="padding:18px;">No matches for "${escHtml(q)}"</div>`;
    }

    box.innerHTML = html;
    box.classList.remove('hidden');
  }

  /* ---------------- DASHBOARD ---------------- */
  function computeMetricsForDate(dateKey) {
    const daySales = db.sales.filter((s) => localDateKey(s.date) === dateKey && s.status === 'Completed');
    const dayExpenses = db.expenses.filter((e) => e.date === dateKey);
    const revenue = daySales.reduce((acc, s) => acc + s.total, 0);
    const grossProfit = daySales.reduce((acc, s) => acc + s.profit, 0);
    const expenses = dayExpenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = grossProfit - expenses;
    return { count: daySales.length, revenue, grossProfit, expenses, netProfit };
  }

  function renderDashboard() {
    const todayKey = localDateKey();
    const today = computeMetricsForDate(todayKey);
    const lowStock = db.products.filter((p) => p.stock <= p.minStock);
    const inventoryValue = db.products.reduce((acc, p) => acc + p.cost * p.stock, 0);
    const netProfitPositive = today.netProfit >= 0;

    $('dashboardKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Today's Revenue</span>
          <span class="kpi-icon" style="background:var(--primary-soft);color:var(--primary);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </span>
        </div>
        <div class="kpi-value num">${money(today.revenue)}</div>
        <div class="kpi-sub">${today.count} completed sale${today.count === 1 ? '' : 's'} today</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Today's Net ${netProfitPositive ? 'Profit' : 'Loss'}</span>
          <span class="kpi-icon" style="background:${netProfitPositive ? 'var(--success-soft)' : 'var(--danger-soft)'};color:${netProfitPositive ? 'var(--success)' : 'var(--danger)'};">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
          </span>
        </div>
        <div class="kpi-value num ${netProfitPositive ? 'text-success' : 'text-danger'}">${money(today.netProfit)}</div>
        <div class="kpi-sub">Gross profit ${money(today.grossProfit)} − Expenses ${money(today.expenses)}</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Inventory Stock Value</span>
          <span class="kpi-icon" style="background:var(--info-soft);color:var(--info);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8l-9-5-9 5v8l9 5 9-5z"/></svg>
          </span>
        </div>
        <div class="kpi-value num">${money(inventoryValue)}</div>
        <div class="kpi-sub">${db.products.length} active products in catalog</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Low / Out of Stock</span>
          <span class="kpi-icon" style="background:var(--warning-soft);color:var(--warning);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </span>
        </div>
        <div class="kpi-value num ${lowStock.length ? 'text-warning' : ''}">${lowStock.length}</div>
        <div class="kpi-sub">${lowStock.filter((p) => p.stock === 0).length} out of stock right now</div>
      </div>
    `;

    render7DayChart();
    renderLowStockWidget(lowStock);
    renderDashboardRecentSales();
  }

  function render7DayChart() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = localDateKey(d);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      days.push({ key, label, ...computeMetricsForDate(key) });
    }

    const maxVal = Math.max(
      10,
      ...days.map((d) => Math.max(d.revenue, Math.abs(d.netProfit)))
    );

    const w = 560;
    const h = 210;
    const padL = 42;
    const padB = 30;
    const chartH = h - padB - 20;
    const groupW = (w - padL - 16) / days.length;

    let svg = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:440px;height:auto;" xmlns="http://www.w3.org/2000/svg">`;
    [0, 0.5, 1].forEach((t) => {
      const y = 20 + chartH * (1 - t);
      const val = Math.round(maxVal * t);
      svg += `<line x1="${padL}" y1="${y}" x2="${w - 10}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3"/>`;
      svg += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748b">${escHtml(db.settings.currency)}${val}</text>`;
    });

    days.forEach((d, idx) => {
      const xBase = padL + idx * groupW + groupW * 0.2;
      const barW = Math.min(20, groupW * 0.28);

      const revH = (d.revenue / maxVal) * chartH;
      const revY = 20 + chartH - revH;

      const profMag = Math.abs(d.netProfit);
      const profH = (profMag / maxVal) * chartH;
      const profY = 20 + chartH - profH;
      const profColor = d.netProfit >= 0 ? '#059669' : '#dc2626';

      svg += `<rect x="${xBase}" y="${revY}" width="${barW}" height="${Math.max(2, revH)}" rx="4" fill="#4f46e5"><title>${d.label} Revenue: ${money(d.revenue)}</title></rect>`;
      svg += `<rect x="${xBase + barW + 4}" y="${profY}" width="${barW}" height="${Math.max(2, profH)}" rx="4" fill="${profColor}"><title>${d.label} Net ${d.netProfit >= 0 ? 'Profit' : 'Loss'}: ${money(d.netProfit)}</title></rect>`;
      svg += `<text x="${xBase + barW + 2}" y="${h - 8}" text-anchor="middle" font-size="11" fill="#475569">${escHtml(d.label)}</text>`;
    });

    svg += '</svg>';
    $('dashboardChart').innerHTML = svg;
  }

  function renderLowStockWidget(lowStock) {
    const el = $('lowStockList');
    if (!lowStock.length) {
      el.innerHTML = `<div class="empty-state" style="padding:20px;">All products are well stocked.</div>`;
      return;
    }
    el.innerHTML = lowStock
      .slice(0, 6)
      .map((p) => {
        const isOut = p.stock <= 0;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);">
            <div>
              <div style="font-weight:600;">${escHtml(p.name)}</div>
              <div class="muted" style="font-size:11px;">Min: ${p.minStock} ${escHtml(p.unit)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge ${isOut ? 'badge-danger' : 'badge-warning'}">${p.stock} left</span>
              <button type="button" class="btn btn-sm btn-secondary" data-restock="${escHtml(p.id)}">+ Stock</button>
            </div>
          </div>`;
      })
      .join('');
  }

  function renderDashboardRecentSales() {
    const tbody = $('dashboardRecentSales');
    const recent = [...db.sales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
    if (!recent.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">No sales recorded yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = recent
      .map((s) => {
        const itemCount = s.items.reduce((a, i) => a + i.qty, 0);
        const profitClass = s.profit >= 0 ? 'text-success' : 'text-danger';
        return `
          <tr>
            <td><strong>${escHtml(s.receiptNo)}</strong></td>
            <td class="muted">${formatDateTime(s.date)}</td>
            <td>${escHtml(s.customerName)}</td>
            <td>${itemCount}</td>
            <td><span class="badge badge-neutral">${escHtml(s.paymentMethod)}</span></td>
            <td class="num"><strong>${money(s.total)}</strong></td>
            <td class="num ${profitClass}">${money(s.profit)}</td>
            <td class="table-actions">
              <button type="button" class="btn btn-sm btn-secondary" data-view-receipt="${escHtml(s.id)}">Receipt</button>
            </td>
          </tr>`;
      })
      .join('');
  }

  /* ---------------- CASHIER / POS ---------------- */
  function renderPOS() {
    renderPosCategories();
    renderPosProducts();
    renderPosCustomersSelect();
    renderCart();
  }

  function renderPosCategories() {
    const cats = ['All', ...new Set(db.products.map((p) => p.category).filter(Boolean))];
    $('posCategoryPills').innerHTML = cats
      .map(
        (cat) => `
        <button type="button" class="pill-btn ${posCategory === cat ? 'active' : ''}" data-pos-cat="${escHtml(cat)}">
          ${escHtml(cat)}
        </button>`
      )
      .join('');
  }

  function renderPosProducts() {
    const q = posSearchQuery.trim().toLowerCase();
    const list = db.products.filter((p) => {
      const catOk = posCategory === 'All' || p.category === posCategory;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return catOk && searchOk;
    });

    const grid = $('posProductsGrid');
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state card" style="grid-column:1/-1;">No matching products found.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const out = p.stock <= 0;
        const low = p.stock > 0 && p.stock <= p.minStock;
        const badgeClass = out ? 'badge-danger' : low ? 'badge-warning' : 'badge-success';
        const badgeText = out ? 'Out' : `${p.stock} ${p.unit}`;
        return `
          <button type="button" class="pos-product-card" data-add-cart="${escHtml(p.id)}" ${out ? 'disabled' : ''}>
            <span class="pos-prod-cat">${escHtml(p.category)}</span>
            <span class="pos-prod-name">${escHtml(p.name)}</span>
            <span class="pos-prod-sku">${escHtml(p.barcode)}</span>
            <div class="pos-prod-foot">
              <span class="pos-prod-price num">${money(p.price)}</span>
              <span class="badge ${badgeClass}">${escHtml(badgeText)}</span>
            </div>
          </button>`;
      })
      .join('');
  }

  function renderPosCustomersSelect() {
    const sel = $('posCustomerSelect');
    const prev = sel.value;
    sel.innerHTML =
      `<option value="">Walk-in Customer</option>` +
      db.customers
        .map((c) => `<option value="${escHtml(c.id)}">${escHtml(c.name)} (${escHtml(c.phone)})</option>`)
        .join('');
    if (prev) sel.value = prev;
  }

  function addProductToCart(productId) {
    const prod = db.products.find((p) => p.id === productId);
    if (!prod) return;
    if (prod.stock <= 0) {
      showToast(`${prod.name} is out of stock.`, 'error');
      return;
    }
    const existing = cart.find((c) => c.productId === productId);
    if (existing) {
      if (existing.qty >= prod.stock) {
        showToast(`Only ${prod.stock} ${prod.unit} available in stock.`, 'warning');
        return;
      }
      existing.qty += 1;
    } else {
      cart.push({
        productId: prod.id,
        name: prod.name,
        price: prod.price,
        cost: prod.cost,
        qty: 1
      });
    }
    renderCart();
  }

  function handleBarcodeScanValue(rawCode) {
    const code = String(rawCode || '').trim();
    if (!code) return false;
    const exact = db.products.find(
      (p) => p.barcode.toLowerCase() === code.toLowerCase() || p.sku.toLowerCase() === code.toLowerCase()
    );
    if (exact) {
      addProductToCart(exact.id);
      showToast(`Scanned: ${exact.name}`, 'success');
      $('posBarcodeInput').value = '';
      posSearchQuery = '';
      renderPosProducts();
      return true;
    }
    showToast(`Barcode "${code}" not found in products.`, 'error');
    return false;
  }

  function getCartTotals() {
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const discountRaw = Math.max(0, Number($('cartDiscountInput').value) || 0);
    const discount = Math.min(subtotal, discountRaw);
    const taxable = Math.max(0, subtotal - discount);
    const taxRate = Math.max(0, Number(db.settings.taxRate) || 0);
    const tax = taxable * (taxRate / 100);
    const total = taxable + tax;
    const cogs = cart.reduce((acc, item) => acc + item.cost * item.qty, 0);
    const profit = taxable - cogs;
    return { subtotal, discount, taxRate, tax, total, cogs, profit };
  }

  function renderCart() {
    const container = $('cartItemsContainer');
    const count = cart.reduce((a, i) => a + i.qty, 0);
    $('cartItemCountLabel').textContent = `${count} item${count === 1 ? '' : 's'}`;

    if (!cart.length) {
      container.innerHTML = `<div class="empty-state" style="padding:28px 10px;">Scan a barcode or tap a product to start a sale.</div>`;
    } else {
      container.innerHTML = cart
        .map(
          (item) => `
          <div class="cart-item">
            <div>
              <div class="cart-item-title">${escHtml(item.name)}</div>
              <div class="cart-item-meta num">${money(item.price)} each</div>
            </div>
            <div class="qty-stepper">
              <button type="button" data-cart-dec="${escHtml(item.productId)}">−</button>
              <span class="num">${item.qty}</span>
              <button type="button" data-cart-inc="${escHtml(item.productId)}">+</button>
            </div>
            <div style="text-align:right;">
              <div class="num" style="font-weight:700;">${money(item.price * item.qty)}</div>
              <button type="button" class="btn btn-ghost btn-sm text-danger" style="padding:0 4px;min-height:22px;" data-cart-rem="${escHtml(item.productId)}">Remove</button>
            </div>
          </div>`
        )
        .join('');
    }

    const totals = getCartTotals();
    $('cartSubtotal').textContent = money(totals.subtotal);
    $('cartTaxLabel').textContent = `Tax (${totals.taxRate}%)`;
    $('cartTaxAmount').textContent = money(totals.tax);
    $('cartGrandTotal').textContent = money(totals.total);

    const isCash = paymentMethod === 'Cash';
    $('cashTenderedWrap').classList.toggle('hidden', !isCash);
    $('cashChangeRow').classList.toggle('hidden', !isCash);

    if (isCash) {
      const tendered = Number($('cashTenderedInput').value) || 0;
      const change = tendered > 0 ? tendered - totals.total : 0;
      $('cashChangeAmount').textContent = money(Math.max(0, change));
      $('cashChangeAmount').className = `num ${change < 0 ? 'text-danger' : 'text-success'}`;
    }
  }

  function completeSale() {
    if (!cart.length) {
      showToast('Cart is empty. Add products first.', 'warning');
      return;
    }

    // Verify stock one more time
    for (const item of cart) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (!prod || prod.stock < item.qty) {
        showToast(`Insufficient stock for ${item.name}.`, 'error');
        return;
      }
    }

    const totals = getCartTotals();
    let tendered = totals.total;
    let change = 0;

    if (paymentMethod === 'Cash') {
      const rawTendered = Number($('cashTenderedInput').value);
      if (rawTendered > 0) {
        if (rawTendered + 0.001 < totals.total) {
          showToast('Cash tendered is less than Total Due.', 'error');
          return;
        }
        tendered = rawTendered;
        change = Math.max(0, rawTendered - totals.total);
      }
    }

    // Deduct stock
    cart.forEach((item) => {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) prod.stock -= item.qty;
    });

    const custId = $('posCustomerSelect').value;
    const cust = db.customers.find((c) => c.id === custId);
    const nowIso = new Date().toISOString();
    if (cust) {
      cust.orders += 1;
      cust.totalSpent = Number((cust.totalSpent + totals.total).toFixed(2));
      cust.lastVisit = nowIso;
    }

    const receiptNo = `INV-${db.nextInvoiceNum++}`;
    const sale = {
      id: uid('sale'),
      receiptNo,
      date: nowIso,
      customerId: cust ? cust.id : '',
      customerName: cust ? cust.name : 'Walk-in Customer',
      paymentMethod,
      items: cart.map((i) => ({ ...i })),
      subtotal: Number(totals.subtotal.toFixed(2)),
      discount: Number(totals.discount.toFixed(2)),
      taxRate: totals.taxRate,
      tax: Number(totals.tax.toFixed(2)),
      total: Number(totals.total.toFixed(2)),
      cogs: Number(totals.cogs.toFixed(2)),
      profit: Number(totals.profit.toFixed(2)),
      tendered: Number(tendered.toFixed(2)),
      change: Number(change.toFixed(2)),
      status: 'Completed'
    };

    db.sales.unshift(sale);
    cart = [];
    $('cartDiscountInput').value = 0;
    $('cashTenderedInput').value = '';
    persist();
    renderPOS();
    showToast(`Sale ${receiptNo} completed!`, 'success');
    openReceiptModal(sale.id);
  }

  /* ---------------- CAMERA BARCODE SCANNER ---------------- */
  async function openCameraScanner() {
    openModal('scannerModal');
    const quickBarcodes = db.products.slice(0, 4);
    $('quickTestBarcodes').innerHTML =
      `<span class="muted" style="font-size:11px;width:100%;">Quick test scan:</span>` +
      quickBarcodes
        .map(
          (p) =>
            `<button type="button" class="btn btn-sm btn-secondary" data-test-barcode="${escHtml(p.barcode)}">${escHtml(p.name.split(' ')[0])} (${escHtml(p.barcode.slice(-4))})</button>`
        )
        .join('');

    const status = $('scannerStatus');
    const video = $('scannerVideo');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      status.textContent = 'Camera unavailable in this context. Use manual barcode or test scan buttons below.';
      return;
    }

    try {
      scannerStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      video.srcObject = scannerStream;
      await video.play();

      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code']
        });
        status.textContent = 'Live scanner active — align barcode inside green box.';
        scannerTimer = setInterval(async () => {
          if (video.readyState < 2) return;
          try {
            const codes = await detector.detect(video);
            if (codes.length && codes[0].rawValue) {
              const found = handleBarcodeScanValue(codes[0].rawValue);
              if (found) closeModal('scannerModal');
            }
          } catch {
            // ignore transient frame error
          }
        }, 350);
      } else {
        status.textContent = 'Camera active, but browser lacks BarcodeDetector API. Type barcode below or use USB scanner.';
      }
    } catch {
      status.textContent = 'Camera permission denied or no camera found. Enter barcode manually below.';
    }
  }

  function stopCameraScanner() {
    if (scannerTimer) {
      clearInterval(scannerTimer);
      scannerTimer = null;
    }
    if (scannerStream) {
      scannerStream.getTracks().forEach((t) => t.stop());
      scannerStream = null;
    }
    const video = $('scannerVideo');
    if (video) video.srcObject = null;
  }

  /* ---------------- RECEIPT MODAL ---------------- */
  function openReceiptModal(saleId) {
    const sale = db.sales.find((s) => s.id === saleId);
    if (!sale) return;
    activeReceiptSaleId = saleId;
    const s = db.settings;

    const itemsRows = sale.items
      .map(
        (i) => `
        <tr>
          <td>${escHtml(i.name)}<br><span style="color:#6b7280;">${i.qty} x ${money(i.price)}</span></td>
          <td style="vertical-align:top;">${money(i.qty * i.price)}</td>
        </tr>`
      )
      .join('');

    $('receiptPaper').innerHTML = `
      <div class="receipt-center">
        <div style="font-size:16px;font-weight:800;">${escHtml(s.shopName)}</div>
        <div>${escHtml(s.address)}</div>
        <div>Tel: ${escHtml(s.phone)}</div>
      </div>
      <hr class="receipt-divider" />
      <div class="receipt-line"><span>Receipt:</span><strong>${escHtml(sale.receiptNo)}</strong></div>
      <div class="receipt-line"><span>Date:</span><span>${new Date(sale.date).toLocaleString()}</span></div>
      <div class="receipt-line"><span>Cashier:</span><span>${escHtml(s.cashierName || 'Staff')}</span></div>
      <div class="receipt-line"><span>Customer:</span><span>${escHtml(sale.customerName)}</span></div>
      <div class="receipt-line"><span>Status:</span><span>${escHtml(sale.status)}</span></div>
      <hr class="receipt-divider" />
      <table class="receipt-items-table">
        <thead>
          <tr><th>Item</th><th>Amount</th></tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>
      <hr class="receipt-divider" />
      <div class="receipt-line"><span>Subtotal</span><span>${money(sale.subtotal)}</span></div>
      ${sale.discount > 0 ? `<div class="receipt-line"><span>Discount</span><span>-${money(sale.discount)}</span></div>` : ''}
      <div class="receipt-line"><span>Tax (${sale.taxRate}%)</span><span>${money(sale.tax)}</span></div>
      <div class="receipt-line" style="font-size:14px;font-weight:800;margin-top:4px;"><span>TOTAL</span><span>${money(sale.total)}</span></div>
      <hr class="receipt-divider" />
      <div class="receipt-line"><span>Payment Method</span><span>${escHtml(sale.paymentMethod)}</span></div>
      <div class="receipt-line"><span>Paid / Tendered</span><span>${money(sale.tendered)}</span></div>
      ${sale.paymentMethod === 'Cash' ? `<div class="receipt-line"><span>Change</span><span>${money(sale.change)}</span></div>` : ''}
      <hr class="receipt-divider" />
      <div class="receipt-center" style="margin-top:8px;">
        <div>${escHtml(s.receiptFooter)}</div>
        <div style="margin-top:8px;font-size:10px;">*** ${escHtml(sale.receiptNo)} ***</div>
      </div>
    `;
    openModal('receiptModal');
  }

  function printActiveReceipt() {
    const modal = $('receiptModal');
    modal.classList.add('printing-active');
    document.body.classList.remove('print-report-mode');
    window.print();
    setTimeout(() => modal.classList.remove('printing-active'), 300);
  }

  /* ---------------- PRODUCTS & STOCK ---------------- */
  function renderProductsTable() {
    const cats = ['All Categories', ...new Set(db.products.map((p) => p.category).filter(Boolean))];
    const catSelect = $('productCategoryFilter');
    const prevCat = catSelect.value || 'All Categories';
    catSelect.innerHTML = cats.map((c) => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('');
    if (cats.includes(prevCat)) catSelect.value = prevCat;

    const q = $('productSearchInput').value.trim().toLowerCase();
    const catFilter = catSelect.value;
    const stockFilter = $('productStockFilter').value;

    let rows = db.products.filter((p) => {
      const textOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      const catOk = catFilter === 'All Categories' || p.category === catFilter;
      let stockOk = true;
      if (stockFilter === 'in') stockOk = p.stock > p.minStock;
      if (stockFilter === 'low') stockOk = p.stock > 0 && p.stock <= p.minStock;
      if (stockFilter === 'out') stockOk = p.stock <= 0;
      return textOk && catOk && stockOk;
    });

    rows.sort((a, b) => {
      const k = productSort.key;
      const av = a[k];
      const bv = b[k];
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * productSort.dir;
      }
      return String(av).localeCompare(String(bv)) * productSort.dir;
    });

    const tbody = $('productsTableBody');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="empty-state">No products match your filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((p) => {
        const profitPerUnit = p.price - p.cost;
        const marginPct = p.price > 0 ? (profitPerUnit / p.price) * 100 : 0;
        const statusBadge =
          p.stock <= 0
            ? `<span class="badge badge-danger">Out of Stock</span>`
            : p.stock <= p.minStock
              ? `<span class="badge badge-warning">Low Stock</span>`
              : `<span class="badge badge-success">In Stock</span>`;

        return `
          <tr>
            <td><strong>${escHtml(p.name)}</strong></td>
            <td>
              <div style="font-family:monospace;font-size:12px;">${escHtml(p.barcode)}</div>
              <div class="muted" style="font-size:11px;">SKU: ${escHtml(p.sku)}</div>
            </td>
            <td><span class="badge badge-neutral">${escHtml(p.category)}</span></td>
            <td class="num">${money(p.cost)}</td>
            <td class="num"><strong>${money(p.price)}</strong></td>
            <td class="num ${profitPerUnit >= 0 ? 'text-success' : 'text-danger'}">${money(profitPerUnit)} (${marginPct.toFixed(0)}%)</td>
            <td class="num"><strong>${p.stock}</strong> ${escHtml(p.unit)}</td>
            <td>${statusBadge}</td>
            <td class="table-actions">
              <button type="button" class="btn btn-sm btn-secondary" data-restock="${escHtml(p.id)}">± Stock</button>
              <button type="button" class="btn btn-sm btn-secondary" data-edit-prod="${escHtml(p.id)}">Edit</button>
              <button type="button" class="btn btn-sm btn-ghost text-danger" data-del-prod="${escHtml(p.id)}">Delete</button>
            </td>
          </tr>`;
      })
      .join('');
  }

  function openProductModal(productId = null) {
    const cats = [...new Set(db.products.map((p) => p.category).filter(Boolean))];
    $('categorySuggestions').innerHTML = cats.map((c) => `<option value="${escHtml(c)}">`).join('');

    if (productId) {
      const p = db.products.find((x) => x.id === productId);
      if (!p) return;
      $('productModalTitle').textContent = 'Edit Product';
      $('prodId').value = p.id;
      $('prodName').value = p.name;
      $('prodBarcode').value = p.barcode;
      $('prodSku').value = p.sku;
      $('prodCategory').value = p.category;
      $('prodUnit').value = p.unit || 'pcs';
      $('prodCost').value = p.cost;
      $('prodPrice').value = p.price;
      $('prodStock').value = p.stock;
      $('prodMinStock').value = p.minStock;
    } else {
      $('productModalTitle').textContent = 'Add Product';
      $('productForm').reset();
      $('prodId').value = '';
      $('prodBarcode').value = generateEan13();
      $('prodSku').value = `SKU-${Math.floor(100 + Math.random() * 900)}`;
      $('prodUnit').value = 'pcs';
      $('prodMinStock').value = 5;
    }
    updateProductBarcodePreview();
    openModal('productModal');
  }

  function updateProductBarcodePreview() {
    const code = $('prodBarcode').value.trim();
    $('prodBarcodePreview').innerHTML = code ? renderBarcodeSvg(code) : '';
  }

  function saveProductForm(e) {
    e.preventDefault();
    const id = $('prodId').value;
    const item = {
      id: id || uid('prod'),
      name: $('prodName').value.trim(),
      barcode: $('prodBarcode').value.trim(),
      sku: $('prodSku').value.trim(),
      category: $('prodCategory').value.trim(),
      unit: $('prodUnit').value.trim() || 'pcs',
      cost: Number($('prodCost').value) || 0,
      price: Number($('prodPrice').value) || 0,
      stock: Math.max(0, parseInt($('prodStock').value, 10) || 0),
      minStock: Math.max(0, parseInt($('prodMinStock').value, 10) || 0)
    };

    if (id) {
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx >= 0) db.products[idx] = item;
      showToast('Product updated.', 'success');
    } else {
      db.products.unshift(item);
      showToast('Product added.', 'success');
    }
    persist();
    closeModal('productModal');
    renderCurrentView();
  }

  function openRestockModal(productId) {
    const p = db.products.find((x) => x.id === productId);
    if (!p) return;
    $('restockProdId').value = p.id;
    $('restockProdName').textContent = p.name;
    $('restockCurrentQty').textContent = `${p.stock} ${p.unit}`;
    $('restockDelta').value = 10;
    openModal('restockModal');
  }

  function saveRestockForm(e) {
    e.preventDefault();
    const id = $('restockProdId').value;
    const delta = parseInt($('restockDelta').value, 10) || 0;
    const p = db.products.find((x) => x.id === id);
    if (!p) return;
    p.stock = Math.max(0, p.stock + delta);
    persist();
    closeModal('restockModal');
    showToast(`Stock updated for ${p.name} (${p.stock} ${p.unit}).`, 'success');
    renderCurrentView();
  }

  /* ---------------- CUSTOMERS ---------------- */
  function renderCustomersTable() {
    const q = $('customerSearchInput').value.trim().toLowerCase();
    const rows = db.customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
    );

    const tbody = $('customersTableBody');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No customers found.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map(
        (c) => `
        <tr>
          <td>
            <strong>${escHtml(c.name)}</strong>
            ${c.notes ? `<div class="muted" style="font-size:11px;">${escHtml(c.notes)}</div>` : ''}
          </td>
          <td>${escHtml(c.phone)}</td>
          <td>${escHtml(c.email || '—')}</td>
          <td class="num">${c.orders}</td>
          <td class="num"><strong>${money(c.totalSpent)}</strong></td>
          <td class="muted">${formatDateTime(c.lastVisit)}</td>
          <td class="table-actions">
            <button type="button" class="btn btn-sm btn-secondary" data-edit-cust="${escHtml(c.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-ghost text-danger" data-del-cust="${escHtml(c.id)}">Delete</button>
          </td>
        </tr>`
      )
      .join('');
  }

  function openCustomerModal(customerId = null) {
    if (customerId) {
      const c = db.customers.find((x) => x.id === customerId);
      if (!c) return;
      $('customerModalTitle').textContent = 'Edit Customer';
      $('custId').value = c.id;
      $('custName').value = c.name;
      $('custPhone').value = c.phone;
      $('custEmail').value = c.email || '';
      $('custNotes').value = c.notes || '';
    } else {
      $('customerModalTitle').textContent = 'Add Customer';
      $('customerForm').reset();
      $('custId').value = '';
    }
    openModal('customerModal');
  }

  function saveCustomerForm(e) {
    e.preventDefault();
    const id = $('custId').value;
    const existing = id ? db.customers.find((c) => c.id === id) : null;
    const customer = {
      id: id || uid('cust'),
      name: $('custName').value.trim(),
      phone: $('custPhone').value.trim(),
      email: $('custEmail').value.trim(),
      notes: $('custNotes').value.trim(),
      orders: existing ? existing.orders : 0,
      totalSpent: existing ? existing.totalSpent : 0,
      lastVisit: existing ? existing.lastVisit : null
    };

    if (existing) {
      const idx = db.customers.findIndex((c) => c.id === id);
      db.customers[idx] = customer;
      showToast('Customer updated.', 'success');
    } else {
      db.customers.unshift(customer);
      showToast('Customer added.', 'success');
    }

    persist();
    closeModal('customerModal');
    renderCurrentView();
    if (currentView === 'pos') {
      $('posCustomerSelect').value = customer.id;
    }
  }

  /* ---------------- SALES & RECEIPTS TABLE ---------------- */
  function getFilteredSales() {
    const q = $('salesSearchInput').value.trim().toLowerCase();
    const dateVal = $('salesDateFilter').value;
    const methodVal = $('salesMethodFilter').value;

    return db.sales.filter((s) => {
      const qOk =
        !q ||
        s.receiptNo.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.items.some((i) => i.name.toLowerCase().includes(q));
      const dateOk = !dateVal || localDateKey(s.date) === dateVal;
      const methodOk = methodVal === 'all' || s.paymentMethod === methodVal;
      return qOk && dateOk && methodOk;
    });
  }

  function renderSalesTable() {
    const rows = getFilteredSales();
    const tbody = $('salesTableBody');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="empty-state">No sales match your search filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((s) => {
        const qtySum = s.items.reduce((a, i) => a + i.qty, 0);
        const refunded = s.status === 'Refunded';
        const profitClass = refunded ? 'muted' : s.profit >= 0 ? 'text-success' : 'text-danger';
        return `
          <tr>
            <td><strong>${escHtml(s.receiptNo)}</strong></td>
            <td class="muted">${formatDateTime(s.date)}</td>
            <td>${escHtml(s.customerName)}</td>
            <td>${qtySum} (${escHtml(s.items.map((i) => i.name).slice(0, 2).join(', '))}${s.items.length > 2 ? '…' : ''})</td>
            <td><span class="badge badge-neutral">${escHtml(s.paymentMethod)}</span></td>
            <td class="num"><strong>${money(s.total)}</strong></td>
            <td class="num ${profitClass}">${refunded ? money(0) : money(s.profit)}</td>
            <td><span class="badge ${refunded ? 'badge-danger' : 'badge-success'}">${escHtml(s.status)}</span></td>
            <td class="table-actions">
              <button type="button" class="btn btn-sm btn-secondary" data-view-receipt="${escHtml(s.id)}">Receipt</button>
              ${!refunded ? `<button type="button" class="btn btn-sm btn-ghost text-danger" data-refund-sale="${escHtml(s.id)}">Refund</button>` : ''}
            </td>
          </tr>`;
      })
      .join('');
  }

  function refundSale(saleId) {
    const sale = db.sales.find((s) => s.id === saleId);
    if (!sale || sale.status === 'Refunded') return;
    if (!confirm(`Refund ${sale.receiptNo} (${money(sale.total)}) and restore item stock?`)) return;

    sale.status = 'Refunded';
    sale.items.forEach((item) => {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) prod.stock += item.qty;
    });

    if (sale.customerId) {
      const cust = db.customers.find((c) => c.id === sale.customerId);
      if (cust) {
        cust.totalSpent = Math.max(0, Number((cust.totalSpent - sale.total).toFixed(2)));
      }
    }

    persist();
    showToast(`Sale ${sale.receiptNo} refunded and stock restored.`, 'warning');
    renderCurrentView();
  }

  /* ---------------- DAILY REPORT & PROFIT / LOSS ---------------- */
  function getReportScope() {
    const period = $('reportPeriodSelect').value;
    const selectedDate = $('reportDateInput').value || localDateKey();
    const refDate = new Date(selectedDate + 'T12:00:00');

    const matchDate = (dateKey) => {
      if (period === 'all') return true;
      if (period === 'day') return dateKey === selectedDate;
      if (period === 'week') {
        const d = new Date(dateKey + 'T12:00:00');
        const diffDays = (refDate - d) / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays < 7;
      }
      if (period === 'month') {
        return dateKey.slice(0, 7) === selectedDate.slice(0, 7);
      }
      return true;
    };

    const labelMap = {
      day: `Day: ${selectedDate}`,
      week: `7 Days ending ${selectedDate}`,
      month: `Month: ${selectedDate.slice(0, 7)}`,
      all: 'All Time'
    };

    return {
      label: labelMap[period],
      sales: db.sales.filter((s) => matchDate(localDateKey(s.date))),
      expenses: db.expenses.filter((e) => matchDate(e.date))
    };
  }

  function renderReports() {
    if (!$('reportDateInput').value) {
      $('reportDateInput').value = localDateKey();
    }

    const { label, sales, expenses } = getReportScope();
    $('pnlPeriodBadge').textContent = label;

    const completed = sales.filter((s) => s.status === 'Completed');
    const refunded = sales.filter((s) => s.status === 'Refunded');

    const grossSales = completed.reduce((a, s) => a + s.subtotal, 0);
    const discounts = completed.reduce((a, s) => a + s.discount, 0);
    const taxCollected = completed.reduce((a, s) => a + s.tax, 0);
    const netSalesExTax = grossSales - discounts;
    const totalCollected = completed.reduce((a, s) => a + s.total, 0);
    const refundTotal = refunded.reduce((a, s) => a + s.total, 0);
    const cogs = completed.reduce((a, s) => a + s.cogs, 0);
    const grossProfit = netSalesExTax - cogs;
    const totalExpenses = expenses.reduce((a, e) => a + e.amount, 0);
    const netProfitLoss = grossProfit - totalExpenses;
    const marginPct = netSalesExTax > 0 ? (netProfitLoss / netSalesExTax) * 100 : 0;
    const isProfit = netProfitLoss >= 0;

    $('reportKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Net Revenue (incl. Tax)</div>
        <div class="kpi-value num">${money(totalCollected)}</div>
        <div class="kpi-sub">${completed.length} orders • ${refunded.length} refunds (${money(refundTotal)})</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Cost of Goods Sold (COGS)</div>
        <div class="kpi-value num">${money(cogs)}</div>
        <div class="kpi-sub">Product buy cost for sold items</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Operating Expenses</div>
        <div class="kpi-value num text-warning">${money(totalExpenses)}</div>
        <div class="kpi-sub">${expenses.length} expense entries</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Net ${isProfit ? 'Profit' : 'Loss'}</div>
        <div class="kpi-value num ${isProfit ? 'text-success' : 'text-danger'}">${money(netProfitLoss)}</div>
        <div class="kpi-sub">Net Margin: ${marginPct.toFixed(1)}%</div>
      </div>
    `;

    $('pnlStatementBody').innerHTML = `
      <div class="pnl-row"><span>Gross Sales (before discount &amp; tax)</span><span class="num">${money(grossSales)}</span></div>
      <div class="pnl-row"><span>Discounts Given</span><span class="num text-danger">−${money(discounts)}</span></div>
      <div class="pnl-row"><span>Net Sales (excl. tax)</span><span class="num"><strong>${money(netSalesExTax)}</strong></span></div>
      <div class="pnl-row"><span>Sales Tax Collected</span><span class="num">${money(taxCollected)}</span></div>
      <div class="pnl-row"><span>Cost of Goods Sold (COGS)</span><span class="num text-danger">−${money(cogs)}</span></div>
      <div class="pnl-row"><span>Gross Profit</span><span class="num"><strong>${money(grossProfit)}</strong></span></div>
      <div class="pnl-row"><span>Shop Operating Expenses</span><span class="num text-danger">−${money(totalExpenses)}</span></div>
      <div class="pnl-row highlight">
        <span>Net ${isProfit ? 'Profit' : 'Loss'}</span>
        <span class="num ${isProfit ? 'text-success' : 'text-danger'}">${money(netProfitLoss)}</span>
      </div>
    `;

    const byMethod = { Cash: 0, Card: 0, Mobile: 0 };
    completed.forEach((s) => {
      byMethod[s.paymentMethod] = (byMethod[s.paymentMethod] || 0) + s.total;
    });

    $('paymentBreakdownBody').innerHTML = `
      <div class="pnl-row"><span>Cash Payments</span><span class="num"><strong>${money(byMethod.Cash)}</strong></span></div>
      <div class="pnl-row"><span>Card Payments</span><span class="num"><strong>${money(byMethod.Card)}</strong></span></div>
      <div class="pnl-row"><span>Mobile Pay</span><span class="num"><strong>${money(byMethod.Mobile)}</strong></span></div>
      <div class="pnl-row"><span>Refunded / Voided Volume</span><span class="num text-danger">${money(refundTotal)}</span></div>
      <div class="pnl-row highlight"><span>Total Cash &amp; Digital Inflow</span><span class="num">${money(totalCollected)}</span></div>
    `;

    // Top Products
    const prodAgg = {};
    completed.forEach((s) => {
      s.items.forEach((item) => {
        if (!prodAgg[item.name]) prodAgg[item.name] = { qty: 0, rev: 0, profit: 0 };
        prodAgg[item.name].qty += item.qty;
        prodAgg[item.name].rev += item.qty * item.price;
        prodAgg[item.name].profit += item.qty * (item.price - item.cost);
      });
    });
    const topRows = Object.entries(prodAgg).sort((a, b) => b[1].rev - a[1].rev).slice(0, 6);
    $('topProductsBody').innerHTML = topRows.length
      ? topRows
          .map(
            ([name, d]) => `
            <tr>
              <td><strong>${escHtml(name)}</strong></td>
              <td class="num">${d.qty}</td>
              <td class="num">${money(d.rev)}</td>
              <td class="num text-success">${money(d.profit)}</td>
            </tr>`
          )
          .join('')
      : `<tr><td colspan="4" class="empty-state">No product sales in this period.</td></tr>`;

    // Expenses Table
    $('expensesTableBody').innerHTML = expenses.length
      ? expenses
          .map(
            (ex) => `
            <tr>
              <td class="muted">${escHtml(ex.date)}</td>
              <td><span class="badge badge-neutral">${escHtml(ex.category)}</span></td>
              <td>${escHtml(ex.description)}</td>
              <td class="num text-danger"><strong>${money(ex.amount)}</strong></td>
              <td class="table-actions no-print">
                <button type="button" class="btn btn-sm btn-ghost text-danger" data-del-exp="${escHtml(ex.id)}">Delete</button>
              </td>
            </tr>`
          )
          .join('')
      : `<tr><td colspan="5" class="empty-state">No expenses logged in this period.</td></tr>`;
  }

  function saveExpenseForm(e) {
    e.preventDefault();
    const exp = {
      id: uid('exp'),
      date: $('expDate').value || localDateKey(),
      category: $('expCategory').value,
      description: $('expDesc').value.trim(),
      amount: Number($('expAmount').value) || 0
    };
    db.expenses.unshift(exp);
    persist();
    closeModal('expenseModal');
    showToast('Expense recorded.', 'success');
    renderReports();
  }

  /* ---------------- SETTINGS & BACKUPS ---------------- */
  function renderSettings() {
    const s = db.settings;
    $('settingShopName').value = s.shopName || '';
    $('settingShopAddress').value = s.address || '';
    $('settingShopPhone').value = s.phone || '';
    $('settingCurrency').value = s.currency || '$';
    $('settingTaxRate').value = s.taxRate ?? 8;
    $('settingCashierName').value = s.cashierName || '';
    $('settingReceiptFooter').value = s.receiptFooter || '';
  }

  function saveSettingsForm(e) {
    e.preventDefault();
    db.settings = {
      shopName: $('settingShopName').value.trim() || 'Nova Mart Retail',
      address: $('settingShopAddress').value.trim(),
      phone: $('settingShopPhone').value.trim(),
      currency: $('settingCurrency').value.trim() || '$',
      taxRate: Math.max(0, Number($('settingTaxRate').value) || 0),
      cashierName: $('settingCashierName').value.trim() || 'Cashier',
      receiptFooter: $('settingReceiptFooter').value.trim()
    };
    persist();
    syncBrandHeader();
    showToast('Shop settings saved.', 'success');
  }

  /* ---------------- MODAL HELPERS ---------------- */
  function openModal(id) {
    $(id).classList.remove('hidden');
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
    if (id === 'scannerModal') stopCameraScanner();
  }

  /* ---------------- EVENT WIRING ---------------- */
  function bindEvents() {
    // Navigation
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.jump));
    });

    // Mobile drawer
    $('menuToggle').addEventListener('click', () => {
      $('sidebar').classList.toggle('open');
      $('sidebarBackdrop').classList.toggle('open');
    });
    $('sidebarBackdrop').addEventListener('click', () => {
      $('sidebar').classList.remove('open');
      $('sidebarBackdrop').classList.remove('open');
    });

    // Global Search
    $('globalSearchInput').addEventListener('input', handleGlobalSearch);
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.global-search')) {
        $('globalSearchResults').classList.add('hidden');
      }
    });
    $('globalSearchResults').addEventListener('click', (e) => {
      const item = e.target.closest('[data-search-type]');
      if (!item) return;
      $('globalSearchResults').classList.add('hidden');
      $('globalSearchInput').value = '';
      const { searchType, id } = item.dataset;
      if (searchType === 'product') {
        switchView('pos');
        addProductToCart(id);
      } else if (searchType === 'customer') {
        switchView('customers');
        openCustomerModal(id);
      } else if (searchType === 'sale') {
        openReceiptModal(id);
      }
    });

    // POS Barcode & Search
    const posInput = $('posBarcodeInput');
    posInput.addEventListener('input', () => {
      posSearchQuery = posInput.value;
      renderPosProducts();
    });
    posInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = posInput.value.trim();
        if (!val) return;
        const exact = db.products.find(
          (p) => p.barcode.toLowerCase() === val.toLowerCase() || p.sku.toLowerCase() === val.toLowerCase()
        );
        if (exact) {
          handleBarcodeScanValue(val);
        } else {
          // If only 1 product matches search text, add it on Enter
          const matches = db.products.filter((p) => p.name.toLowerCase().includes(val.toLowerCase()));
          if (matches.length === 1) {
            addProductToCart(matches[0].id);
            posInput.value = '';
            posSearchQuery = '';
            renderPosProducts();
          } else {
            showToast(`No exact barcode match for "${val}".`, 'warning');
          }
        }
      }
    });

    $('posCategoryPills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pos-cat]');
      if (!btn) return;
      posCategory = btn.dataset.posCat;
      renderPosCategories();
      renderPosProducts();
    });

    $('posProductsGrid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-add-cart]');
      if (!card) return;
      addProductToCart(card.dataset.addCart);
    });

    $('cartItemsContainer').addEventListener('click', (e) => {
      const dec = e.target.closest('[data-cart-dec]');
      const inc = e.target.closest('[data-cart-inc]');
      const rem = e.target.closest('[data-cart-rem]');
      if (dec) {
        const item = cart.find((c) => c.productId === dec.dataset.cartDec);
        if (item) {
          item.qty -= 1;
          if (item.qty <= 0) cart = cart.filter((c) => c.productId !== item.productId);
          renderCart();
        }
      } else if (inc) {
        addProductToCart(inc.dataset.cartInc);
      } else if (rem) {
        cart = cart.filter((c) => c.productId !== rem.dataset.cartRem);
        renderCart();
      }
    });

    $('clearCartBtn').addEventListener('click', () => {
      cart = [];
      $('cartDiscountInput').value = 0;
      $('cashTenderedInput').value = '';
      renderCart();
    });

    $('cartDiscountInput').addEventListener('input', renderCart);
    $('cashTenderedInput').addEventListener('input', renderCart);

    $('posPayMethods').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-method]');
      if (!btn) return;
      paymentMethod = btn.dataset.method;
      document.querySelectorAll('.pay-method-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderCart();
    });

    $('quickAddCustomerBtn').addEventListener('click', () => openCustomerModal());
    $('completeSaleBtn').addEventListener('click', completeSale);

    // Camera Scanner
    $('openCameraScannerBtn').addEventListener('click', openCameraScanner);
    $('manualScanSubmitBtn').addEventListener('click', () => {
      if (handleBarcodeScanValue($('manualScanInput').value)) {
        $('manualScanInput').value = '';
        closeModal('scannerModal');
      }
    });
    $('manualScanInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('manualScanSubmitBtn').click();
      }
    });
    $('quickTestBarcodes').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-test-barcode]');
      if (!btn) return;
      if (handleBarcodeScanValue(btn.dataset.testBarcode)) {
        closeModal('scannerModal');
      }
    });

    // Products View
    $('addProductBtn').addEventListener('click', () => openProductModal());
    $('genBarcodeBtn').addEventListener('click', () => {
      $('prodBarcode').value = generateEan13();
      updateProductBarcodePreview();
    });
    $('prodBarcode').addEventListener('input', updateProductBarcodePreview);
    $('productForm').addEventListener('submit', saveProductForm);
    $('restockForm').addEventListener('submit', saveRestockForm);
    $('productSearchInput').addEventListener('input', renderProductsTable);
    $('productCategoryFilter').addEventListener('change', renderProductsTable);
    $('productStockFilter').addEventListener('change', renderProductsTable);

    document.querySelectorAll('#view-products th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        if (productSort.key === key) {
          productSort.dir *= -1;
        } else {
          productSort.key = key;
          productSort.dir = 1;
        }
        renderProductsTable();
      });
    });

    $('exportProductsCsvBtn').addEventListener('click', () => {
      downloadCsv(
        `products_${localDateKey()}.csv`,
        ['Name', 'Barcode', 'SKU', 'Category', 'Cost', 'Price', 'Stock', 'MinStock', 'Unit'],
        db.products.map((p) => [p.name, p.barcode, p.sku, p.category, p.cost, p.price, p.stock, p.minStock, p.unit])
      );
      showToast('Products CSV exported.', 'success');
    });

    // Customers View
    $('addCustomerBtn').addEventListener('click', () => openCustomerModal());
    $('customerForm').addEventListener('submit', saveCustomerForm);
    $('customerSearchInput').addEventListener('input', renderCustomersTable);

    // Sales View
    $('salesSearchInput').addEventListener('input', renderSalesTable);
    $('salesDateFilter').addEventListener('change', renderSalesTable);
    $('salesMethodFilter').addEventListener('change', renderSalesTable);
    $('clearSalesFiltersBtn').addEventListener('click', () => {
      $('salesSearchInput').value = '';
      $('salesDateFilter').value = '';
      $('salesMethodFilter').value = 'all';
      renderSalesTable();
    });
    $('exportSalesCsvBtn').addEventListener('click', () => {
      const rows = getFilteredSales();
      downloadCsv(
        `sales_${localDateKey()}.csv`,
        ['ReceiptNo', 'Date', 'Customer', 'Method', 'Subtotal', 'Discount', 'Tax', 'Total', 'COGS', 'Profit', 'Status'],
        rows.map((s) => [
          s.receiptNo,
          s.date,
          s.customerName,
          s.paymentMethod,
          s.subtotal,
          s.discount,
          s.tax,
          s.total,
          s.cogs,
          s.profit,
          s.status
        ])
      );
      showToast('Sales CSV exported.', 'success');
    });

    // Reports View
    $('reportPeriodSelect').addEventListener('change', renderReports);
    $('reportDateInput').addEventListener('change', renderReports);
    $('addExpenseBtn').addEventListener('click', () => {
      $('expenseForm').reset();
      $('expDate').value = $('reportDateInput').value || localDateKey();
      openModal('expenseModal');
    });
    $('expenseForm').addEventListener('submit', saveExpenseForm);
    $('printReportBtn').addEventListener('click', () => {
      document.body.classList.add('print-report-mode');
      window.print();
      setTimeout(() => document.body.classList.remove('print-report-mode'), 300);
    });

    // Settings & Backup
    $('settingsForm').addEventListener('submit', saveSettingsForm);
    $('exportBackupBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `novapos_backup_${localDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('JSON backup downloaded.', 'success');
    });
    $('importBackupInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.products || !parsed.sales || !parsed.settings) {
            throw new Error('Invalid backup structure');
          }
          db = parsed;
          persist();
          renderCurrentView();
          showToast('Backup restored successfully.', 'success');
        } catch {
          showToast('Invalid JSON backup file.', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
    $('resetDemoBtn').addEventListener('click', () => {
      if (!confirm('Reset all data back to the initial sample retail dataset?')) return;
      db = resetDB();
      cart = [];
      renderCurrentView();
      showToast('Sample retail data restored.', 'success');
    });

    // Print Receipt
    $('printReceiptBtn').addEventListener('click', printActiveReceipt);

    // Delegated Table & Widget Actions
    document.addEventListener('click', (e) => {
      const restockBtn = e.target.closest('[data-restock]');
      if (restockBtn) return openRestockModal(restockBtn.dataset.restock);

      const editProdBtn = e.target.closest('[data-edit-prod]');
      if (editProdBtn) return openProductModal(editProdBtn.dataset.editProd);

      const delProdBtn = e.target.closest('[data-del-prod]');
      if (delProdBtn) {
        const p = db.products.find((x) => x.id === delProdBtn.dataset.delProd);
        if (p && confirm(`Delete product "${p.name}"?`)) {
          db.products = db.products.filter((x) => x.id !== p.id);
          persist();
          showToast('Product deleted.', 'warning');
          renderCurrentView();
        }
        return;
      }

      const editCustBtn = e.target.closest('[data-edit-cust]');
      if (editCustBtn) return openCustomerModal(editCustBtn.dataset.editCust);

      const delCustBtn = e.target.closest('[data-del-cust]');
      if (delCustBtn) {
        const c = db.customers.find((x) => x.id === delCustBtn.dataset.delCust);
        if (c && confirm(`Delete customer "${c.name}"?`)) {
          db.customers = db.customers.filter((x) => x.id !== c.id);
          persist();
          showToast('Customer deleted.', 'warning');
          renderCurrentView();
        }
        return;
      }

      const viewRecBtn = e.target.closest('[data-view-receipt]');
      if (viewRecBtn) return openReceiptModal(viewRecBtn.dataset.viewReceipt);

      const refundBtn = e.target.closest('[data-refund-sale]');
      if (refundBtn) return refundSale(refundBtn.dataset.refundSale);

      const delExpBtn = e.target.closest('[data-del-exp]');
      if (delExpBtn) {
        db.expenses = db.expenses.filter((x) => x.id !== delExpBtn.dataset.delExp);
        persist();
        showToast('Expense removed.', 'warning');
        renderReports();
        return;
      }

      const closeBtn = e.target.closest('.close-modal');
      if (closeBtn) return closeModal(closeBtn.dataset.close);
    });

    // Close modals when clicking backdrop
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });
  }

  function startClock() {
    const update = () => {
      $('clockDisplay').textContent = new Date().toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
      });
    };
    update();
    setInterval(update, 30000);
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    startClock();
    renderCurrentView();
  });
})();
