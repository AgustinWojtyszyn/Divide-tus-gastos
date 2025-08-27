// Internationalization (i18n) system
class I18n {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = {};
        this.fallbackLanguage = 'en';
        this.supportedLanguages = ['en', 'es'];
        
        // Initialize with browser language or saved preference
        this.init();
    }

    async init() {
        // Get saved language preference or use browser language
        const savedLang = localStorage.getItem('preferred-language');
        const browserLang = navigator.language.split('-')[0];
        
        let targetLang = savedLang || browserLang;
        
        // Fallback to English if language not supported
        if (!this.supportedLanguages.includes(targetLang)) {
            targetLang = this.fallbackLanguage;
        }

        await this.setLanguage(targetLang);
    }

    async loadTranslations(language) {
        if (this.translations[language]) {
            return this.translations[language];
        }

        try {
            const response = await fetch(`/locales/${language}.json`);
            if (!response.ok) {
                throw new Error(`Failed to load ${language} translations`);
            }
            
            const translations = await response.json();
            this.translations[language] = translations;
            return translations;
        } catch (error) {
            console.error(`Error loading translations for ${language}:`, error);
            
            // Load fallback language if current language fails
            if (language !== this.fallbackLanguage) {
                return this.loadTranslations(this.fallbackLanguage);
            }
            
            return {};
        }
    }

    async setLanguage(language) {
        if (!this.supportedLanguages.includes(language)) {
            console.warn(`Language ${language} not supported, using ${this.fallbackLanguage}`);
            language = this.fallbackLanguage;
        }

        this.currentLanguage = language;
        await this.loadTranslations(language);
        
        // Save preference
        localStorage.setItem('preferred-language', language);
        
        // Update document language
        document.documentElement.lang = language;
        
        // Update UI
        this.updateUI();
        this.updateLanguageButtons();
        
        // Dispatch language change event
        window.dispatchEvent(new CustomEvent('languageChanged', { 
            detail: { language } 
        }));
    }

    translate(key, params = {}) {
        const translations = this.translations[this.currentLanguage] || {};
        const fallbackTranslations = this.translations[this.fallbackLanguage] || {};
        
        // Get translation from current language or fallback
        let translation = this.getNestedValue(translations, key) || 
                         this.getNestedValue(fallbackTranslations, key) || 
                         key;

        // Replace parameters in translation
        if (typeof translation === 'string' && Object.keys(params).length > 0) {
            translation = translation.replace(/\{\{(\w+)\}\}/g, (match, paramKey) => {
                return params[paramKey] !== undefined ? params[paramKey] : match;
            });
        }

        return translation;
    }

    getNestedValue(obj, path) {
        return path.split('.').reduce((current, key) => {
            return current && current[key] !== undefined ? current[key] : null;
        }, obj);
    }

    updateUI() {
        // Update all elements with data-i18n attribute
        const elements = document.querySelectorAll('[data-i18n]');
        
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const params = this.getElementParams(element);
            const translation = this.translate(key, params);
            
            // Update text content or specific attributes
            const attribute = element.getAttribute('data-i18n-attr');
            if (attribute) {
                element.setAttribute(attribute, translation);
            } else {
                element.textContent = translation;
            }
        });

        // Update placeholders
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = this.translate(key);
            element.placeholder = translation;
        });

        // Update titles
        const titleElements = document.querySelectorAll('[data-i18n-title]');
        titleElements.forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            const translation = this.translate(key);
            element.title = translation;
        });

        // Update aria-labels
        const ariaElements = document.querySelectorAll('[data-i18n-aria]');
        ariaElements.forEach(element => {
            const key = element.getAttribute('data-i18n-aria');
            const translation = this.translate(key);
            element.setAttribute('aria-label', translation);
        });
    }

    getElementParams(element) {
        const params = {};
        const paramsAttr = element.getAttribute('data-i18n-params');
        
        if (paramsAttr) {
            try {
                return JSON.parse(paramsAttr);
            } catch (error) {
                console.warn('Invalid i18n params:', paramsAttr);
            }
        }
        
        return params;
    }

    updateLanguageButtons() {
        const langButtons = document.querySelectorAll('.lang-btn');
        langButtons.forEach(button => {
            const lang = button.getAttribute('data-lang');
            button.classList.toggle('active', lang === this.currentLanguage);
        });
    }

    getCurrentLanguage() {
        return this.currentLanguage;
    }

    getSupportedLanguages() {
        return this.supportedLanguages;
    }

    // Format numbers according to current locale
    formatNumber(number, options = {}) {
        const locale = this.currentLanguage === 'es' ? 'es-ES' : 'en-US';
        return new Intl.NumberFormat(locale, options).format(number);
    }

    // Format currency according to current locale
    formatCurrency(amount, currency = 'USD') {
        const locale = this.currentLanguage === 'es' ? 'es-ES' : 'en-US';
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    // Format dates according to current locale
    formatDate(date, options = {}) {
        const locale = this.currentLanguage === 'es' ? 'es-ES' : 'en-US';
        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        
        return new Intl.DateTimeFormat(locale, { ...defaultOptions, ...options }).format(date);
    }

    // Format relative time (e.g., "2 days ago")
    formatRelativeTime(date) {
        const locale = this.currentLanguage === 'es' ? 'es-ES' : 'en-US';
        const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
        
        const now = new Date();
        const diffInSeconds = Math.floor((date - now) / 1000);
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (Math.abs(diffInDays) >= 1) {
            return rtf.format(diffInDays, 'day');
        } else if (Math.abs(diffInHours) >= 1) {
            return rtf.format(diffInHours, 'hour');
        } else if (Math.abs(diffInMinutes) >= 1) {
            return rtf.format(diffInMinutes, 'minute');
        } else {
            return rtf.format(diffInSeconds, 'second');
        }
    }

    // Add translation dynamically
    addTranslation(language, key, value) {
        if (!this.translations[language]) {
            this.translations[language] = {};
        }
        
        this.setNestedValue(this.translations[language], key, value);
    }

    setNestedValue(obj, path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((current, key) => {
            if (!current[key]) current[key] = {};
            return current[key];
        }, obj);
        
        target[lastKey] = value;
    }

    // Helper method to translate and update element
    translateElement(element, key, params = {}) {
        const translation = this.translate(key, params);
        element.textContent = translation;
        return translation;
    }

    // Helper method to create translated element
    createElement(tag, key, params = {}, attributes = {}) {
        const element = document.createElement(tag);
        const translation = this.translate(key, params);
        element.textContent = translation;
        
        Object.entries(attributes).forEach(([attr, value]) => {
            element.setAttribute(attr, value);
        });
        
        return element;
    }
}

// Create global i18n instance
window.i18n = new I18n();

// Initialize language buttons event listeners
document.addEventListener('DOMContentLoaded', () => {
    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(button => {
        button.addEventListener('click', async (e) => {
            e.preventDefault();
            const lang = button.getAttribute('data-lang');
            await window.i18n.setLanguage(lang);
        });
    });
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = I18n;
}
