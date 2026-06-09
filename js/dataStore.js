// Centralized Data Store for managing dashboard state, filtering, and metric aggregations.

class DataStore {
    constructor() {
        this.state = {
            rawData: [],
            filteredData: [],
            filters: {
                categories: [], // Empty means all selected
                products: [],   // Empty means all selected
                regions: [],    // Empty means all selected
                dateRange: null, // [startDate, endDate]
                searchQuery: ""
            }
        };
        this.listeners = [];
    }

    /**
     * Set the main dataset and re-run filters.
     * @param {Array<Object>} data 
     */
    setData(data) {
        this.state.rawData = data;
        // Reset filters when new data is imported
        this.state.filters = {
            categories: [],
            products: [],
            regions: [],
            dateRange: this.getDefaultDateRange(data),
            searchQuery: ""
        };
        this.applyFilters();
    }

    /**
     * Get start and end date of the entire dataset
     */
    getDefaultDateRange(data) {
        if (!data || data.length === 0) return null;
        const start = new Date(data[0].date);
        const end = new Date(data[data.length - 1].date);
        return [start, end];
    }

    /**
     * Update filter criteria
     * @param {String} filterType - 'categories', 'products', 'regions', 'dateRange', 'searchQuery'
     * @param {Any} value 
     */
    setFilter(filterType, value) {
        this.state.filters[filterType] = value;
        // If categories filter changes, reset product filters to prevent invalid products from being selected
        if (filterType === 'categories') {
            this.state.filters.products = [];
        }
        this.applyFilters();
    }

    /**
     * Clear all filters back to default
     */
    resetFilters() {
        this.state.filters = {
            categories: [],
            products: [],
            regions: [],
            dateRange: this.getDefaultDateRange(this.state.rawData),
            searchQuery: ""
        };
        this.applyFilters();
    }

    /**
     * Apply filter criteria to rawData and populate filteredData
     */
    applyFilters() {
        const { rawData, filters } = this.state;
        
        if (!rawData || rawData.length === 0) {
            this.state.filteredData = [];
            this.notify();
            return;
        }

        let result = [...rawData];

        // 1. Apply Date Range Filter
        if (filters.dateRange && filters.dateRange.length === 2) {
            const [start, end] = filters.dateRange.map(d => new Date(d));
            // Set times to cover full day bounds
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            
            result = result.filter(item => {
                const itemDate = new Date(item.date);
                return itemDate >= start && itemDate <= end;
            });
        }

        // 2. Apply Category Filter
        if (filters.categories && filters.categories.length > 0) {
            result = result.filter(item => filters.categories.includes(item.category));
        }

        // 3. Apply Product Filter
        if (filters.products && filters.products.length > 0) {
            result = result.filter(item => filters.products.includes(item.product));
        }

        // 4. Apply Region Filter
        if (filters.regions && filters.regions.length > 0) {
            result = result.filter(item => filters.regions.includes(item.region));
        }

        // 5. Apply Search query filter (matches category, product, region, salesRep)
        if (filters.searchQuery && filters.searchQuery.trim() !== "") {
            const query = filters.searchQuery.toLowerCase().trim();
            result = result.filter(item => {
                return item.product.toLowerCase().includes(query) ||
                       item.category.toLowerCase().includes(query) ||
                       item.region.toLowerCase().includes(query) ||
                       (item.salesRep && item.salesRep.toLowerCase().includes(query));
            });
        }

        this.state.filteredData = result;
        this.notify();
    }

    /**
     * Pub/sub subscription model
     */
    subscribe(callback) {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    notify() {
        this.listeners.forEach(callback => callback(this.state));
    }

    // --- AGGREGATIONS & METRICS ---

    /**
     * Returns unique values in rawData for populating filters dropdowns
     */
    getUniqueMetadata() {
        const categories = new Set();
        const products = new Set();
        const regions = new Set();
        
        // Product mappings by category for cascading dropdowns
        const categoryProductMap = {};

        this.state.rawData.forEach(item => {
            categories.add(item.category);
            products.add(item.product);
            regions.add(item.region);
            
            if (!categoryProductMap[item.category]) {
                categoryProductMap[item.category] = new Set();
            }
            categoryProductMap[item.category].add(item.product);
        });

        // Convert sets to sorted arrays
        return {
            categories: Array.from(categories).sort(),
            products: Array.from(products).sort(),
            regions: Array.from(regions).sort(),
            categoryProductMap: Object.keys(categoryProductMap).reduce((acc, cat) => {
                acc[cat] = Array.from(categoryProductMap[cat]).sort();
                return acc;
            }, {})
        };
    }

    /**
     * Compute KPIs for the filtered dataset
     */
    getKPIs() {
        const data = this.state.filteredData;
        if (data.length === 0) {
            return {
                revenue: 0,
                orders: 0,
                aov: 0,
                topProduct: "N/A",
                growth: 0,
                growthDirection: "up",
                profit: 0,
                margin: 0
            };
        }

        // 1. Basic sums
        const revenue = data.reduce((sum, item) => sum + item.revenue, 0);
        const profit = data.reduce((sum, item) => sum + (item.profit || 0), 0);
        const orders = data.length;
        const aov = orders > 0 ? revenue / orders : 0;
        
        // Profit margin percentage
        const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

        // 2. Top Product
        const productSales = {};
        data.forEach(item => {
            productSales[item.product] = (productSales[item.product] || 0) + item.revenue;
        });
        let topProduct = "N/A";
        let maxVal = -1;
        for (const [prod, rev] of Object.entries(productSales)) {
            if (rev > maxVal) {
                maxVal = rev;
                topProduct = prod;
            }
        }

        // 3. Growth calculations: Split active dataset in half by date sequence and compare
        let growth = 0;
        let growthDirection = "up";
        
        if (data.length >= 2) {
            const midIndex = Math.floor(data.length / 2);
            const firstHalf = data.slice(0, midIndex);
            const secondHalf = data.slice(midIndex);
            
            const firstHalfRev = firstHalf.reduce((sum, item) => sum + item.revenue, 0);
            const secondHalfRev = secondHalf.reduce((sum, item) => sum + item.revenue, 0);
            
            if (firstHalfRev > 0) {
                growth = ((secondHalfRev - firstHalfRev) / firstHalfRev) * 100;
                growthDirection = growth >= 0 ? "up" : "down";
                growth = Math.abs(growth);
            }
        }

        return {
            revenue,
            orders,
            aov,
            topProduct,
            growth,
            growthDirection,
            profit,
            margin
        };
    }

    /**
     * Get monthly trend data for Area Chart
     */
    getRevenueTrend() {
        const data = this.state.filteredData;
        const trends = {};
        
        // Group by Month (YYYY-MM)
        data.forEach(item => {
            const dateObj = new Date(item.date);
            const key = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
            if (!trends[key]) {
                trends[key] = { revenue: 0, orders: 0 };
            }
            trends[key].revenue += item.revenue;
            trends[key].orders += item.quantity;
        });

        // Convert to sorted arrays
        const categories = Object.keys(trends).sort();
        const revenueSeries = categories.map(month => Number(trends[month].revenue.toFixed(2)));
        const ordersSeries = categories.map(month => trends[month].orders);

        // Format keys for display, e.g. "2024-01" -> "Jan '24"
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const formattedLabels = categories.map(monthStr => {
            const [year, month] = monthStr.split('-');
            const mName = monthNames[parseInt(month) - 1];
            const yShort = year.substring(2);
            return `${mName} '${yShort}`;
        });

        return {
            labels: formattedLabels,
            revenue: revenueSeries,
            orders: ordersSeries
        };
    }

    /**
     * Get Category breakdown for Donut Chart
     */
    getCategoryBreakdown() {
        const data = this.state.filteredData;
        const categories = {};
        
        data.forEach(item => {
            categories[item.category] = (categories[item.category] || 0) + item.revenue;
        });

        const labels = Object.keys(categories).sort((a,b) => categories[b] - categories[a]);
        const series = labels.map(cat => Number(categories[cat].toFixed(2)));

        return { labels, series };
    }

    /**
     * Get Top N products for Horizontal Bar Chart
     */
    getProductPerformance(limit = 10) {
        const data = this.state.filteredData;
        const products = {};
        
        data.forEach(item => {
            products[item.product] = (products[item.product] || 0) + item.revenue;
        });

        // Sort products descending by revenue
        const sortedProducts = Object.entries(products)
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit);

        const labels = sortedProducts.map(entry => entry[0]);
        const series = sortedProducts.map(entry => Number(entry[1].toFixed(2)));

        return { labels, series };
    }

    /**
     * Get Regional breakdown for Bar Chart
     */
    getRegionBreakdown() {
        const data = this.state.filteredData;
        const regions = {};
        
        data.forEach(item => {
            regions[item.region] = (regions[item.region] || 0) + item.revenue;
        });

        const labels = Object.keys(regions).sort((a,b) => regions[b] - regions[a]);
        const series = labels.map(reg => Number(regions[reg].toFixed(2)));

        return { labels, series };
    }

    /**
     * Get year-over-year monthly comparison (latest year vs previous year in dataset)
     */
    getMonthlyComparison() {
        const data = this.state.filteredData;
        
        // Find distinct years in data
        const years = Array.from(new Set(data.map(item => new Date(item.date).getFullYear()))).sort();
        
        if (years.length === 0) {
            return {
                years: ["Current Year", "Previous Year"],
                current: Array(12).fill(0),
                previous: Array(12).fill(0),
                labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
            };
        }

        const currentYear = years[years.length - 1];
        const previousYear = years.length >= 2 ? years[years.length - 2] : null;

        // Array of 12 elements (Jan = index 0 to Dec = index 11)
        const monthsData = Array(12).fill(null).map(() => ({ current: 0, previous: 0 }));

        data.forEach(item => {
            const dateObj = new Date(item.date);
            const itemYear = dateObj.getFullYear();
            const itemMonth = dateObj.getMonth();

            if (itemYear === currentYear) {
                monthsData[itemMonth].current += item.revenue;
            } else if (previousYear && itemYear === previousYear) {
                monthsData[itemMonth].previous += item.revenue;
            }
        });

        // Round values
        const currentSeries = monthsData.map(d => Number(d.current.toFixed(2)));
        const previousSeries = monthsData.map(d => Number(d.previous.toFixed(2)));
        const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        return {
            years: [String(currentYear), previousYear ? String(previousYear) : "Previous Year (N/A)"],
            current: currentSeries,
            previous: previousSeries,
            labels
        };
    }
}

export const dataStore = new DataStore();
export default dataStore;
