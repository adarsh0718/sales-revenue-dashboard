// Charts module for initializing and updating ApexCharts instances on the dashboard.

// Keep track of chart instances
const charts = {
    revenueTrend: null,
    categoryDonut: null,
    productBar: null,
    regionColumn: null,
    comparisonBar: null
};

// Global chart styles and themes
const chartTheme = {
    theme: {
        mode: 'dark',
        palette: 'palette1'
    },
    grid: {
        borderColor: 'rgba(255, 255, 255, 0.05)',
        strokeDashArray: 4
    },
    tooltip: {
        theme: 'dark',
        x: { show: true },
        y: {
            formatter: function(val) {
                return `₹${val.toLocaleString('en-IN')}`;
            }
        }
    },
    colors: ['#00d4ff', '#7c3aed', '#10b981', '#f59e0b', '#ec4899', '#3b82f6']
};

/**
 * Initializes all charts with dummy/empty datasets and returns the instances map
 */
export function initCharts() {
    // 1. Revenue Trend Chart (Area Chart)
    const trendOptions = {
        chart: {
            type: 'area',
            height: 320,
            background: 'transparent',
            toolbar: { show: true, tools: { download: true, zoom: true, pan: true, reset: true } },
            foreColor: '#94a3b8'
        },
        stroke: { curve: 'smooth', width: 3 },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.45,
                opacityTo: 0.05,
                stops: [0, 90, 100]
            }
        },
        dataLabels: { enabled: false },
        series: [],
        xaxis: {
            type: 'category',
            labels: { style: { colors: '#94a3b8' } },
            axisBorder: { color: 'rgba(255,255,255,0.05)' },
            axisTicks: { color: 'rgba(255,255,255,0.05)' }
        },
        yaxis: {
            labels: {
                style: { colors: '#94a3b8' },
                formatter: val => `₹${Math.round(val).toLocaleString('en-IN')}`
            }
        },
        grid: chartTheme.grid,
        tooltip: chartTheme.tooltip,
        colors: [chartTheme.colors[0]], // Blue
        noData: {
            text: 'Loading Data...',
            style: { color: '#94a3b8', fontSize: '14px', fontFamily: 'Inter' }
        }
    };
    charts.revenueTrend = new ApexCharts(document.querySelector("#chart-revenue-trend"), trendOptions);
    charts.revenueTrend.render();

    // 2. Sales by Category Chart (Donut Chart)
    const donutOptions = {
        chart: {
            type: 'donut',
            height: 320,
            background: 'transparent',
            foreColor: '#94a3b8',
            events: {
                dataPointSelection: function(event, chartContext, config) {
                    // Click segment to filter dashboard!
                    const categorySelected = chartContext.w.config.labels[config.dataPointIndex];
                    // Dispatch custom event to notify main orchestrator
                    const customEvent = new CustomEvent('category-chart-click', { detail: categorySelected });
                    window.dispatchEvent(customEvent);
                }
            }
        },
        series: [],
        labels: [],
        colors: chartTheme.colors,
        legend: {
            position: 'bottom',
            labels: { colors: '#94a3b8' }
        },
        plotOptions: {
            pie: {
                donut: {
                    size: '70%',
                    labels: {
                        show: true,
                        name: { show: true, color: '#94a3b8', fontSize: '14px' },
                        value: {
                            show: true,
                            color: '#f8fafc',
                            fontSize: '20px',
                            fontWeight: '600',
                            formatter: val => `₹${Number(val).toLocaleString('en-IN')}`
                        },
                        total: {
                            show: true,
                            color: '#94a3b8',
                            label: 'Total Sales',
                            formatter: function (w) {
                                const sum = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                return `₹${sum.toLocaleString('en-IN')}`;
                            }
                        }
                    }
                }
            }
        },
        stroke: { show: true, width: 2, colors: ['#0f0e1d'] },
        tooltip: {
            theme: 'dark',
            y: {
                formatter: val => `₹${val.toLocaleString('en-IN')}`
            }
        },
        noData: {
            text: 'Loading Data...',
            style: { color: '#94a3b8', fontSize: '14px', fontFamily: 'Inter' }
        }
    };
    charts.categoryDonut = new ApexCharts(document.querySelector("#chart-category-donut"), donutOptions);
    charts.categoryDonut.render();

    // 3. Top 10 Products Chart (Horizontal Bar Chart)
    const productOptions = {
        chart: {
            type: 'bar',
            height: 320,
            background: 'transparent',
            foreColor: '#94a3b8',
            toolbar: { show: false }
        },
        plotOptions: {
            bar: {
                borderRadius: 4,
                horizontal: true,
                distributed: true,
                barHeight: '75%',
                dataLabels: { position: 'end' }
            }
        },
        colors: chartTheme.colors,
        dataLabels: {
            enabled: true,
            textAnchor: 'end',
            formatter: val => `₹${Math.round(val).toLocaleString('en-IN')}`,
            style: { colors: ['#f8fafc'], fontWeight: '500' }
        },
        series: [{ data: [] }],
        xaxis: {
            categories: [],
            labels: {
                style: { colors: '#94a3b8' },
                formatter: val => `₹${Math.round(val).toLocaleString('en-IN')}`
            },
            axisBorder: { color: 'rgba(255,255,255,0.05)' }
        },
        yaxis: {
            labels: { style: { colors: '#94a3b8', fontSize: '11px' } }
        },
        grid: chartTheme.grid,
        legend: { show: false },
        tooltip: chartTheme.tooltip,
        noData: {
            text: 'Loading Data...',
            style: { color: '#94a3b8', fontSize: '14px', fontFamily: 'Inter' }
        }
    };
    charts.productBar = new ApexCharts(document.querySelector("#chart-top-products"), productOptions);
    charts.productBar.render();

    // 4. Revenue by Region Chart (Column Chart)
    const regionOptions = {
        chart: {
            type: 'bar',
            height: 320,
            background: 'transparent',
            foreColor: '#94a3b8',
            toolbar: { show: false }
        },
        plotOptions: {
            bar: {
                borderRadius: 4,
                columnWidth: '55%',
                distributed: true
            }
        },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
        series: [{ data: [] }],
        xaxis: {
            categories: [],
            labels: { style: { colors: '#94a3b8' } },
            axisBorder: { color: 'rgba(255,255,255,0.05)' }
        },
        yaxis: {
            labels: {
                style: { colors: '#94a3b8' },
                formatter: val => `₹${Math.round(val).toLocaleString('en-IN')}`
            }
        },
        grid: chartTheme.grid,
        legend: { show: false },
        tooltip: chartTheme.tooltip,
        noData: {
            text: 'Loading Data...',
            style: { color: '#94a3b8', fontSize: '14px', fontFamily: 'Inter' }
        }
    };
    charts.regionColumn = new ApexCharts(document.querySelector("#chart-revenue-region"), regionOptions);
    charts.regionColumn.render();

    // 5. Monthly Comparison Chart (Grouped Bar Chart)
    const comparisonOptions = {
        chart: {
            type: 'bar',
            height: 320,
            background: 'transparent',
            foreColor: '#94a3b8',
            toolbar: { show: false }
        },
        plotOptions: {
            bar: {
                borderRadius: 4,
                columnWidth: '60%'
            }
        },
        stroke: { show: true, width: 2, colors: ['transparent'] },
        colors: ['#00d4ff', 'rgba(255,255,255,0.15)'],
        series: [],
        xaxis: {
            categories: [],
            labels: { style: { colors: '#94a3b8' } },
            axisBorder: { color: 'rgba(255,255,255,0.05)' }
        },
        yaxis: {
            labels: {
                style: { colors: '#94a3b8' },
                formatter: val => `₹${Math.round(val).toLocaleString('en-IN')}`
            }
        },
        legend: {
            position: 'top',
            horizontalAlign: 'right',
            labels: { colors: '#94a3b8' }
        },
        grid: chartTheme.grid,
        tooltip: chartTheme.tooltip,
        noData: {
            text: 'Loading Data...',
            style: { color: '#94a3b8', fontSize: '14px', fontFamily: 'Inter' }
        }
    };
    charts.comparisonBar = new ApexCharts(document.querySelector("#chart-monthly-comparison"), comparisonOptions);
    charts.comparisonBar.render();

    return charts;
}

/**
 * Updates all charts with current computed values from store
 * @param {Object} state - The dataStore state
 */
export function updateChartsData(storeInstance) {
    // 1. Update Revenue Trend Chart
    const trendData = storeInstance.getRevenueTrend();
    if (charts.revenueTrend) {
        charts.revenueTrend.updateSeries([{
            name: 'Revenue',
            data: trendData.revenue
        }], true);
        charts.revenueTrend.updateOptions({
            xaxis: { categories: trendData.labels }
        });
    }

    // 2. Update Category Donut Chart
    const categoryData = storeInstance.getCategoryBreakdown();
    if (charts.categoryDonut) {
        charts.categoryDonut.updateSeries(categoryData.series);
        charts.categoryDonut.updateOptions({
            labels: categoryData.labels
        });
    }

    // 3. Update Product Performance Chart
    const productData = storeInstance.getProductPerformance();
    if (charts.productBar) {
        charts.productBar.updateSeries([{
            name: 'Revenue',
            data: productData.series
        }]);
        charts.productBar.updateOptions({
            xaxis: { categories: productData.labels }
        });
    }

    // 4. Update Region Breakdown Chart
    const regionData = storeInstance.getRegionBreakdown();
    if (charts.regionColumn) {
        charts.regionColumn.updateSeries([{
            name: 'Revenue',
            data: regionData.series
        }]);
        charts.regionColumn.updateOptions({
            xaxis: { categories: regionData.labels }
        });
    }

    // 5. Update Monthly Comparison Chart
    const compData = storeInstance.getMonthlyComparison();
    if (charts.comparisonBar) {
        charts.comparisonBar.updateSeries([
            { name: compData.years[0], data: compData.current },
            { name: compData.years[1], data: compData.previous }
        ]);
        charts.comparisonBar.updateOptions({
            xaxis: { categories: compData.labels }
        });
    }
}
