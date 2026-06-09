# 📊 Sales & Revenue Analytics Dashboard

<div align="center">

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![ApexCharts](https://img.shields.io/badge/ApexCharts-00B4D8?style=for-the-badge&logo=chart.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-gold?style=for-the-badge)

**A premium, interactive Sales & Revenue Analysis Dashboard built with vanilla HTML, CSS & JavaScript.**  
Upload your own Excel/CSV data and get instant visual insights — no backend, no setup needed.

[🚀 Live Demo](https://adarsh0718.github.io/sales-revenue-dashboard/) · [📂 View Source](https://github.com/adarsh0718/sales-revenue-dashboard)

</div>

---

## 🎬 Overview

This fully client-side dashboard lets you **import real business data** (Excel or CSV) and instantly visualize it through KPI cards, trend charts, category breakdowns, region comparisons, and more — all powered by ApexCharts.

> No server. No login. No installation. Just drag, drop, and analyze.

---

## ✨ Features

### 📈 Interactive Charts (ApexCharts)
| Chart | Type | Description |
|-------|------|-------------|
| Revenue Trend | Area | Monthly/weekly revenue over time |
| Category Breakdown | Donut | Sales split by product category |
| Top 10 Products | Horizontal Bar | Best-performing products by revenue |
| Revenue by Region | Column | Regional sales comparison |
| Year-over-Year | Grouped Bar | Monthly comparison across years |

### 🔢 KPI Cards (Animated)
- **Total Revenue** — with animated counting effect
- **Total Orders** — transaction count
- **Average Order Value** — revenue per order
- **Top Product** — highest revenue product
- **Top Region** — best performing region
- **Revenue Growth %** — period-over-period change

### 🔍 Filters & Slicers
- **Date Range Picker** — filter by any custom date range
- **Category Filter** — multi-select product categories
- **Region Filter** — filter by geography
- **Product Search** — live search across products

### 📂 Data Import
- **Drag & Drop** Excel (`.xlsx`, `.xls`) or CSV files
- **Auto column detection** — fuzzy-matches your headers automatically
- **Live update** — all charts and KPIs refresh instantly on import

---

## 🚀 Live Demo

👉 **[https://adarsh0718.github.io/sales-revenue-dashboard/](https://adarsh0718.github.io/sales-revenue-dashboard/)**

The live demo loads with built-in sample data. Upload your own file to see your real data!

---

## 📂 Project Structure

```
sales-revenue-dashboard/
│
├── index.html              # Main dashboard layout
│
├── css/
│   └── styles.css          # Glassmorphism dark theme
│
├── js/
│   ├── app.js              # Main orchestration & event wiring
│   ├── dataParser.js       # CSV/Excel parsing (PapaParse + SheetJS)
│   ├── dataStore.js        # Centralized state & filtering pipeline
│   ├── charts.js           # ApexCharts initialization & updates
│   ├── kpiCards.js         # KPI card rendering with animations
│   ├── filters.js          # Filter UI & logic
│   └── sampleData.js       # Built-in demo data generator
│
└── data/
    └── sample_sales.csv    # Sample CSV for testing
```

---

## 📋 Data Format

Your uploaded file should contain these columns (names are auto-detected):

| Column | Description | Example |
|--------|-------------|---------|
| `Date` | Transaction date | `2024-01-15` |
| `Product` | Product name | `Laptop Pro 15` |
| `Category` | Product category | `Electronics` |
| `Region` | Sales region | `North` |
| `Quantity` | Units sold | `3` |
| `Price` | Unit price (₹) | `85000` |
| `Revenue` | Total revenue (₹) | `255000` |

> **Tip:** Column names don't have to match exactly — the parser uses fuzzy matching to detect your headers automatically.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|-----------|---------|
| **HTML5 / CSS3** | Structure and glassmorphic dark theme |
| **Vanilla JavaScript** | Application logic, state management |
| **ApexCharts** | Interactive, animated charts |
| **PapaParse** | CSV parsing |
| **SheetJS (XLSX)** | Excel file parsing |
| **Flatpickr** | Date range picker |

---

## 🌐 Running Locally

No installation needed — just open `index.html` in your browser, or serve it locally:

```bash
# Using Python
python -m http.server 8080

# Then open:
# http://localhost:8080
```

---

## 👨‍💻 Author

**Adarsh Peddada**  
Electronics and Computer Engineering Student  
Passionate about Python, Data Visualization, AI & Software Engineering.

[![GitHub](https://img.shields.io/badge/GitHub-adarsh0718-181717?style=flat-square&logo=github)](https://github.com/adarsh0718)

---

## 📜 License

Licensed under the **MIT License** — free to use, modify, and distribute.

---

<div align="center">

⭐ **If this project helped you, please give it a star!** ⭐

</div>
