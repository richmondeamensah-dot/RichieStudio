/**
 * BuildPro — Building Materials Sales & Inventory Web App
 * Backend: Google Apps Script + Google Sheets
 */

const SHEET_NAMES = {
  PRODUCTS: 'Products',
  CUSTOMERS: 'Customers',
  SALES: 'Sales',
  ITEMS: 'SaleItems',
  SETTINGS: 'Settings'
};

const HEADERS = {
  Products: ['id', 'sku', 'name', 'category', 'unit', 'costPrice', 'sellPrice', 'stock', 'reorderLevel', 'createdAt', 'updatedAt'],
  Customers: ['id', 'name', 'phone', 'email', 'address', 'type', 'creditLimit', 'balance', 'createdAt'],
  Sales: ['id', 'receiptNo', 'date', 'customerId', 'customerName', 'subtotal', 'discount', 'tax', 'total', 'paymentMethod', 'amountPaid', 'change', 'status', 'cashier', 'notes'],
  SaleItems: ['id', 'saleId', 'productId', 'productName', 'sku', 'quantity', 'unitPrice', 'lineTotal'],
  Settings: ['key', 'value']
};

const DEFAULT_SETTINGS = [
  ['businessName', 'BuildPro Hardware & Supplies'],
  ['businessTagline', 'Quality Building Materials'],
  ['address', '24 Industrial Avenue, Accra, Ghana'],
  ['phone', '+233 24 000 0000'],
  ['email', 'sales@buildpro.com'],
  ['taxRate', '0'],
  ['currency', 'GHS'],
  ['currencySymbol', '₵'],
  ['receiptFooter', 'Thank you for your business. Goods sold are not returnable.']
];

const SEED_PRODUCTS = [
  ['CEM-50', 'Portland Cement 50kg', 'Cement', 'bag', 55, 75, 240, 30],
  ['CEM-25', 'Portland Cement 25kg', 'Cement', 'bag', 30, 42, 120, 20],
  ['IRD-12', 'Iron Rod 12mm', 'Steel', 'length', 65, 95, 180, 25],
  ['IRD-16', 'Iron Rod 16mm', 'Steel', 'length', 110, 155, 90, 15],
  ['BLK-6', 'Concrete Block 6in', 'Blocks', 'piece', 3.5, 5.5, 1800, 200],
  ['BLK-9', 'Concrete Block 9in', 'Blocks', 'piece', 5, 7.5, 1200, 200],
  ['ROF-LG', 'Long Span Aluzinc Roofing', 'Roofing', 'sheet', 95, 135, 65, 10],
  ['NAIL-3', 'Roofing Nails 3in (5kg)', 'Fasteners', 'pack', 28, 42, 40, 5],
  ['PNT-WH', 'Emulsion Paint White 20L', 'Paint', 'bucket', 180, 260, 24, 4],
  ['PIP-12', 'PVC Pipe 1/2in', 'Plumbing', 'length', 18, 28, 80, 15],
  ['SAN-LF', 'Sharp Sand', 'Aggregates', 'tipper', 700, 950, 6, 1],
  ['GRV-LF', 'Granite Chippings', 'Aggregates', 'tipper', 850, 1150, 4, 1]
];

const SEED_CUSTOMERS = [
  ['Walk-in Customer', '', '', '', 'Walk-in', 0],
  ['Kwame Construction Ltd', '+233 244 112233', 'kwame@kc.com', 'Tema Community 5', 'Contractor', 5000],
  ['Adwoa Hardware', '+233 200 998877', 'info@adwoa.com', 'Kumasi Adum', 'Trade', 3000]
];

/* ─────────── WEB APP ENTRY ─────────── */

function doGet(e) {
  ensureSetup_();
  const t = HtmlService.createTemplateFromFile('Index');
  return t.evaluate()
    .setTitle('BuildPro — Sales & Inventory')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/* ─────────── SETUP ─────────── */

function ensureSetup_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Open this script from a Google Sheet (Extensions → Apps Script).');

  Object.keys(HEADERS).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) {
      sh = ss.insertSheet(name);
      sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]])
        .setFontWeight('bold').setBackground('#0f172a').setFontColor('#f1f5f9');
      sh.setFrozenRows(1);
    }
  });

  const settings = ss.getSheetByName(SHEET_NAMES.SETTINGS);
  if (settings.getLastRow() < 2) {
    settings.getRange(2, 1, DEFAULT_SETTINGS.length, 2).setValues(DEFAULT_SETTINGS);
  }

  const products = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
  if (products.getLastRow() < 2) {
    const now = new Date().toISOString();
    const rows = SEED_PRODUCTS.map(p => [Utilities.getUuid(), ...p, now, now]);
    products.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  }

  const customers = ss.getSheetByName(SHEET_NAMES.CUSTOMERS);
  if (customers.getLastRow() < 2) {
    const now = new Date().toISOString();
    const rows = SEED_CUSTOMERS.map(c => [Utilities.getUuid(), ...c, 0, now]);
    customers.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  }
}

/** Manual setup entry — run once from the editor. */
function setupSpreadsheet() {
  ensureSetup_();
  SpreadsheetApp.getActiveSpreadsheet().toast('BuildPro is ready. Deploy → New deployment → Web app.', 'Setup complete', 8);
}

/* ─────────── SHEET HELPERS ─────────── */

function readSheet_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const headers = HEADERS[name];
  const values = sh.getRange(2, 1, last - 1, headers.length).getValues();
  return values.map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
}

function findRowById_(name, id) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  const ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (let i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return -1;
}

function appendRow_(name, obj) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  const row = HEADERS[name].map(h => obj[h] !== undefined ? obj[h] : '');
  sh.appendRow(row);
}

function updateRow_(name, id, patch) {
  const rowIdx = findRowById_(name, id);
  if (rowIdx < 0) throw new Error(name + ' not found: ' + id);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  const headers = HEADERS[name];
  const current = sh.getRange(rowIdx, 1, 1, headers.length).getValues()[0];
  const merged = headers.map((h, i) => patch[h] !== undefined ? patch[h] : current[i]);
  sh.getRange(rowIdx, 1, 1, headers.length).setValues([merged]);
}

function deleteRowById_(name, id) {
  const rowIdx = findRowById_(name, id);
  if (rowIdx < 0) return;
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name).deleteRow(rowIdx);
}

/* ─────────── SETTINGS API ─────────── */

function getSettings() {
  const rows = readSheet_(SHEET_NAMES.SETTINGS);
  const out = {};
  rows.forEach(r => out[r.key] = r.value);
  return out;
}

function saveSettings(patch) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.SETTINGS);
  const data = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 2).getValues();
  const map = {};
  data.forEach((r, i) => { if (r[0]) map[r[0]] = i + 2; });
  Object.keys(patch).forEach(k => {
    if (map[k]) sh.getRange(map[k], 2).setValue(patch[k]);
    else sh.appendRow([k, patch[k]]);
  });
  return getSettings();
}

/* ─────────── PRODUCTS API ─────────── */

function listProducts() { return readSheet_(SHEET_NAMES.PRODUCTS); }

function saveProduct(p) {
  const now = new Date().toISOString();
  if (p.id) {
    updateRow_(SHEET_NAMES.PRODUCTS, p.id, { ...p, updatedAt: now });
    return { ok: true, id: p.id };
  }
  const id = Utilities.getUuid();
  appendRow_(SHEET_NAMES.PRODUCTS, {
    id, sku: p.sku || '', name: p.name, category: p.category || 'General',
    unit: p.unit || 'piece', costPrice: Number(p.costPrice) || 0,
    sellPrice: Number(p.sellPrice) || 0, stock: Number(p.stock) || 0,
    reorderLevel: Number(p.reorderLevel) || 0, createdAt: now, updatedAt: now
  });
  return { ok: true, id };
}

function deleteProduct(id) { deleteRowById_(SHEET_NAMES.PRODUCTS, id); return { ok: true }; }

function adjustStock(id, delta, reason) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PRODUCTS);
  const rowIdx = findRowById_(SHEET_NAMES.PRODUCTS, id);
  if (rowIdx < 0) throw new Error('Product not found');
  const stockCol = HEADERS.Products.indexOf('stock') + 1;
  const current = Number(sh.getRange(rowIdx, stockCol).getValue()) || 0;
  sh.getRange(rowIdx, stockCol).setValue(current + Number(delta));
  return { ok: true, newStock: current + Number(delta) };
}

/* ─────────── CUSTOMERS API ─────────── */

function listCustomers() { return readSheet_(SHEET_NAMES.CUSTOMERS); }

function saveCustomer(c) {
  if (c.id) {
    updateRow_(SHEET_NAMES.CUSTOMERS, c.id, c);
    return { ok: true, id: c.id };
  }
  const id = Utilities.getUuid();
  appendRow_(SHEET_NAMES.CUSTOMERS, {
    id, name: c.name, phone: c.phone || '', email: c.email || '',
    address: c.address || '', type: c.type || 'Walk-in',
    creditLimit: Number(c.creditLimit) || 0, balance: Number(c.balance) || 0,
    createdAt: new Date().toISOString()
  });
  return { ok: true, id };
}

function deleteCustomer(id) { deleteRowById_(SHEET_NAMES.CUSTOMERS, id); return { ok: true }; }

/* ─────────── SALES API ─────────── */

function nextReceiptNo_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.SALES);
  const count = Math.max(sh.getLastRow() - 1, 0) + 1;
  const yr = new Date().getFullYear().toString().slice(-2);
  return 'BP' + yr + String(count).padStart(5, '0');
}

function recordSale(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const items = payload.items || [];
    if (!items.length) throw new Error('Cart is empty');

    const products = listProducts();
    const productMap = {};
    products.forEach(p => productMap[p.id] = p);

    items.forEach(it => {
      const p = productMap[it.productId];
      if (!p) throw new Error('Unknown product: ' + it.productName);
      if (Number(p.stock) < Number(it.quantity)) {
        throw new Error('Insufficient stock for ' + p.name + ' (have ' + p.stock + ')');
      }
    });

    const subtotal = items.reduce((s, it) => s + Number(it.unitPrice) * Number(it.quantity), 0);
    const discount = Number(payload.discount) || 0;
    const settings = getSettings();
    const taxRate = Number(settings.taxRate) || 0;
    const taxable = Math.max(subtotal - discount, 0);
    const tax = +(taxable * taxRate / 100).toFixed(2);
    const total = +(taxable + tax).toFixed(2);
    const amountPaid = Number(payload.amountPaid) || total;
    const change = +(amountPaid - total).toFixed(2);

    const saleId = Utilities.getUuid();
    const receiptNo = nextReceiptNo_();
    const date = new Date().toISOString();

    appendRow_(SHEET_NAMES.SALES, {
      id: saleId, receiptNo, date,
      customerId: payload.customerId || '',
      customerName: payload.customerName || 'Walk-in Customer',
      subtotal: +subtotal.toFixed(2), discount, tax, total,
      paymentMethod: payload.paymentMethod || 'Cash',
      amountPaid, change,
      status: change >= 0 ? 'Paid' : 'Credit',
      cashier: Session.getActiveUser().getEmail() || 'staff',
      notes: payload.notes || ''
    });

    const itemsSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ITEMS);
    const itemRows = items.map(it => [
      Utilities.getUuid(), saleId, it.productId, it.productName,
      productMap[it.productId].sku || '',
      Number(it.quantity), Number(it.unitPrice),
      +(Number(it.quantity) * Number(it.unitPrice)).toFixed(2)
    ]);
    itemsSheet.getRange(itemsSheet.getLastRow() + 1, 1, itemRows.length, itemRows[0].length).setValues(itemRows);

    const productsSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PRODUCTS);
    items.forEach(it => {
      const rowIdx = findRowById_(SHEET_NAMES.PRODUCTS, it.productId);
      const stockCol = HEADERS.Products.indexOf('stock') + 1;
      const cur = Number(productsSheet.getRange(rowIdx, stockCol).getValue()) || 0;
      productsSheet.getRange(rowIdx, stockCol).setValue(cur - Number(it.quantity));
    });

    return { ok: true, saleId, receiptNo, total, change };
  } finally {
    lock.releaseLock();
  }
}

function listSales(limit) {
  const sales = readSheet_(SHEET_NAMES.SALES).reverse();
  return limit ? sales.slice(0, limit) : sales;
}

function getSaleDetail(saleId) {
  const sales = readSheet_(SHEET_NAMES.SALES);
  const sale = sales.find(s => s.id === saleId);
  if (!sale) throw new Error('Sale not found');
  const items = readSheet_(SHEET_NAMES.ITEMS).filter(i => i.saleId === saleId);
  return { sale, items, settings: getSettings() };
}

function voidSale(saleId) {
  const detail = getSaleDetail(saleId);
  if (detail.sale.status === 'Voided') return { ok: true };
  detail.items.forEach(it => adjustStock(it.productId, Number(it.quantity), 'void'));
  updateRow_(SHEET_NAMES.SALES, saleId, { status: 'Voided' });
  return { ok: true };
}

/* ─────────── DASHBOARD ─────────── */

function getDashboard() {
  const sales = readSheet_(SHEET_NAMES.SALES);
  const products = readSheet_(SHEET_NAMES.PRODUCTS);
  const customers = readSheet_(SHEET_NAMES.CUSTOMERS);
  const items = readSheet_(SHEET_NAMES.ITEMS);

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 6);

  const valid = sales.filter(s => s.status !== 'Voided');
  const todaySales = valid.filter(s => new Date(s.date) >= today);
  const weekSales = valid.filter(s => new Date(s.date) >= weekAgo);

  const todayRevenue = todaySales.reduce((a, s) => a + Number(s.total), 0);
  const weekRevenue = weekSales.reduce((a, s) => a + Number(s.total), 0);
  const totalRevenue = valid.reduce((a, s) => a + Number(s.total), 0);

  // 7-day chart
  const daily = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    daily[d.toISOString().slice(0, 10)] = 0;
  }
  weekSales.forEach(s => {
    const k = new Date(s.date).toISOString().slice(0, 10);
    if (daily[k] !== undefined) daily[k] += Number(s.total);
  });
  const trend = Object.keys(daily).map(k => ({ date: k, total: +daily[k].toFixed(2) }));

  // Top products by qty (last 30 days)
  const monthAgo = new Date(today); monthAgo.setDate(monthAgo.getDate() - 29);
  const recentSaleIds = new Set(valid.filter(s => new Date(s.date) >= monthAgo).map(s => s.id));
  const productAgg = {};
  items.filter(i => recentSaleIds.has(i.saleId)).forEach(i => {
    productAgg[i.productName] = (productAgg[i.productName] || 0) + Number(i.quantity);
  });
  const topProducts = Object.entries(productAgg)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, qty]) => ({ name, qty }));

  const lowStock = products
    .filter(p => Number(p.stock) <= Number(p.reorderLevel))
    .map(p => ({ id: p.id, name: p.name, stock: Number(p.stock), reorderLevel: Number(p.reorderLevel) }))
    .slice(0, 8);

  const inventoryValue = products.reduce((a, p) => a + Number(p.costPrice) * Number(p.stock), 0);

  return {
    kpis: {
      todayRevenue: +todayRevenue.toFixed(2),
      todayCount: todaySales.length,
      weekRevenue: +weekRevenue.toFixed(2),
      totalRevenue: +totalRevenue.toFixed(2),
      customerCount: customers.length,
      productCount: products.length,
      lowStockCount: lowStock.length,
      inventoryValue: +inventoryValue.toFixed(2)
    },
    trend, topProducts, lowStock,
    recentSales: valid.slice(-5).reverse()
  };
}
