# BuildPro — Google Apps Script Web App

Building materials sales, inventory & receipt platform backed by Google Sheets.

## Features

- **Dashboard** — KPIs, 7-day revenue chart, top products, low-stock alerts, recent sales
- **POS / New Sale** — product grid with search & category filter, cart, customer picker, discount, tax, multiple payment methods (Cash / MoMo / Card / Bank), live change calculation
- **Sales History** — searchable, void sales (restores stock), reprint receipts
- **Inventory** — products with SKU, cost/sell price, margin %, stock & reorder level
- **Customers** — Walk-in / Trade / Contractor / Wholesale with credit limit & balance
- **Settings** — business profile, currency symbol, tax rate, receipt footer
- **Printable receipts** — clean thermal-style layout, `window.print()` ready

## File structure

```
apps-script/
├── appsscript.json   # manifest (timezone, V8, web app config)
├── Code.gs           # backend: sheet schema, CRUD, sales engine, dashboard aggregation
├── Index.html        # SPA shell + sidebar + topbar + mobile bottom nav
├── Styles.html       # Tailwind CDN config + custom CSS (dark theme)
├── Scripts.html      # frontend SPA: routing, all pages, modals, Chart.js
└── README.md
```

## Deployment (15 minutes)

### 1. Create the backing spreadsheet
1. Go to <https://sheets.new> to create a fresh Google Sheet.
2. Rename it `BuildPro Data`.

### 2. Open the script editor
1. In the sheet: **Extensions → Apps Script**.
2. Delete the default `Code.gs` content.

### 3. Add the files
For each file in this folder, create a matching file in the Apps Script editor:

| Local file | In Apps Script editor |
|---|---|
| `Code.gs` | File → New → Script → name `Code` → paste contents |
| `Index.html` | File → New → HTML → name `Index` → paste contents |
| `Styles.html` | File → New → HTML → name `Styles` → paste contents |
| `Scripts.html` | File → New → HTML → name `Scripts` → paste contents |
| `appsscript.json` | Project Settings → **Show "appsscript.json" manifest file in editor** → paste contents |

### 4. Initialise the sheets
1. In the editor, choose the function `setupSpreadsheet` from the dropdown.
2. Click **Run** → authorize when prompted.
3. The script creates the `Products`, `Customers`, `Sales`, `SaleItems` and `Settings` tabs and seeds them with sample building-materials data.

### 5. Deploy as web app
1. Click **Deploy → New deployment**.
2. Select type: **Web app**.
3. Configure:
   - Description: `BuildPro v1`
   - Execute as: **Me**
   - Who has access: **Anyone with Google account** (or **Anyone** to allow public)
4. Click **Deploy** → copy the **Web app URL**.
5. Open the URL in a browser — done.

### 6. Sharing with staff
- Bookmark the web app URL on cashier devices.
- Add it to the home screen on mobile (Chrome → ⋮ → Add to Home screen) for app-like access.
- Edit access to the spreadsheet directly from the file's share dialog if you want others to view raw data.

## Data model

### Products
`id · sku · name · category · unit · costPrice · sellPrice · stock · reorderLevel · createdAt · updatedAt`

### Customers
`id · name · phone · email · address · type · creditLimit · balance · createdAt`

### Sales
`id · receiptNo · date · customerId · customerName · subtotal · discount · tax · total · paymentMethod · amountPaid · change · status · cashier · notes`

### SaleItems
`id · saleId · productId · productName · sku · quantity · unitPrice · lineTotal`

### Settings (key/value)
`businessName · businessTagline · address · phone · email · taxRate · currency · currencySymbol · receiptFooter`

## Notes

- Stock is decremented atomically on sale via `LockService` to prevent races between concurrent cashiers.
- Voiding a sale restores stock and marks the sale `Voided` — historical records are never deleted.
- Receipt numbers are auto-generated `BP<YY><00001>`.
- All currency formatting respects the `currencySymbol` setting; default is `₵` (Ghana Cedi).
- The web app reads from and writes to the spreadsheet the script is bound to — no external storage.
