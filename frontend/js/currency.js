// Currency management system
class CurrencyManager {
    constructor() {
        this.currencies = [];
        this.currentCurrency = 'USD';
        this.exchangeRates = new Map();
        
        this.init();
    }

    async init() {
        // Get saved currency preference
        const savedCurrency = localStorage.getItem('preferred-currency');
        if (savedCurrency) {
            this.currentCurrency = savedCurrency;
        }

        // Load currencies from API
        await this.loadCurrencies();
        
        // Update currency selectors
        this.updateCurrencySelectors();
        
        // Set up event listeners
        this.setupEventListeners();
    }

    async loadCurrencies() {
        try {
            this.currencies = await window.api.getCurrencies();
            console.log('Currencies loaded:', this.currencies.length);
        } catch (error) {
            console.error('Error loading currencies:', error);
            // Fallback currencies
            this.currencies = [
                { code: 'USD', name: 'US Dollar', symbol: '$' },
                { code: 'EUR', name: 'Euro', symbol: '€' },
                { code: 'GBP', name: 'British Pound', symbol: '£' },
                { code: 'JPY', name: 'Japanese Yen', symbol: '¥' }
            ];
        }
    }

    updateCurrencySelectors() {
        const selectors = document.querySelectorAll('#currency-select, #group-currency, #expense-currency');
        
        selectors.forEach(selector => {
            // Clear existing options
            selector.innerHTML = '';
            
            // Add currency options
            this.currencies.forEach(currency => {
                const option = document.createElement('option');
                option.value = currency.code;
                option.textContent = `${currency.code} (${currency.symbol})`;
                
                if (currency.code === this.currentCurrency) {
                    option.selected = true;
                }
                
                selector.appendChild(option);
            });
        });
    }

    setupEventListeners() {
        // Main currency selector
        const mainSelector = document.getElementById('currency-select');
        if (mainSelector) {
            mainSelector.addEventListener('change', (e) => {
                this.setCurrentCurrency(e.target.value);
            });
        }

        // Listen for language changes to update currency names
        window.addEventListener('languageChanged', () => {
            this.updateCurrencyNames();
        });
    }

    setCurrentCurrency(currencyCode) {
        if (!this.isSupportedCurrency(currencyCode)) {
            console.warn(`Currency ${currencyCode} not supported`);
            return;
        }

        this.currentCurrency = currencyCode;
        localStorage.setItem('preferred-currency', currencyCode);
        
        // Update all currency displays
        this.updateCurrencyDisplays();
        
        // Dispatch currency change event
        window.dispatchEvent(new CustomEvent('currencyChanged', {
            detail: { currency: currencyCode }
        }));
    }

    getCurrentCurrency() {
        return this.currentCurrency;
    }

    getCurrencyInfo(code) {
        return this.currencies.find(currency => currency.code === code);
    }

    getCurrencySymbol(code) {
        const currency = this.getCurrencyInfo(code);
        return currency ? currency.symbol : code;
    }

    getCurrencyName(code) {
        const currency = this.getCurrencyInfo(code);
        if (!currency) return code;

        // Try to get localized name
        const i18nKey = `currency.${code.toLowerCase()}`;
        const localizedName = window.i18n ? window.i18n.translate(i18nKey) : null;
        
        // Return localized name if available, otherwise use default name
        return (localizedName && localizedName !== i18nKey) ? localizedName : currency.name;
    }

    isSupportedCurrency(code) {
        return this.currencies.some(currency => currency.code === code);
    }

    async convertCurrency(amount, fromCurrency, toCurrency) {
        if (fromCurrency === toCurrency) {
            return amount;
        }

        try {
            const result = await window.api.convertCurrency(amount, fromCurrency, toCurrency);
            return result.converted_amount;
        } catch (error) {
            console.error('Currency conversion failed:', error);
            return amount; // Return original amount if conversion fails
        }
    }

    formatAmount(amount, currencyCode = null) {
        const currency = currencyCode || this.currentCurrency;
        const currencyInfo = this.getCurrencyInfo(currency);
        
        if (!currencyInfo) {
            return `${amount.toFixed(2)} ${currency}`;
        }

        // Use Intl.NumberFormat for proper formatting
        try {
            const locale = window.i18n ? 
                (window.i18n.getCurrentLanguage() === 'es' ? 'es-ES' : 'en-US') : 
                'en-US';
                
            return new Intl.NumberFormat(locale, {
                style: 'currency',
                currency: currency,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(amount);
        } catch (error) {
            // Fallback formatting
            return `${currencyInfo.symbol}${amount.toFixed(2)}`;
        }
    }

    formatAmountSimple(amount, currencyCode = null) {
        const currency = currencyCode || this.currentCurrency;
        const symbol = this.getCurrencySymbol(currency);
        return `${symbol}${amount.toFixed(2)}`;
    }

    updateCurrencyDisplays() {
        // Update all elements with currency amounts
        const currencyElements = document.querySelectorAll('[data-currency-amount]');
        
        currencyElements.forEach(element => {
            const amount = parseFloat(element.getAttribute('data-currency-amount'));
            const currency = element.getAttribute('data-currency-code') || this.currentCurrency;
            
            if (!isNaN(amount)) {
                element.textContent = this.formatAmount(amount, currency);
            }
        });

        // Update currency selectors
        this.updateCurrencySelectors();
    }

    updateCurrencyNames() {
        // Update currency selector options with localized names
        const selectors = document.querySelectorAll('#currency-select, #group-currency, #expense-currency');
        
        selectors.forEach(selector => {
            Array.from(selector.options).forEach(option => {
                const currencyCode = option.value;
                const currencyInfo = this.getCurrencyInfo(currencyCode);
                
                if (currencyInfo) {
                    const localizedName = this.getCurrencyName(currencyCode);
                    option.textContent = `${currencyCode} (${currencyInfo.symbol}) - ${localizedName}`;
                }
            });
        });
    }

    // Helper method to create currency option element
    createCurrencyOption(currencyCode, selected = false) {
        const currency = this.getCurrencyInfo(currencyCode);
        if (!currency) return null;

        const option = document.createElement('option');
        option.value = currencyCode;
        option.textContent = `${currencyCode} (${currency.symbol})`;
        option.selected = selected;
        
        return option;
    }

    // Get popular currencies for quick selection
    getPopularCurrencies() {
        const popularCodes = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY'];
        return this.currencies.filter(currency => 
            popularCodes.includes(currency.code)
        );
    }

    // Search currencies by name or code
    searchCurrencies(query) {
        const searchTerm = query.toLowerCase();
        return this.currencies.filter(currency => 
            currency.code.toLowerCase().includes(searchTerm) ||
            currency.name.toLowerCase().includes(searchTerm) ||
            this.getCurrencyName(currency.code).toLowerCase().includes(searchTerm)
        );
    }

    // Validate currency amount
    validateAmount(amount) {
        const num = parseFloat(amount);
        return !isNaN(num) && num >= 0 && isFinite(num);
    }

    // Parse amount from string (handles different decimal separators)
    parseAmount(amountString) {
        if (typeof amountString === 'number') {
            return amountString;
        }

        // Remove currency symbols and spaces
        let cleaned = amountString.replace(/[^\d.,\-]/g, '');
        
        // Handle different decimal separators based on locale
        const locale = window.i18n ? window.i18n.getCurrentLanguage() : 'en';
        
        if (locale === 'es') {
            // Spanish uses comma as decimal separator
            cleaned = cleaned.replace(/\./g, '').replace(',', '.');
        } else {
            // English uses dot as decimal separator, comma as thousands separator
            const lastComma = cleaned.lastIndexOf(',');
            const lastDot = cleaned.lastIndexOf('.');
            
            if (lastComma > lastDot) {
                // Comma is decimal separator
                cleaned = cleaned.replace(/\./g, '').replace(',', '.');
            } else {
                // Remove commas (thousands separators)
                cleaned = cleaned.replace(/,/g, '');
            }
        }

        return parseFloat(cleaned) || 0;
    }

    // Get exchange rate between two currencies
    async getExchangeRate(fromCurrency, toCurrency) {
        if (fromCurrency === toCurrency) {
            return 1;
        }

        const cacheKey = `${fromCurrency}-${toCurrency}`;
        
        // Check cache first
        if (this.exchangeRates.has(cacheKey)) {
            const cached = this.exchangeRates.get(cacheKey);
            // Use cached rate if less than 1 hour old
            if (Date.now() - cached.timestamp < 3600000) {
                return cached.rate;
            }
        }

        try {
            const result = await this.convertCurrency(1, fromCurrency, toCurrency);
            const rate = result;
            
            // Cache the rate
            this.exchangeRates.set(cacheKey, {
                rate: rate,
                timestamp: Date.now()
            });
            
            return rate;
        } catch (error) {
            console.error('Failed to get exchange rate:', error);
            return 1; // Fallback to 1:1 rate
        }
    }
}

// Create global currency manager instance
window.currencyManager = new CurrencyManager();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CurrencyManager;
}
