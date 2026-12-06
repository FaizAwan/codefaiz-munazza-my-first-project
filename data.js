(function () {
  const STORAGE_KEY = 'novapos_retail_db_v1';

  function isoDaysAgo(daysAgo, hour = 11, minute = 15) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  function localDateKey(dateInput) {
    const d = dateInput ? new Date(dateInput) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createSeedData() {
    const products = [
      { id: 'p1', name: 'Arabica Coffee Beans 500g', barcode: '8901001000012', sku: 'BEV-101', category: 'Beverages', cost: 8.50, price: 14.99, stock: 28, minStock: 8, unit: 'bag' },
      { id: 'p2', name: 'Organic Green Tea Pack', barcode: '8901001000029', sku: 'BEV-102', category: 'Beverages', cost: 3.10, price: 6.50, stock: 4, minStock: 6, unit: 'box' },
      { id: 'p3', name: 'Whole Wheat Sourdough Loaf', barcode: '8901001000036', sku: 'BAK-201', category: 'Bakery', cost: 1.90, price: 4.50, stock: 16, minStock: 5, unit: 'loaf' },
      { id: 'p4', name: 'Extra Virgin Olive Oil 750ml', barcode: '8901001000043', sku: 'PAN-301', category: 'Pantry', cost: 7.20, price: 13.49, stock: 14, minStock: 5, unit: 'bottle' },
      { id: 'p5', name: 'Greek Yogurt 500g', barcode: '8901001000050', sku: 'DAI-401', category: 'Dairy', cost: 2.00, price: 3.99, stock: 3, minStock: 8, unit: 'tub' },
      { id: 'p6', name: 'Almond Milk Unsweetened 1L', barcode: '8901001000067', sku: 'DAI-402', category: 'Dairy', cost: 1.80, price: 3.60, stock: 22, minStock: 6, unit: 'carton' },
      { id: 'p7', name: 'Sea Salt Kettle Chips 150g', barcode: '8901001000074', sku: 'SNK-501', category: 'Snacks', cost: 1.25, price: 2.99, stock: 40, minStock: 10, unit: 'pack' },
      { id: 'p8', name: 'Dark Chocolate 70% Bar', barcode: '8901001000081', sku: 'SNK-502', category: 'Snacks', cost: 1.40, price: 3.49, stock: 0, minStock: 6, unit: 'bar' },
      { id: 'p9', name: 'Sparkling Mineral Water 6pk', barcode: '8901001000098', sku: 'BEV-103', category: 'Beverages', cost: 2.80, price: 5.99, stock: 19, minStock: 5, unit: 'pack' },
      { id: 'p10', name: 'Eco Bamboo Paper Towels', barcode: '8901001000104', sku: 'HOM-601', category: 'Household', cost: 3.40, price: 6.99, stock: 12, minStock: 4, unit: 'pack' }
    ];

    const customers = [
      { id: 'c1', name: 'Sarah Jenkins', phone: '+1 555-0142', email: 'sarah.j@example.com', notes: 'Prefers email receipts', orders: 2, totalSpent: 48.20, lastVisit: isoDaysAgo(0, 10, 20) },
      { id: 'c2', name: 'Marcus Chen', phone: '+1 555-0188', email: 'mchen@example.com', notes: 'Loyalty member', orders: 2, totalSpent: 54.65, lastVisit: isoDaysAgo(1, 16, 40) },
      { id: 'c3', name: 'Amina Patel', phone: '+1 555-0195', email: 'amina.p@example.com', notes: 'Bulk coffee buyer', orders: 1, totalSpent: 32.38, lastVisit: isoDaysAgo(2, 14, 10) }
    ];

    const sales = [
      {
        id: 's1',
        receiptNo: 'INV-1001',
        date: isoDaysAgo(4, 12, 15),
        customerId: 'c2',
        customerName: 'Marcus Chen',
        paymentMethod: 'Card',
        items: [
          { productId: 'p1', name: 'Arabica Coffee Beans 500g', qty: 1, price: 14.99, cost: 8.50 },
          { productId: 'p4', name: 'Extra Virgin Olive Oil 750ml', qty: 1, price: 13.49, cost: 7.20 }
        ],
        subtotal: 28.48,
        discount: 0,
        taxRate: 8,
        tax: 2.28,
        total: 30.76,
        cogs: 15.70,
        profit: 12.78,
        tendered: 30.76,
        change: 0,
        status: 'Completed'
      },
      {
        id: 's2',
        receiptNo: 'INV-1002',
        date: isoDaysAgo(3, 15, 30),
        customerId: '',
        customerName: 'Walk-in Customer',
        paymentMethod: 'Cash',
        items: [
          { productId: 'p3', name: 'Whole Wheat Sourdough Loaf', qty: 2, price: 4.50, cost: 1.90 },
          { productId: 'p5', name: 'Greek Yogurt 500g', qty: 2, price: 3.99, cost: 2.00 }
        ],
        subtotal: 16.98,
        discount: 0,
        taxRate: 8,
        tax: 1.36,
        total: 18.34,
        cogs: 7.80,
        profit: 9.18,
        tendered: 20.00,
        change: 1.66,
        status: 'Completed'
      },
      {
        id: 's3',
        receiptNo: 'INV-1003',
        date: isoDaysAgo(2, 14, 10),
        customerId: 'c3',
        customerName: 'Amina Patel',
        paymentMethod: 'Mobile',
        items: [
          { productId: 'p1', name: 'Arabica Coffee Beans 500g', qty: 2, price: 14.99, cost: 8.50 }
        ],
        subtotal: 29.98,
        discount: 0,
        taxRate: 8,
        tax: 2.40,
        total: 32.38,
        cogs: 17.00,
        profit: 12.98,
        tendered: 32.38,
        change: 0,
        status: 'Completed'
      },
      {
        id: 's4',
        receiptNo: 'INV-1004',
        date: isoDaysAgo(1, 16, 40),
        customerId: 'c2',
        customerName: 'Marcus Chen',
        paymentMethod: 'Card',
        items: [
          { productId: 'p9', name: 'Sparkling Mineral Water 6pk', qty: 2, price: 5.99, cost: 2.80 },
          { productId: 'p10', name: 'Eco Bamboo Paper Towels', qty: 2, price: 6.99, cost: 3.40 }
        ],
        subtotal: 25.96,
        discount: 2.00,
        taxRate: 8,
        tax: 1.92,
        total: 25.88,
        cogs: 12.40,
        profit: 11.56,
        tendered: 25.88,
        change: 0,
        status: 'Completed'
      },
      {
        id: 's5',
        receiptNo: 'INV-1005',
        date: isoDaysAgo(0, 10, 20),
        customerId: 'c1',
        customerName: 'Sarah Jenkins',
        paymentMethod: 'Cash',
        items: [
          { productId: 'p1', name: 'Arabica Coffee Beans 500g', qty: 1, price: 14.99, cost: 8.50 },
          { productId: 'p6', name: 'Almond Milk Unsweetened 1L', qty: 2, price: 3.60, cost: 1.80 },
          { productId: 'p7', name: 'Sea Salt Kettle Chips 150g', qty: 2, price: 2.99, cost: 1.25 }
        ],
        subtotal: 28.17,
        discount: 0,
        taxRate: 8,
        tax: 2.25,
        total: 30.42,
        cogs: 14.60,
        profit: 13.57,
        tendered: 40.00,
        change: 9.58,
        status: 'Completed'
      },
      {
        id: 's6',
        receiptNo: 'INV-1006',
        date: isoDaysAgo(0, 13, 5),
        customerId: '',
        customerName: 'Walk-in Customer',
        paymentMethod: 'Card',
        items: [
          { productId: 'p4', name: 'Extra Virgin Olive Oil 750ml', qty: 1, price: 13.49, cost: 7.20 },
          { productId: 'p2', name: 'Organic Green Tea Pack', qty: 1, price: 6.50, cost: 3.10 }
        ],
        subtotal: 19.99,
        discount: 0,
        taxRate: 8,
        tax: 1.60,
        total: 21.59,
        cogs: 10.30,
        profit: 9.69,
        tendered: 21.59,
        change: 0,
        status: 'Completed'
      }
    ];

    const expenses = [
      { id: 'e1', date: localDateKey(isoDaysAgo(3)), category: 'Utilities', description: 'Store Wi-Fi & Electricity', amount: 24.00 },
      { id: 'e2', date: localDateKey(isoDaysAgo(0)), category: 'Supplies', description: 'Thermal receipt rolls & craft bags', amount: 8.50 }
    ];

    const settings = {
      shopName: 'Nova Mart Retail',
      address: '240 Market Street, Suite 102',
      phone: '+1 (555) 234-8900',
      currency: '$',
      taxRate: 8,
      cashierName: 'Alex Rivera',
      receiptFooter: 'Thank you for shopping with us! Returns within 14 days with receipt.'
    };

    return {
      products,
      customers,
      sales,
      expenses,
      settings,
      nextInvoiceNum: 1007
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedData();
        saveDB(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!parsed.products || !parsed.sales || !parsed.settings) {
        const seed = createSeedData();
        saveDB(seed);
        return seed;
      }
      return parsed;
    } catch {
      return createSeedData();
    }
  }

  function saveDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function resetDB() {
    const seed = createSeedData();
    saveDB(seed);
    return seed;
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(amount, currency = '$') {
    const num = Number(amount) || 0;
    const sign = num < 0 ? '-' : '';
    return `${sign}${currency}${Math.abs(num).toFixed(2)}`;
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function generateEan13() {
    let base = '890' + Math.floor(100000000 + Math.random() * 900000000);
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += Number(base[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const check = (10 - (sum % 10)) % 10;
    return base + check;
  }

  function renderBarcodeSvg(code) {
    const clean = String(code || '00000000');
    let bars = '';
    let x = 6;
    for (let i = 0; i < clean.length; i++) {
      const charCode = clean.charCodeAt(i);
      const w1 = ((charCode % 3) + 1) * 1.4;
      const g1 = (((charCode >> 2) % 2) + 1) * 1.3;
      const w2 = (((charCode >> 4) % 2) + 1) * 1.4;
      bars += `<rect x="${x.toFixed(1)}" y="4" width="${w1.toFixed(1)}" height="34" fill="#0f172a"/>`;
      x += w1 + g1;
      bars += `<rect x="${x.toFixed(1)}" y="4" width="${w2.toFixed(1)}" height="34" fill="#0f172a"/>`;
      x += w2 + 1.5;
    }
    const totalW = Math.max(140, Math.ceil(x + 6));
    return `
      <div style="display:inline-flex;flex-direction:column;align-items:center;padding:8px 12px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;">
        <svg width="${totalW}" height="42" viewBox="0 0 ${totalW} 42" xmlns="http://www.w3.org/2000/svg">${bars}</svg>
        <div style="font-family:monospace;font-size:11px;letter-spacing:2px;margin-top:2px;">${escHtml(clean)}</div>
      </div>
    `;
  }

  function downloadCsv(filename, headers, rows) {
    const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [headers.map(csvEscape).join(',')];
    rows.forEach((r) => lines.push(r.map(csvEscape).join(',')));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  window.RetailStore = {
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
  };
})();
