// Filters and Slicers module to handle UI interactions and update the dataStore.

import { dataStore } from './dataStore.js';

let flatpickrInstance = null;

/**
 * Initialize all filters (dropdowns, date picker, search bar)
 */
export function initFiltersUI() {
    // Get unique metadata lists to populate filters
    const metadata = dataStore.getUniqueMetadata();
    
    // Populate dropdowns
    populateDropdown('filter-category', metadata.categories, 'categories');
    populateDropdown('filter-region', metadata.regions, 'regions');
    
    // Initial call to set products (all category products)
    populateProductsDropdown(metadata.products);
    
    // Setup select triggers click events
    setupDropdownTriggers();
    
    // Setup Flatpickr Date Range Picker
    setupDatePicker(metadata);
    
    // Setup Search Input with Debouncing
    setupSearchInput();
    
    // Setup Reset Button
    setupResetButton();
    
    // Setup click listener outside to close dropdowns
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-select')) {
            document.querySelectorAll('.custom-select').forEach(el => {
                el.classList.remove('active');
            });
        }
    });

    // Handle cascading dropdown update when categories change
    window.addEventListener('categories-filter-changed', () => {
        const activeFilters = dataStore.state.filters;
        const allMetadata = dataStore.getUniqueMetadata();
        
        let productsToPopulate = [];
        if (activeFilters.categories.length === 0) {
            productsToPopulate = allMetadata.products;
        } else {
            activeFilters.categories.forEach(cat => {
                const catProds = allMetadata.categoryProductMap[cat] || [];
                productsToPopulate = [...productsToPopulate, ...catProds];
            });
            productsToPopulate = Array.from(new Set(productsToPopulate)).sort();
        }
        
        populateProductsDropdown(productsToPopulate);
    });
}

/**
 * Setup Select Trigger clicks
 */
function setupDropdownTriggers() {
    document.querySelectorAll('.select-trigger').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            const currentSelect = e.target.closest('.custom-select');
            
            // Close other dropdowns
            document.querySelectorAll('.custom-select').forEach(el => {
                if (el !== currentSelect) el.classList.remove('active');
            });
            
            currentSelect.classList.toggle('active');
            e.stopPropagation();
        });
    });
}

/**
 * Generic populator for multi-select dropdowns
 */
function populateDropdown(selectId, items, storeFilterKey) {
    const dropdown = document.querySelector(`#${selectId} .select-dropdown`);
    const trigger = document.querySelector(`#${selectId} .select-trigger`);
    if (!dropdown || !trigger) return;
    
    dropdown.innerHTML = "";
    
    items.forEach(item => {
        const option = document.createElement('div');
        option.className = 'select-option';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = item;
        checkbox.id = `chk-${storeFilterKey}-${item.replace(/\s+/g, '-')}`;
        
        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = item;
        label.style.cursor = 'pointer';
        label.style.flexGrow = '1';
        
        option.appendChild(checkbox);
        option.appendChild(label);
        
        // Handle select click
        option.addEventListener('click', (e) => {
            if (e.target !== checkbox) {
                checkbox.checked = !checkbox.checked;
            }
            
            updateStoreFilter(storeFilterKey, selectId, trigger);
            
            if (storeFilterKey === 'categories') {
                // Trigger cascading product update
                window.dispatchEvent(new CustomEvent('categories-filter-changed'));
            }
            
            updateFilterPills();
            e.stopPropagation();
        });
        
        // Prevent label click from double checking
        label.addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        dropdown.appendChild(option);
    });
}

/**
 * Specialized populator for cascading products dropdown
 */
function populateProductsDropdown(products) {
    populateDropdown('filter-product', products, 'products');
    const trigger = document.querySelector('#filter-product .select-trigger');
    if (trigger) trigger.textContent = "All Products";
}

/**
 * Computes selected values and writes to dataStore
 */
function updateStoreFilter(storeFilterKey, selectId, triggerElement) {
    const checked = Array.from(document.querySelectorAll(`#${selectId} input[type="checkbox"]:checked`))
        .map(el => el.value);
    
    // Save to store
    dataStore.setFilter(storeFilterKey, checked);
    
    // Update trigger text
    if (checked.length === 0) {
        const defaultTexts = {
            categories: "All Categories",
            products: "All Products",
            regions: "All Regions"
        };
        triggerElement.textContent = defaultTexts[storeFilterKey];
    } else if (checked.length === 1) {
        triggerElement.textContent = checked[0];
    } else {
        triggerElement.textContent = `${checked.length} Selected`;
    }
}

/**
 * Setup Flatpickr with custom presets
 */
function setupDatePicker(metadata) {
    const dateInput = document.querySelector('#filter-date-range');
    if (!dateInput) return;
    
    const rawData = dataStore.state.rawData;
    if (rawData.length === 0) return;
    
    const minDate = rawData[0].date;
    const maxDate = rawData[rawData.length - 1].date;

    flatpickrInstance = flatpickr(dateInput, {
        mode: "range",
        dateFormat: "Y-m-d",
        minDate: minDate,
        maxDate: maxDate,
        defaultDate: [minDate, maxDate],
        onChange: function(selectedDates) {
            if (selectedDates.length === 2) {
                dataStore.setFilter('dateRange', selectedDates);
                updateFilterPills();
            }
        }
    });
}

/**
 * Setup Search Input with debouncing
 */
function setupSearchInput() {
    const searchInput = document.querySelector('#filter-search');
    if (!searchInput) return;
    
    let debounceTimer = null;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            dataStore.setFilter('searchQuery', e.target.value);
            updateFilterPills();
        }, 250); // 250ms debounce
    });
}

/**
 * Reset all filters to default
 */
function setupResetButton() {
    const btn = document.querySelector('#btn-reset-filters');
    if (!btn) return;
    
    btn.addEventListener('click', () => {
        // Reset dropdown UI states
        document.querySelectorAll('.custom-select').forEach(select => {
            select.classList.remove('active');
            const trigger = select.querySelector('.select-trigger');
            const storeKey = select.id.replace('filter-', '') + 's'; // categories, products, regions
            
            const defaultTexts = {
                categories: "All Categories",
                products: "All Products",
                regions: "All Regions"
            };
            if (trigger) trigger.textContent = defaultTexts[storeKey];
            
            select.querySelectorAll('input[type="checkbox"]').forEach(chk => {
                chk.checked = false;
            });
        });
        
        // Reset Search UI
        const searchInput = document.querySelector('#filter-search');
        if (searchInput) searchInput.value = "";
        
        // Reset date picker
        const rawData = dataStore.state.rawData;
        if (rawData.length > 0 && flatpickrInstance) {
            const minDate = rawData[0].date;
            const maxDate = rawData[rawData.length - 1].date;
            flatpickrInstance.setDate([minDate, maxDate]);
        }
        
        // Reset Store
        dataStore.resetFilters();
        
        // Reset Product dropdown contents (cascading trigger)
        const allMetadata = dataStore.getUniqueMetadata();
        populateProductsDropdown(allMetadata.products);
        
        updateFilterPills();
    });
}

/**
 * Updates interactive filter pills below filter bar
 */
export function updateFilterPills() {
    const container = document.querySelector('#filter-pills-container');
    if (!container) return;
    
    container.innerHTML = "";
    
    const filters = dataStore.state.filters;
    const items = [];
    
    // Categories
    filters.categories.forEach(cat => {
        items.push({ type: 'categories', label: `Cat: ${cat}`, value: cat });
    });
    
    // Products
    filters.products.forEach(prod => {
        items.push({ type: 'products', label: `Prod: ${prod}`, value: prod });
    });
    
    // Regions
    filters.regions.forEach(reg => {
        items.push({ type: 'regions', label: `Reg: ${reg}`, value: reg });
    });
    
    // Search
    if (filters.searchQuery && filters.searchQuery.trim() !== "") {
        items.push({ type: 'searchQuery', label: `Search: "${filters.searchQuery}"`, value: filters.searchQuery });
    }
    
    // Date Range (if not default full range)
    const rawData = dataStore.state.rawData;
    if (rawData.length > 0 && filters.dateRange && filters.dateRange.length === 2) {
        const minDate = rawData[0].date;
        const maxDate = rawData[rawData.length - 1].date;
        const startSelected = new Date(filters.dateRange[0]).toISOString().split('T')[0];
        const endSelected = new Date(filters.dateRange[1]).toISOString().split('T')[0];
        
        if (startSelected !== minDate || endSelected !== maxDate) {
            items.push({ type: 'dateRange', label: `${startSelected} to ${endSelected}`, value: filters.dateRange });
        }
    }
    
    // Render Pills
    items.forEach(item => {
        const pill = document.createElement('div');
        pill.className = 'filter-pill';
        pill.textContent = item.label;
        
        const close = document.createElement('span');
        close.className = 'filter-pill-close';
        close.innerHTML = ' &times;';
        
        close.addEventListener('click', () => {
            removeFilterItem(item.type, item.value);
        });
        
        pill.appendChild(close);
        container.appendChild(pill);
    });
}

/**
 * Remove an individual filter pill item
 */
function removeFilterItem(type, value) {
    if (type === 'searchQuery') {
        const searchInput = document.querySelector('#filter-search');
        if (searchInput) searchInput.value = "";
        dataStore.setFilter('searchQuery', '');
    } else if (type === 'dateRange') {
        const rawData = dataStore.state.rawData;
        if (rawData.length > 0 && flatpickrInstance) {
            const minDate = rawData[0].date;
            const maxDate = rawData[rawData.length - 1].date;
            flatpickrInstance.setDate([minDate, maxDate]);
            dataStore.setFilter('dateRange', [new Date(minDate), new Date(maxDate)]);
        }
    } else {
        // categories, products, regions
        const currentSelected = [...dataStore.state.filters[type]];
        const newSelected = currentSelected.filter(item => item !== value);
        
        dataStore.setFilter(type, newSelected);
        
        // Sync Dropdown UI checkbox checkstate
        const checkbox = document.querySelector(`input[value="${value}"][id^="chk-${type}"]`);
        if (checkbox) checkbox.checked = false;
        
        // Sync trigger label
        const selectId = `filter-${type.slice(0, -1)}`; // categories -> filter-category
        const select = document.getElementById(selectId);
        if (select) {
            const trigger = select.querySelector('.select-trigger');
            if (trigger) {
                if (newSelected.length === 0) {
                    const defaultTexts = {
                        categories: "All Categories",
                        products: "All Products",
                        regions: "All Regions"
                    };
                    trigger.textContent = defaultTexts[type];
                } else if (newSelected.length === 1) {
                    trigger.textContent = newSelected[0];
                } else {
                    trigger.textContent = `${newSelected.length} Selected`;
                }
            }
        }
        
        if (type === 'categories') {
            // Trigger cascading product update
            window.dispatchEvent(new CustomEvent('categories-filter-changed'));
        }
    }
    
    updateFilterPills();
}
