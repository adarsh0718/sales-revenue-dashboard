# Sales & Revenue Analytics Dashboard

A modern, high-performance, and visually stunning sales dashboard built entirely with vanilla web technologies. Preconfigured to display real transaction records in Indian Rupees (₹) with dynamic KPI tracking, custom date ranges, and interactive charts.

## 🌟 Features

- **Real Dataset Preloaded**: Pre-populated with your actual 10-row sales transaction ledger in Rupees (₹).
- **Rupee Currency & Indian Grouping**: Displays all monetary values formatted in the Indian numbering system (`en-IN`), converting large sums into Lakhs/Crores (e.g., `₹2.79 Lakh`).
- **Dynamic Profit Analytics**: Automatically computes **Total Profit** and **Profit Margin %** with full calculations.
- **5 Interactive Visualizations**:
  - *Revenue monthly Trend & Run-Rate* (Area Chart)
  - *Revenue Share by Category* (Donut Chart - supports click-to-filter)
  - *Top 10 Performing Products* (Horizontal Bar Chart)
  - *Revenue Contribution by Region* (Column Chart)
  - *Year-over-Year Comparative Trends* (Grouped Bar Chart)
- **Drag-and-Drop File Import**: Seamlessly drag & drop any CSV or Excel file (`.xlsx`, `.xls`) to update the dashboard instantly. Features a fuzzy mapping header parser that defaults to a **20% profit margin** if a profit column is missing in your sheet.
- **Paginated Data Table**: Displays recent transactions in a sortable and searchable data table with clean pagination controls.
- **Glassmorphic Theme**: Dark theme with frosted glass aesthetics, gradients, and micro-animations.

---

## 🛠️ Technology Stack

- **Core**: HTML5, Vanilla CSS3 (Custom Variables, Grid, Flexbox, Keyframe Animations)
- **Logic**: Vanilla ES6 JavaScript (Modular structure, Pub/Sub state broker, custom date parser)
- **Charts**: [ApexCharts](https://apexcharts.com/)
- **Parsing**: [SheetJS (xlsx)](https://sheetjs.com/) and [PapaParse](https://www.papaparse.com/)
- **Date Picking**: [Flatpickr](https://flatpickr.js.org/)
- **Fonts**: Google Fonts (Inter)

---

## 🚀 Quick Start

Since this is a client-side application, you don't need to compile or build anything. You can open `index.html` directly in a browser or serve it locally.

### Start a Local Server
To run a local web server (essential to prevent CORS issues when loading ES6 modules in some browsers), run this command in the project directory:

```bash
# Python 3
python -m http.server 8080
```

Now, navigate to:
👉 **`http://localhost:8080`**

---

## 📂 Project Structure

```
├── index.html              # Main HTML entry point
├── css/
│   └── styles.css          # Glassmorphic style sheet and design tokens
├── js/
│   ├── app.js              # Main orchestrator (event routing, table pagination/sorting)
│   ├── dataParser.js       # SheetJS/PapaParse file reader and fuzzy header mapper
│   ├── dataStore.js        # Central state management and analytical calculations
│   ├── charts.js           # ApexCharts configurations and visual triggers
│   ├── kpiCards.js         # KPI card counters (requestAnimationFrame) and sparklines
│   └── sampleData.js       # Preloaded sales dataset
├── data/
│   └── sample_sales.csv    # Downloadable CSV template for reference
└── README.md               # Repository documentation
```

---

## 🛡️ License

This project is licensed under the MIT License.
