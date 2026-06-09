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
