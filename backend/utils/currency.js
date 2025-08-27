const db = require('../database/db');

class CurrencyConverter {
    constructor() {
        this.rates = new Map();
        this.loadRates();
    }

    async loadRates() {
        try {
            const currencies = await db.query('SELECT code, rate_to_usd FROM currencies');
            currencies.forEach(currency => {
                this.rates.set(currency.code, currency.rate_to_usd);
            });
            console.log('Currency rates loaded successfully');
        } catch (error) {
            console.error('Error loading currency rates:', error);
        }
    }

    // Convert amount from one currency to another
    convert(amount, fromCurrency, toCurrency) {
        if (fromCurrency === toCurrency) {
            return amount;
        }

        const fromRate = this.rates.get(fromCurrency) || 1;
        const toRate = this.rates.get(toCurrency) || 1;

        // Convert to USD first, then to target currency
        const usdAmount = amount / fromRate;
        const convertedAmount = usdAmount * toRate;

        return Math.round(convertedAmount * 100) / 100; // Round to 2 decimal places
    }

    // Get all available currencies
    async getAllCurrencies() {
        try {
            return await db.query('SELECT code, name, symbol FROM currencies ORDER BY name');
        } catch (error) {
            console.error('Error fetching currencies:', error);
            return [];
        }
    }

    // Get currency info by code
    async getCurrencyInfo(code) {
        try {
            return await db.get('SELECT * FROM currencies WHERE code = ?', [code]);
        } catch (error) {
            console.error('Error fetching currency info:', error);
            return null;
        }
    }

    // Format amount with currency symbol
    async formatAmount(amount, currencyCode) {
        try {
            const currency = await this.getCurrencyInfo(currencyCode);
            if (currency) {
                return `${currency.symbol}${amount.toFixed(2)}`;
            }
            return `${amount.toFixed(2)} ${currencyCode}`;
        } catch (error) {
            return `${amount.toFixed(2)} ${currencyCode}`;
        }
    }

    // Update currency rate
    async updateRate(code, rate) {
        try {
            await db.run('UPDATE currencies SET rate_to_usd = ? WHERE code = ?', [rate, code]);
            this.rates.set(code, rate);
            return true;
        } catch (error) {
            console.error('Error updating currency rate:', error);
            return false;
        }
    }
}

module.exports = new CurrencyConverter();
