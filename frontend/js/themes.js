// Theme management system
class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.supportedThemes = ['light', 'dark', 'vibrant'];
        this.themeChangeCallbacks = [];
        
        this.init();
    }

    init() {
        // Get saved theme preference or use system preference
        const savedTheme = localStorage.getItem('preferred-theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        let initialTheme = savedTheme;
        if (!initialTheme) {
            initialTheme = systemPrefersDark ? 'dark' : 'light';
        }

        // Set initial theme
        this.setTheme(initialTheme);
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Listen for system theme changes
        this.setupSystemThemeListener();
    }

    setupEventListeners() {
        // Theme buttons
        const themeButtons = document.querySelectorAll('.theme-btn');
        themeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const theme = button.getAttribute('data-theme');
                this.setTheme(theme);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Shift + T to cycle themes
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                this.cycleTheme();
            }
        });
    }

    setupSystemThemeListener() {
        // Listen for system theme changes
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', (e) => {
            // Only auto-switch if user hasn't manually selected a theme
            const savedTheme = localStorage.getItem('preferred-theme');
            if (!savedTheme) {
                const newTheme = e.matches ? 'dark' : 'light';
                this.setTheme(newTheme, false); // Don't save to localStorage
            }
        });
    }

    setTheme(themeName, savePreference = true) {
        if (!this.supportedThemes.includes(themeName)) {
            console.warn(`Theme ${themeName} not supported`);
            return;
        }

        // Remove current theme class
        document.body.classList.remove(...this.supportedThemes.map(t => `theme-${t}`));
        
        // Add new theme class
        document.body.classList.add(`theme-${themeName}`);
        
        this.currentTheme = themeName;
        
        // Save preference if requested
        if (savePreference) {
            localStorage.setItem('preferred-theme', themeName);
        }
        
        // Update theme buttons
        this.updateThemeButtons();
        
        // Update meta theme-color for mobile browsers
        this.updateMetaThemeColor();
        
        // Execute callbacks
        this.themeChangeCallbacks.forEach(callback => {
            try {
                callback(themeName);
            } catch (error) {
                console.error('Theme change callback error:', error);
            }
        });
        
        // Dispatch theme change event
        window.dispatchEvent(new CustomEvent('themeChanged', {
            detail: { theme: themeName }
        }));
        
        console.log(`Theme changed to: ${themeName}`);
    }

    getCurrentTheme() {
        return this.currentTheme;
    }

    getSupportedThemes() {
        return [...this.supportedThemes];
    }

    cycleTheme() {
        const currentIndex = this.supportedThemes.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % this.supportedThemes.length;
        const nextTheme = this.supportedThemes[nextIndex];
        
        this.setTheme(nextTheme);
    }

    updateThemeButtons() {
        const themeButtons = document.querySelectorAll('.theme-btn');
        themeButtons.forEach(button => {
            const theme = button.getAttribute('data-theme');
            button.classList.toggle('active', theme === this.currentTheme);
            
            // Update aria-pressed for accessibility
            button.setAttribute('aria-pressed', theme === this.currentTheme);
        });
    }

    updateMetaThemeColor() {
        let themeColor;
        
        switch (this.currentTheme) {
            case 'dark':
                themeColor = '#1f2937';
                break;
            case 'vibrant':
                themeColor = '#8b5cf6';
                break;
            case 'light':
            default:
                themeColor = '#ffffff';
                break;
        }
        
        // Update or create meta theme-color tag
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        metaThemeColor.content = themeColor;
    }

    // Get theme-specific CSS custom property value
    getThemeProperty(propertyName) {
        const computedStyle = getComputedStyle(document.documentElement);
        return computedStyle.getPropertyValue(propertyName).trim();
    }

    // Set theme-specific CSS custom property
    setThemeProperty(propertyName, value) {
        document.documentElement.style.setProperty(propertyName, value);
    }

    // Get theme configuration
    getThemeConfig(themeName = null) {
        const theme = themeName || this.currentTheme;
        
        const configs = {
            light: {
                name: 'Light',
                icon: '☀️',
                description: 'Clean and bright interface',
                primaryColor: '#3b82f6',
                backgroundColor: '#ffffff',
                textColor: '#1f2937'
            },
            dark: {
                name: 'Dark',
                icon: '🌙',
                description: 'Easy on the eyes in low light',
                primaryColor: '#60a5fa',
                backgroundColor: '#111827',
                textColor: '#f9fafb'
            },
            vibrant: {
                name: 'Vibrant',
                icon: '🌈',
                description: 'Colorful and energetic design',
                primaryColor: '#8b5cf6',
                backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                textColor: '#1f2937'
            }
        };
        
        return configs[theme] || configs.light;
    }

    // Register callback for theme changes
    onThemeChange(callback) {
        if (typeof callback === 'function') {
            this.themeChangeCallbacks.push(callback);
        }
    }

    // Remove theme change callback
    offThemeChange(callback) {
        const index = this.themeChangeCallbacks.indexOf(callback);
        if (index > -1) {
            this.themeChangeCallbacks.splice(index, 1);
        }
    }

    // Check if current theme is dark
    isDarkTheme() {
        return this.currentTheme === 'dark';
    }

    // Check if current theme is light
    isLightTheme() {
        return this.currentTheme === 'light';
    }

    // Check if current theme is vibrant
    isVibrantTheme() {
        return this.currentTheme === 'vibrant';
    }

    // Get contrast color for current theme
    getContrastColor() {
        switch (this.currentTheme) {
            case 'dark':
                return '#ffffff';
            case 'vibrant':
                return '#1f2937';
            case 'light':
            default:
                return '#1f2937';
        }
    }

    // Apply theme to specific element
    applyThemeToElement(element, themeOverrides = {}) {
        const config = this.getThemeConfig();
        
        // Apply base theme styles
        element.style.backgroundColor = themeOverrides.backgroundColor || config.backgroundColor;
        element.style.color = themeOverrides.textColor || config.textColor;
        
        // Apply additional overrides
        Object.entries(themeOverrides).forEach(([property, value]) => {
            if (property !== 'backgroundColor' && property !== 'textColor') {
                element.style[property] = value;
            }
        });
    }

    // Create theme-aware animation
    createThemeAnimation(element, animationName, duration = '0.3s') {
        element.style.transition = `all ${duration} ease`;
        element.classList.add(`animate-${animationName}`);
        
        // Remove animation class after completion
        setTimeout(() => {
            element.classList.remove(`animate-${animationName}`);
        }, parseFloat(duration) * 1000);
    }

    // Export current theme settings
    exportThemeSettings() {
        return {
            currentTheme: this.currentTheme,
            supportedThemes: this.supportedThemes,
            config: this.getThemeConfig()
        };
    }

    // Import theme settings
    importThemeSettings(settings) {
        if (settings.currentTheme && this.supportedThemes.includes(settings.currentTheme)) {
            this.setTheme(settings.currentTheme);
        }
    }

    // Reset to default theme
    resetToDefault() {
        localStorage.removeItem('preferred-theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const defaultTheme = systemPrefersDark ? 'dark' : 'light';
        this.setTheme(defaultTheme, false);
    }

    // Get theme accessibility information
    getAccessibilityInfo() {
        const config = this.getThemeConfig();
        
        return {
            theme: this.currentTheme,
            highContrast: this.currentTheme === 'dark',
            reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            colorScheme: this.isDarkTheme() ? 'dark' : 'light',
            primaryColor: config.primaryColor,
            backgroundColor: config.backgroundColor,
            textColor: config.textColor
        };
    }
}

// Create global theme manager instance
window.themeManager = new ThemeManager();

// Add CSS for theme transitions
const themeTransitionCSS = `
    .theme-transition * {
        transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
    }
`;

// Inject transition CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = themeTransitionCSS;
document.head.appendChild(styleSheet);

// Add transition class during theme changes
window.themeManager.onThemeChange(() => {
    document.body.classList.add('theme-transition');
    setTimeout(() => {
        document.body.classList.remove('theme-transition');
    }, 300);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}
