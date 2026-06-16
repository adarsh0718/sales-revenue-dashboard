// Real sales dataset provided by the user (January 2025)
export const sampleData = [
    {
        orderId: 1001,
        date: "2025-01-01",
        product: "Laptop",
        category: "Electronics",
        region: "South",
        salesRep: "Ravi",
        quantity: 2,
        unitPrice: 50000,
        revenue: 100000,
        profit: 20000
    },
    {
        orderId: 1002,
        date: "2025-01-03",
        product: "Mobile",
        category: "Electronics",
        region: "North",
        salesRep: "Kiran",
        quantity: 3,
        unitPrice: 25000,
        revenue: 75000,
        profit: 15000
    },
    {
        orderId: 1003,
        date: "2025-01-05",
        product: "Printer",
        category: "Office",
        region: "East",
        salesRep: "Arun",
        quantity: 1,
        unitPrice: 15000,
        revenue: 15000,
        profit: 3000
    },
    {
        orderId: 1004,
        date: "2025-01-08",
        product: "Keyboard",
        category: "Accessories",
        region: "West",
        salesRep: "Priya",
        quantity: 5,
        unitPrice: 1500,
        revenue: 7500,
        profit: 1500
    },
    {
        orderId: 1005,
        date: "2025-01-10",
        product: "Monitor",
        category: "Electronics",
        region: "South",
        salesRep: "Ravi",
        quantity: 2,
        unitPrice: 12000,
        revenue: 24000,
        profit: 4800
    },
    {
        orderId: 1006,
        date: "2025-01-12",
        product: "Mouse",
        category: "Accessories",
        region: "North",
        salesRep: "Kiran",
        quantity: 10,
        unitPrice: 500,
        revenue: 5000,
        profit: 1000
    },
    {
        orderId: 1007,
        date: "2025-01-15",
        product: "Speaker",
        category: "Electronics",
        region: "East",
        salesRep: "Arun",
        quantity: 4,
        unitPrice: 3000,
        revenue: 12000,
        profit: 2400
    },
    {
        orderId: 1008,
        date: "2025-01-18",
        product: "Webcam",
        category: "Electronics",
        region: "West",
        salesRep: "Priya",
        quantity: 3,
        unitPrice: 2500,
        revenue: 7500,
        profit: 1500
    },
    {
        orderId: 1009,
        date: "2025-01-20",
        product: "SSD",
        category: "Electronics",
        region: "South",
        salesRep: "Ravi",
        quantity: 2,
        unitPrice: 8000,
        revenue: 16000,
        profit: 3200
    },
    {
        orderId: 1010,
        date: "2025-01-22",
        product: "Router",
        category: "Networking",
        region: "North",
        salesRep: "Kiran",
        quantity: 4,
        unitPrice: 3500,
        revenue: 14000,
        profit: 2800
    }
];

// Utility function to convert data array to CSV string
export function convertToCSV(data) {
    const headers = ["Order ID", "Date", "Product", "Category", "Region", "Sales Representative", "Quantity", "Unit Price", "Total Price", "Profit"];
    const rows = data.map(item => [
        item.orderId || item.id || "",
        item.date,
        `"${item.product}"`,
        `"${item.category}"`,
        `"${item.region}"`,
        `"${item.salesRep || item.customer || ""}"`,
        item.quantity,
        item.unitPrice,
        item.revenue,
        item.profit
    ]);
    
    return [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
}

/**
 * Dynamic generator to simulate database query results
 * @param {string} engine - The database server engine selected
 * @returns {Array<Object>} list of normalized sales transactions
 */
export function generateDatabaseData(engine = 'postgresql') {
    const categories = {
        "Electronics": [
            { name: "MacBook Pro", price: 145000, margin: 0.22 },
            { name: "iPad Air", price: 59000, margin: 0.18 },
            { name: "iPhone 15", price: 79000, margin: 0.20 },
            { name: "Dell Monitor 27\"", price: 18500, margin: 0.15 },
            { name: "Sony Headphones", price: 24900, margin: 0.25 }
        ],
        "Office Supplies": [
            { name: "Steelcase Chair", price: 42000, margin: 0.30 },
            { name: "Whiteboard Premium", price: 6500, margin: 0.45 },
            { name: "Desk Organizer Metal", price: 1200, margin: 0.50 },
            { name: "Logitech Keyboard", price: 3500, margin: 0.35 }
        ],
        "Furniture": [
            { name: "L-Shaped Desk", price: 28000, margin: 0.25 },
            { name: "Ergonomic Standing Desk", price: 35000, margin: 0.28 },
            { name: "Mesh Task Chair", price: 15000, margin: 0.32 },
            { name: "Modern Bookshelf", price: 9500, margin: 0.40 }
        ],
        "Software": [
            { name: "Office 365 License", price: 8500, margin: 0.85 },
            { name: "Cloud Storage 1TB", price: 2400, margin: 0.90 },
            { name: "Adobe Creative Cloud", price: 48000, margin: 0.70 },
            { name: "Norton Security Pack", price: 1800, margin: 0.80 }
        ],
        "Apparel": [
            { name: "Tech Hoodie", price: 3200, margin: 0.55 },
            { name: "Smart Polo Shirt", price: 1500, margin: 0.60 },
            { name: "Running Shoes", price: 7500, margin: 0.40 }
        ]
    };

    const regions = ["North", "South", "East", "West", "Central"];
    const salesReps = {
        "North": ["Kiran", "Amit"],
        "South": ["Ravi", "Deepa"],
        "East": ["Arun", "Sneha"],
        "West": ["Priya", "Vikram"],
        "Central": ["Rajesh", "Meera"]
    };

    const dataset = [];
    let count = 580;
    
    if (engine === 'mongodb') count = 420;
    else if (engine === 'sqlite') count = 310;
    else if (engine === 'mysql') count = 650;

    // Seeded random number generator to keep data consistent across loads
    let seed = 98765;
    function random() {
        let x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    }

    function getRandomItem(arr) {
        return arr[Math.floor(random() * arr.length)];
    }

    // Generate dates over 2024 and early 2025
    const startDate = new Date(2024, 0, 1).getTime();
    const endDate = new Date(2025, 4, 15).getTime(); // Up to May 2025

    for (let i = 0; i < count; i++) {
        const catKeys = Object.keys(categories);
        const category = getRandomItem(catKeys);
        const productObj = getRandomItem(categories[category]);
        
        const region = getRandomItem(regions);
        const salesRep = getRandomItem(salesReps[region]);
        
        // Random date
        const timestamp = startDate + random() * (endDate - startDate);
        const dateObj = new Date(timestamp);
        const yyyy = dateObj.getFullYear();
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const dateString = `${yyyy}-${mm}-${dd}`;
        
        // Quantity and Pricing
        const quantity = Math.floor(random() * 6) + 1;
        const unitPrice = productObj.price;
        const revenue = quantity * unitPrice;
        const profit = Math.round(revenue * productObj.margin);
        
        dataset.push({
            orderId: 5000 + i,
            date: dateString,
            product: productObj.name,
            category: category,
            region: region,
            salesRep: salesRep,
            quantity: quantity,
            unitPrice: unitPrice,
            revenue: revenue,
            profit: profit
        });
    }
    
    // Sort transactions by date ascending
    return dataset.sort((a, b) => new Date(a.date) - new Date(b.date));
}

