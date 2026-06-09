// Renders KPI cards with counting animations and embeds mini-sparkline charts using ApexCharts.

// Helper function to format currency
function formatCurrency(val) {
    if (val >= 10000000) { // 1 Crore
        return `₹${(val / 10000000).toFixed(2)} Cr`;
    } else if (val >= 100000) { // 1 Lakh
        return `₹${(val / 100000).toFixed(2)} Lakh`;
    }
    return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

// Helper to format general integers with commas
function formatInteger(val) {
    return Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\n))/g, ",");
}

/**
 * Animated number counter from start to end value
 * @param {HTMLElement} element - The DOM element to update
 * @param {Number} endValue - Target value
 * @param {Function} formatter - Function to format current value
 * @param {Number} duration - Animation duration in ms
 */
function animateCount(element, endValue, formatter, duration = 1000) {
    if (isNaN(endValue)) {
        element.textContent = endValue;
        return;
    }

    let startTimestamp = null;
    const startValue = 0;
    
    // Clear any previous animation frames by storing request ID on the element
    if (element.dataset.animId) {
        cancelAnimationFrame(parseInt(element.dataset.animId));
    }

    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Easing out quadratic
        const easeProgress = progress * (2 - progress);
        const currentValue = startValue + easeProgress * (endValue - startValue);
        
        element.textContent = formatter(currentValue);
        
        if (progress < 1) {
            element.dataset.animId = requestAnimationFrame(step);
        } else {
            element.textContent = formatter(endValue);
            delete element.dataset.animId;
        }
    };
    
    element.dataset.animId = requestAnimationFrame(step);
}

// Keep track of sparkline chart instances to destroy/update them
const sparklineInstances = {};

/**
 * Renders or updates a mini sparkline chart in a KPI card
 * @param {String} cardId 
 * @param {Array<Number>} dataPoints 
 * @param {String} color 
 */
function renderSparkline(cardId, dataPoints, color) {
    const container = document.querySelector(`#sparkline-${cardId}`);
    if (!container) return;

    // If there's an existing chart instance, destroy it
    if (sparklineInstances[cardId]) {
        sparklineInstances[cardId].destroy();
    }

    // Default configuration for a sparkline
    const options = {
        chart: {
            type: 'area',
            height: 35,
            sparkline: {
                enabled: true
            },
            animations: {
                enabled: true,
                easing: 'easeinout',
                speed: 800
            }
        },
        stroke: {
            curve: 'smooth',
            width: 1.5,
            colors: [color]
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.3,
                opacityTo: 0.05,
                stops: [0, 90, 100]
            }
        },
        series: [{
            name: 'Trend',
            data: dataPoints.slice(-10) // show last 10 points
        }],
        colors: [color],
        tooltip: {
            enabled: false
        }
    };

    const chart = new ApexCharts(container, options);
    chart.render();
    sparklineInstances[cardId] = chart;
}

/**
 * Generate historical sparkline data points from filtered dataset
 * @param {Array<Object>} filteredData 
 * @param {String} metric - 'revenue' or 'orders' or 'aov' or 'profit'
 * @returns {Array<Number>}
 */
function getSparklinePoints(filteredData, metric) {
    if (!filteredData || filteredData.length === 0) {
        return Array(10).fill(0);
    }
    
    // Group transactions by date, take last 10 dates
    const dateGroups = {};
    filteredData.forEach(item => {
        dateGroups[item.date] = dateGroups[item.date] || { revenue: 0, profit: 0, orders: 0 };
        dateGroups[item.date].revenue += item.revenue;
        dateGroups[item.date].profit += (item.profit || 0);
        dateGroups[item.date].orders += 1;
    });

    const sortedDates = Object.keys(dateGroups).sort();
    
    return sortedDates.map(date => {
        const group = dateGroups[date];
        if (metric === 'revenue') return group.revenue;
        if (metric === 'profit') return group.profit;
        if (metric === 'orders') return group.orders;
        if (metric === 'aov') return group.orders > 0 ? group.revenue / group.orders : 0;
        return 0;
    });
}

/**
 * Main function to update all KPI cards based on store state
 * @param {Object} state - The dataStore state
 */
export function updateKPICards(state) {
    const { filteredData } = state;
    
    const data = filteredData;
    if (!data) return;

    // Sum Calculations
    const revenue = data.reduce((sum, item) => sum + item.revenue, 0);
    const profit = data.reduce((sum, item) => sum + (item.profit || 0), 0);
    const orders = data.length;
    const aov = orders > 0 ? revenue / orders : 0;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

    // Top Product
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

    // Update DOM elements with counting animations
    
    // 1. Total Revenue Card
    const revEl = document.querySelector('#kpi-val-revenue');
    if (revEl) animateCount(revEl, revenue, formatCurrency);
    
    // 2. Total Profit Card
    const profitEl = document.querySelector('#kpi-val-profit');
    if (profitEl) animateCount(profitEl, profit, formatCurrency);
    
    // 3. Profit Margin Card
    const marginEl = document.querySelector('#kpi-val-margin');
    if (marginEl) animateCount(marginEl, margin, (val) => `${val.toFixed(1)}%`);

    // 4. Total Orders Card
    const ordEl = document.querySelector('#kpi-val-orders');
    if (ordEl) animateCount(ordEl, orders, formatInteger);
    
    // 5. Average Order Value Card
    const aovEl = document.querySelector('#kpi-val-aov');
    if (aovEl) animateCount(aovEl, aov, formatCurrency);

    // 6. Top Product Card (Not numeric counting, just text update)
    const prodEl = document.querySelector('#kpi-val-top-product');
    if (prodEl) {
        prodEl.textContent = topProduct;
        // Adjust font size dynamically if product name is too long
        if (topProduct.length > 18) {
            prodEl.style.fontSize = '1.15rem';
        } else {
            prodEl.style.fontSize = '1.4rem';
        }
    }

    // Render Sparklines inside cards
    const revPoints = getSparklinePoints(data, 'revenue');
    const profitPoints = getSparklinePoints(data, 'profit');
    const ordPoints = getSparklinePoints(data, 'orders');
    const aovPoints = getSparklinePoints(data, 'aov');
    
    renderSparkline('revenue', revPoints, '#00d4ff'); // blue
    renderSparkline('profit', profitPoints, '#10b981');  // emerald
    renderSparkline('orders', ordPoints, '#a855f7');   // purple
    renderSparkline('aov', aovPoints, '#f59e0b');      // amber
}
