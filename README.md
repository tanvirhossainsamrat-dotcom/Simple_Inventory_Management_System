# Inventory Management System

A sleek, modern, and fully functional **Inventory Management System** built with HTML, CSS (Tailwind CSS), and vanilla JavaScript. Designed with a clean, enterprise-grade interface, it operates completely client-side with automatic local persistence and seamless **Microsoft Office (`.xlsx` & `.csv`)** compatibility.

---

## ✨ Key Features

- **Executive Dashboard Overview**  
  Track total inventory valuation, active SKUs, total units in stock, low-stock alerts, and out-of-stock items at a glance.
- **Interactive Analytics**  
  Visual charts powered by Chart.js displaying inventory valuation by category and overall stock health breakdown.
- **Full Inventory Catalog (CRUD)**  
  Add, edit, delete, search, filter (by category & status), and sort items by SKU, name, category, quantity, or unit cost.
- **Quick Stock Adjustments**  
  Easily perform Stock In (`+`) and Stock Out (`−`) adjustments with custom reasons/references (e.g., PO numbers).
- **Replenishment & Stock Alerts**  
  Dedicated view for items at or below their reorder point, complete with one-click Excel PO list export.
- **Audit Trail Log**  
  Chronological history of every creation, update, deletion, stock movement, and batch import.
- **Microsoft Office Compatibility**  
  - **Export to Excel (`.xlsx`)**: Multi-sheet workbook containing both the Inventory Catalog and Audit Log (powered by SheetJS).
  - **Export to CSV**: Universal spreadsheet format.
  - **Import Excel / CSV**: Batch import or update existing inventory records directly from `.xlsx`, `.xls`, or `.csv` files.
- **Local Auto-Save**  
  All data is automatically persisted in the browser's `localStorage`—no backend or database setup required.
- **Responsive Design**  
  Optimized for desktop, tablet, and mobile screens with a collapsible sidebar navigation.

---

## 🚀 Quick Start

No installation or build steps are required.

1. **Clone the repository**
   ```bash
   git clone https://github.com/Tanvirhossainsamrat-dotcom/inventory-management-system.git
   ```
2. **Open the application**  
   Open `inventory_management_system.html` (or `index.html`) directly in any modern web browser.

---

## 🌐 Deploying on GitHub Pages

1. Rename `inventory_management_system.html` to `index.html`.
2. Push your files to your GitHub repository.
3. Go to **Settings** → **Pages**.
4. Under **Source**, select the `main` branch and `/ (root)` folder, then click **Save**.
5. Your app will be live at `https://tanvirhossainsamrat-dotcom.github.io/<repository-name>/`.

---

## 📊 Excel Import Format

When importing an `.xlsx` or `.csv` file, ensure your first sheet includes the following column headers (matched case-insensitively where applicable):

| Column Header | Required | Description |
| :--- | :---: | :--- |
| `SKU` | Yes | Unique item identifier (e.g., `EL-1001`) |
| `Item Name` | Yes | Product name or description |
| `Category` | No | Product group (defaults to `General`) |
| `Supplier` | No | Vendor or supplier name |
| `Storage Location` | No | Warehouse aisle, rack, or bin |
| `Quantity` | No | Current stock count |
| `Reorder Point` | No | Threshold for low-stock alerts |
| `Unit Cost ($)` | No | Cost per unit |

> **Tip:** Existing items with a matching `SKU` will be automatically updated during import.

---

## 🛠️ Tech Stack

- **HTML5 & Vanilla JavaScript (ES6+)**
- **Tailwind CSS** – Utility-first styling
- **Lucide Icons** – Clean, consistent iconography
- **Chart.js** – Interactive dashboard visualizations
- **SheetJS (`xlsx`)** – Native Microsoft Excel import and export
- **LocalStorage API** – Client-side data persistence

---

## 👤 Author

**Tanvir Hossain Samrat**  
GitHub: [@Tanvirhossainsamrat-dotcom](https://github.com/Tanvirhossainsamrat-dotcom)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
