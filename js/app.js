// Main orchestration file to wire up DataStore, File Uploads, Table pagination/sorting, and View rendering.

import { dataStore } from './dataStore.js';
import { sampleData, generateDatabaseData } from './sampleData.js';
import { parseUploadedFile } from './dataParser.js';
import { initFiltersUI, updateFilterPills } from './filters.js';
import { initCharts, updateChartsData } from './charts.js';
import { updateKPICards } from './kpiCards.js';

// Table pagination and sorting states
let tableState = {
    currentPage: 1,
    pageSize: 8,
    sortColumn: 'date',
    sortOrder: 'asc', // 'asc' or 'desc'
    searchQuery: ''
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize UI component styles and hooks
    initUploadHandlers();
    initDatabaseModalHandlers();
    
    // 2. Load the initial sample data into the store
    dataStore.setData(sampleData);
    
    // 3. Initialize layout parts
    initFiltersUI();
    initCharts();
    
    // 4. Set up Table Event Listeners
    initTableListeners();

    // 5. Subscribe components to Store updates
    dataStore.subscribe((state) => {
        // Reset current page when filters change to avoid empty pages
        tableState.currentPage = 1;
        
        // Update views
        updateKPICards(state);
        updateChartsData(dataStore);
        renderTable(state.filteredData);
    });

    // 6. Connect category segment selection on Donut chart to filters
    window.addEventListener('category-chart-click', (e) => {
        const category = e.detail;
        const currentSelected = [...dataStore.state.filters.categories];
        
        if (currentSelected.includes(category)) {
            // Remove if already selected
            const index = currentSelected.indexOf(category);
            currentSelected.splice(index, 1);
        } else {
            // Add if not selected
            currentSelected.push(category);
        }
        
        // Update filter store
        dataStore.setFilter('categories', currentSelected);
        
        // Update dropdown checkbox UI checkstate
        const checkbox = document.querySelector(`input[value="${category}"][id^="chk-categories"]`);
        if (checkbox) checkbox.checked = currentSelected.includes(category);
        
        // Update trigger text
        const trigger = document.querySelector('#filter-category .select-trigger');
        if (trigger) {
            if (currentSelected.length === 0) {
                trigger.textContent = "All Categories";
            } else if (currentSelected.length === 1) {
                trigger.textContent = currentSelected[0];
            } else {
                trigger.textContent = `${currentSelected.length} Selected`;
            }
        }

        // Trigger cascade to product selector
        window.dispatchEvent(new CustomEvent('categories-filter-changed'));
        
        // Update UI filter pills
        updateFilterPills();
    });

    // Trigger initial render manually by dispatching event or running applyFilters once
    dataStore.applyFilters();
    updateFilterPills();
});

/**
 * Hook up Drag-and-drop or file selector uploads
 */
function initUploadHandlers() {
    const dropZone = document.querySelector('#drop-zone');
    const fileInput = document.querySelector('#file-input');
    
    if (!dropZone || !fileInput) return;

    // Trigger click on input when clicking zone
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File change handler
    fileInput.addEventListener('change', async (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });

    // Drag-over styling
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });
}

/**
 * Handle files after drop or selection
 */
async function handleFileUpload(file) {
    const uploadText = document.querySelector('#drop-zone .upload-text');
    const originalText = uploadText.innerHTML;
    
    try {
        uploadText.innerHTML = "⚡ Parsing data file...";
        
        // Parse raw records
        const data = await parseUploadedFile(file);
        
        // Save to dataStore
        dataStore.setData(data);
        
        // Reinitialize the Filter UI lists based on new columns
        initFiltersUI();
        updateFilterPills();
        
        uploadText.innerHTML = `🎉 Successfully loaded <b>${data.length}</b> records!`;
        setTimeout(() => {
            uploadText.innerHTML = originalText;
        }, 4000);
        
    } catch (err) {
        console.error(err);
        uploadText.innerHTML = `❌ Error: ${err.message}`;
        setTimeout(() => {
            uploadText.innerHTML = originalText;
        }, 5000);
    }
}

/**
 * Hook up Table Pagination, Search, and Header Sorting interactions
 */
function initTableListeners() {
    const searchInput = document.querySelector('#table-search-input');
    const btnPrev = document.querySelector('#btn-prev-page');
    const btnNext = document.querySelector('#btn-next-page');
    
    // Quick search within table
    if (searchInput) {
        let debounceTimer = null;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                tableState.searchQuery = e.target.value.toLowerCase().trim();
                tableState.currentPage = 1;
                renderTable(dataStore.state.filteredData);
            }, 200);
        });
    }

    // Pagination controls
    if (btnPrev) {
        btnPrev.addEventListener('click', () => {
            if (tableState.currentPage > 1) {
                tableState.currentPage--;
                renderTable(dataStore.state.filteredData);
            }
        });
    }

    if (btnNext) {
        btnNext.addEventListener('click', () => {
            const dataLength = getProcessedTableData(dataStore.state.filteredData).length;
            const maxPage = Math.ceil(dataLength / tableState.pageSize);
            if (tableState.currentPage < maxPage) {
                tableState.currentPage++;
                renderTable(dataStore.state.filteredData);
            }
        });
    }

    // Header sort clicks
    document.querySelectorAll('#transactions-table th').forEach(th => {
        th.addEventListener('click', () => {
            const column = th.dataset.column;
            if (!column) return;
            
            if (tableState.sortColumn === column) {
                tableState.sortOrder = tableState.sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                tableState.sortColumn = column;
                tableState.sortOrder = 'asc';
            }
            
            // Render table header arrows
            document.querySelectorAll('#transactions-table th').forEach(header => {
                header.classList.remove('sort-asc', 'sort-desc');
            });
            th.classList.add(tableState.sortOrder === 'asc' ? 'sort-asc' : 'sort-desc');

            renderTable(dataStore.state.filteredData);
        });
    });
}

/**
 * Helper to filter and sort rows locally before rendering in table
 */
function getProcessedTableData(rawData) {
    let result = [...rawData];

    // Apply quick table-specific search query if active
    if (tableState.searchQuery !== "") {
        result = result.filter(item => {
            return item.product.toLowerCase().includes(tableState.searchQuery) ||
                   item.category.toLowerCase().includes(tableState.searchQuery) ||
                   item.region.toLowerCase().includes(tableState.searchQuery) ||
                   (item.salesRep && item.salesRep.toLowerCase().includes(tableState.searchQuery));
        });
    }

    // Sort column
    const col = tableState.sortColumn;
    const isAsc = tableState.sortOrder === 'asc' ? 1 : -1;
    
    result.sort((a, b) => {
        let valA = a[col];
        let valB = b[col];

        if (col === 'date') {
            return (new Date(valA) - new Date(valB)) * isAsc;
        }
        
        if (typeof valA === 'string') {
            return valA.localeCompare(valB) * isAsc;
        }
        
        // Numbers
        return (valA - valB) * isAsc;
    });

    return result;
}

/**
 * Render standard table rows
 */
function renderTable(filteredData) {
    const tableBody = document.querySelector('#table-body');
    const tableInfo = document.querySelector('#table-info');
    const btnPrev = document.querySelector('#btn-prev-page');
    const btnNext = document.querySelector('#btn-next-page');
    
    if (!tableBody) return;
    
    tableBody.innerHTML = "";
    
    // Sort and filter table rows
    const processedData = getProcessedTableData(filteredData);
    const totalCount = processedData.length;
    
    // Pagination slicing
    const startIndex = (tableState.currentPage - 1) * tableState.pageSize;
    const endIndex = Math.min(startIndex + tableState.pageSize, totalCount);
    const pageData = processedData.slice(startIndex, endIndex);

    // Update Pagination UI elements
    if (tableInfo) {
        if (totalCount === 0) {
            tableInfo.textContent = "Showing 0 of 0 entries";
        } else {
            tableInfo.textContent = `Showing ${startIndex + 1} to ${endIndex} of ${totalCount} entries`;
        }
    }

    if (btnPrev) btnPrev.disabled = tableState.currentPage === 1;
    if (btnNext) btnNext.disabled = endIndex >= totalCount || totalCount === 0;

    // Render rows
    if (pageData.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `<td colspan="9" style="text-align: center; color: var(--text-muted); padding: 2rem;">No data matching table filters.</td>`;
        tableBody.appendChild(emptyRow);
        return;
    }

    pageData.forEach(row => {
        const tr = document.createElement('tr');
        
        // Format Currency
        const formattedPrice = `₹${row.unitPrice.toLocaleString('en-IN')}`;
        const formattedRevenue = `₹${row.revenue.toLocaleString('en-IN')}`;
        const formattedProfit = `₹${row.profit.toLocaleString('en-IN')}`;

        tr.innerHTML = `
            <td>${row.date}</td>
            <td>${row.category}</td>
            <td>${row.product}</td>
            <td>${row.region}</td>
            <td>${row.salesRep || "N/A"}</td>
            <td style="text-align: right;">${row.quantity}</td>
            <td style="text-align: right;">${formattedPrice}</td>
            <td style="text-align: right; font-weight: 500; color: var(--text-primary);">${formattedRevenue}</td>
            <td style="text-align: right; font-weight: 500; color: var(--accent-emerald);">${formattedProfit}</td>
        `;
        tableBody.appendChild(tr);
    });
}

/**
 * Handle Database connection triggers, query execution simulation, and terminal console logs
 */
function initDatabaseModalHandlers() {
    const btnDbConnect = document.querySelector('#btn-db-connect');
    const dbModal = document.querySelector('#db-modal');
    const dbModalClose = document.querySelector('#db-modal-close-btn');
    const dbSubmitBtn = document.querySelector('#db-connect-submit');
    const dbForm = document.querySelector('#db-connection-form');
    const dbConsole = document.querySelector('#db-console-log');
    const dbConsoleText = document.querySelector('#db-console-text');
    
    if (!btnDbConnect || !dbModal || !dbModalClose || !dbSubmitBtn) return;

    // Open Modal
    btnDbConnect.addEventListener('click', () => {
        dbModal.classList.add('active');
        dbConsole.style.display = 'none';
        dbConsoleText.innerHTML = '';
        dbSubmitBtn.disabled = false;
        dbSubmitBtn.innerHTML = '⚡ Connect & Execute Query';
        // Enable inputs
        enableFormInputs(dbForm, true);
    });

    // Close Modal
    const closeModal = () => {
        dbModal.classList.remove('active');
    };

    dbModalClose.addEventListener('click', closeModal);
    
    // Close on overlay click
    dbModal.addEventListener('click', (e) => {
        if (e.target === dbModal) {
            closeModal();
        }
    });

    // Form submission connection simulator
    dbSubmitBtn.addEventListener('click', async () => {
        const engine = document.querySelector('#db-engine').value;
        const connString = document.querySelector('#db-conn-string').value.trim();
        const query = document.querySelector('#db-query').value.trim();
        const timeoutVal = parseInt(document.querySelector('#db-timeout').value, 10) || 3000;
        
        if (!connString || !query) {
            alert("Connection string and SQL query are required!");
            return;
        }

        // Disable all inputs
        enableFormInputs(dbForm, false);
        dbSubmitBtn.disabled = true;
        dbSubmitBtn.innerHTML = '🔌 Connecting to database server...';

        // Show terminal console
        dbConsole.style.display = 'block';
        dbConsoleText.innerHTML = '';

        // Generate data based on engine
        const simulatedData = generateDatabaseData(engine);

        // Helper to get formatted local time
        const getLogTime = () => {
            const now = new Date();
            return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        };

        // Helper to append log line
        const appendConsoleLine = (text, type = '') => {
            const line = document.createElement('div');
            line.className = `db-console-line ${type}`;
            line.textContent = text;
            dbConsoleText.appendChild(line);
            // Scroll to bottom
            dbConsole.querySelector('.db-console-body').scrollTop = dbConsoleText.scrollHeight;
        };

        // Steps for connection log simulation
        const steps = [
            { text: `[${getLogTime()}] parsing connection string URI...`, delay: 200, type: 'info' },
            { text: `[${getLogTime()}] connecting to host resolved at ${connString.split('@')[1]?.split(':')[0] || 'localhost'}...`, delay: 400 },
            { text: `[${getLogTime()}] establishing secure TLS 1.3 socket handshake...`, delay: 500 },
            { text: `[${getLogTime()}] successfully connected to ${engine.toUpperCase()} server. version: ${engine === 'postgresql' ? '15.2 (Ubuntu)' : engine === 'mysql' ? '8.0.32' : '3.41.2'}`, delay: 400, type: 'info' },
            { text: `[${getLogTime()}] compiling query and calculating SQL query analyzer cost...`, delay: 500 },
            { text: `[${getLogTime()}] executing: ${query.length > 60 ? query.substring(0, 57) + '...' : query}`, delay: 600 },
            { text: `[${getLogTime()}] query execution complete. scanning rows...`, delay: 300 },
            { text: `[${getLogTime()}] retrieved ${simulatedData.length} records in ${((timeoutVal - 800) / 1000).toFixed(2)}s. checking column layouts...`, delay: 400, type: 'info' },
            { text: `[${getLogTime()}] SUCCESS: schema matches. ingesting dataset into DataStore.`, delay: 400, type: 'info' }
        ];

        // Execute typing sequence
        let currentStepIndex = 0;
        const executeNextStep = () => {
            if (currentStepIndex < steps.length) {
                const step = steps[currentStepIndex];
                setTimeout(() => {
                    appendConsoleLine(step.text, step.type || '');
                    currentStepIndex++;
                    executeNextStep();
                }, step.delay);
            } else {
                // Done simulation: Apply data
                setTimeout(() => {
                    dataStore.setData(simulatedData);
                    initFiltersUI();
                    updateFilterPills();
                    
                    // Show a toast or notification success message
                    const uploadZoneText = document.querySelector('#drop-zone .upload-text');
                    if (uploadZoneText) {
                        const originalText = uploadZoneText.innerHTML;
                        uploadZoneText.innerHTML = `🎉 Loaded <b>${simulatedData.length}</b> rows from ${engine.toUpperCase()}!`;
                        setTimeout(() => {
                            uploadZoneText.innerHTML = originalText;
                        }, 4000);
                    }
                    
                    closeModal();
                }, 800);
            }
        };

        // Start typing
        executeNextStep();
    });
}

/**
 * Helper to disable/enable form inputs
 */
function enableFormInputs(formElement, enable) {
    const elements = formElement.querySelectorAll('input, select, textarea, button');
    elements.forEach(el => {
        el.disabled = !enable;
    });
}

