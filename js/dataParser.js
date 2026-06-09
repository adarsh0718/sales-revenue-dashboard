// Parser module for handling Excel (.xlsx, .xls) and CSV files using SheetJS (XLSX) and PapaParse.

/**
 * Parses an uploaded File object (Excel or CSV) and returns a promise resolving to standard normalized data format.
 * @param {File} file 
 * @returns {Promise<Array<Object>>}
 */
export function parseUploadedFile(file) {
    return new Promise((resolve, reject) => {
        const fileName = file.name.toLowerCase();
        
        if (fileName.endsWith('.csv')) {
            // Can use PapaParse or SheetJS. PapaParse is faster and handles raw CSV formatting quirks very well.
            if (typeof Papa !== 'undefined') {
                parseCSVWithPapa(file, resolve, reject);
            } else if (typeof XLSX !== 'undefined') {
                parseExcelWithSheetJS(file, resolve, reject);
            } else {
                reject(new Error("No parsing libraries available. Check CDN loads."));
            }
        } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
            if (typeof XLSX !== 'undefined') {
                parseExcelWithSheetJS(file, resolve, reject);
            } else {
                reject(new Error("SheetJS (XLSX) library not loaded. Cannot parse Excel files."));
            }
        } else {
            reject(new Error("Unsupported file format. Please upload a CSV or Excel (.xlsx, .xls) file."));
        }
    });
}

/**
 * CSV Parser using PapaParse
 */
function parseCSVWithPapa(file, resolve, reject) {
    Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: function(results) {
            if (results.errors && results.errors.length > 0 && results.data.length === 0) {
                reject(new Error(`CSV parsing errors: ${results.errors[0].message}`));
            } else {
                try {
                    const normalized = normalizeDataSchema(results.data);
                    resolve(normalized);
                } catch (err) {
                    reject(err);
                }
            }
        },
        error: function(err) {
            reject(err);
        }
    });
}

/**
 * Excel / CSV Parser using SheetJS
 */
function parseExcelWithSheetJS(file, resolve, reject) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array', cellDates: true });
            
            // Read first worksheet
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            
            // Convert to JSON row array
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
            
            if (jsonData.length === 0) {
                throw new Error("The uploaded spreadsheet is empty.");
            }
            
            const normalized = normalizeDataSchema(jsonData);
            resolve(normalized);
        } catch (err) {
            reject(err);
        }
    };
    reader.onerror = function() {
        reject(new Error("File reading error."));
    };
    reader.readAsArrayBuffer(file);
}

/**
 * Custom date parser that supports DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, and YYYY/MM/DD
 * @param {Any} val 
 * @returns {Date|null}
 */
function parseCustomDate(val) {
    if (!val) return null;
    if (val instanceof Date) return val;
    
    const str = String(val).trim();
    
    // 1. Try matching DD-MM-YYYY or DD/MM/YYYY
    const dmY = str.match(/^(\d{1,2})[\-\/](\d{1,2})[\-\/](\d{4})/);
    if (dmY) {
        const day = parseInt(dmY[1], 10);
        const month = parseInt(dmY[2], 10) - 1; // 0-indexed month
        const year = parseInt(dmY[3], 10);
        return new Date(year, month, day);
    }
    
    // 2. Try matching YYYY-MM-DD or YYYY/MM/DD
    const Ymd = str.match(/^(\d{4})[\-\/](\d{1,2})[\-\/](\d{1,2})/);
    if (Ymd) {
        const year = parseInt(Ymd[1], 10);
        const month = parseInt(Ymd[2], 10) - 1;
        const day = parseInt(Ymd[3], 10);
        return new Date(year, month, day);
    }
    
    // 3. Fallback to native parsing
    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
}

/**
 * Maps arbitrary column headers to the dashboard's unified schema using fuzzy matching.
 * Schema: { date, category, product, region, quantity, unitPrice, revenue, salesRep, profit }
 * @param {Array<Object>} rawRows 
 * @returns {Array<Object>}
 */
function normalizeDataSchema(rawRows) {
    if (!rawRows || rawRows.length === 0) {
        throw new Error("No data found to process.");
    }
    
    // Find the keys of the first row
    const sampleRow = rawRows[0];
    const keys = Object.keys(sampleRow);
    
    // Map of standard fields to possible user-defined column names (fuzzy matching lists)
    const headerMappings = {
        date: ['date', 'transaction date', 'sale date', 'order date', 'time', 'timestamp'],
        category: ['category', 'product category', 'dept', 'department', 'type', 'group'],
        product: ['product', 'product name', 'item', 'item name', 'sku', 'description'],
        region: ['region', 'country', 'state', 'location', 'city', 'market', 'territory'],
        quantity: ['quantity', 'qty', 'count', 'units', 'volume', 'amount bought'],
        unitPrice: ['unit price', 'price', 'unit_price', 'item price', 'rate', 'cost'],
        revenue: ['total price', 'revenue', 'sales', 'total sales', 'total amount', 'sale amount', 'turnover', 'amount'],
        salesRep: ['sales representative', 'sales rep', 'salesman', 'salesperson', 'sales person', 'seller', 'agent', 'employee', 'representative', 'customer', 'customer id', 'client'],
        profit: ['profit', 'margin', 'earnings', 'net', 'net profit', 'gain']
    };
    
    // Determine the column map
    const columnMap = {};
    
    for (const [standardField, aliases] of Object.entries(headerMappings)) {
        // Find if any key matches the alias list
        const matchedKey = keys.find(k => {
            const normalizedKey = k.toLowerCase().replace(/[\s_\-]/g, '');
            return aliases.some(alias => {
                const normalizedAlias = alias.toLowerCase().replace(/[\s_\-]/g, '');
                return normalizedKey === normalizedAlias || normalizedKey.includes(normalizedAlias);
            });
        });
        
        if (matchedKey) {
            columnMap[standardField] = matchedKey;
        }
    }
    
    // Essential validations: we need at least Date, Revenue, and some item details
    if (!columnMap.date) {
        throw new Error("Could not find a 'Date' column in your data. Ensure you have a column named Date, Order Date, or Sale Date.");
    }
    if (!columnMap.revenue && !(columnMap.quantity && columnMap.unitPrice)) {
        throw new Error("Could not find sales/revenue values. Make sure you have a 'Total Price', 'Revenue', or 'Quantity' and 'Unit Price' column.");
    }
    
    // Process and cast each row
    const normalizedData = rawRows.map((row, index) => {
        try {
            // Parse Date
            const dateObj = parseCustomDate(row[columnMap.date]);
            let dateString = "";
            if (dateObj) {
                const yyyy = dateObj.getFullYear();
                const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
                const dd = String(dateObj.getDate()).padStart(2, '0');
                dateString = `${yyyy}-${mm}-${dd}`;
            }
            
            // Parse numbers
            const quantityVal = columnMap.quantity ? parseFloat(row[columnMap.quantity]) : 1;
            const quantity = isNaN(quantityVal) ? 1 : Math.round(quantityVal);
            
            let unitPrice = columnMap.unitPrice ? parseFloat(row[columnMap.unitPrice]) : 0;
            unitPrice = isNaN(unitPrice) ? 0 : unitPrice;
            
            let revenue = columnMap.revenue ? parseFloat(row[columnMap.revenue]) : 0;
            
            // Fallbacks
            if (isNaN(revenue) || revenue === 0) {
                revenue = quantity * unitPrice;
            }
            if (unitPrice === 0 && quantity > 0) {
                unitPrice = Number((revenue / quantity).toFixed(2));
            }
            
            // Profit fallback (default to 20% of revenue if not provided)
            let profit = columnMap.profit ? parseFloat(row[columnMap.profit]) : 0;
            if (isNaN(profit) || !columnMap.profit) {
                profit = Number((revenue * 0.20).toFixed(2)); // Default to 20% profit margin
            }
            
            return {
                date: dateString || new Date().toISOString().split('T')[0], // Fallback to today if parsing completely failed
                category: String(row[columnMap.category] || 'General').trim(),
                product: String(row[columnMap.product] || 'Unknown Product').trim(),
                region: String(row[columnMap.region] || 'Global').trim(),
                quantity: quantity,
                unitPrice: Number(unitPrice.toFixed(2)),
                revenue: Number(revenue.toFixed(2)),
                salesRep: String(row[columnMap.salesRep] || 'N/A').trim(),
                profit: Number(profit.toFixed(2))
            };
        } catch (e) {
            console.error(`Row ${index + 2} skipped or modified due to parsing error:`, e);
            return null;
        }
    }).filter(row => row !== null);
    
    // Final check
    if (normalizedData.length === 0) {
        throw new Error("No valid records could be parsed. Check column formats.");
    }
    
    // Sort transactions by date ascending
    return normalizedData.sort((a, b) => new Date(a.date) - new Date(b.date));
}
