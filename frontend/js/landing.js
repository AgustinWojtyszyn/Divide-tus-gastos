// Landing page functionality
class LandingPage {
    constructor() {
        this.currentLanguage = 'es';
        this.currentTheme = 'light';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSavedPreferences();
        this.setupScrollAnimations();
    }

    setupEventListeners() {
        // Language switching
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const lang = e.target.getAttribute('data-lang');
                this.switchLanguage(lang);
            });
        });

        // Theme switching
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.target.getAttribute('data-theme');
                this.switchTheme(theme);
            });
        });

        // Learn more button smooth scroll
        const learnMoreBtn = document.getElementById('learn-more-btn');
        if (learnMoreBtn) {
            learnMoreBtn.addEventListener('click', () => {
                const featuresSection = document.querySelector('.features');
                if (featuresSection) {
                    featuresSection.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        }

        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Hero card interaction
        const heroCard = document.querySelector('.hero-card');
        if (heroCard) {
            heroCard.addEventListener('mouseenter', () => {
                heroCard.style.transform = 'rotate(0deg) scale(1.05)';
            });
            
            heroCard.addEventListener('mouseleave', () => {
                heroCard.style.transform = 'rotate(3deg) scale(1)';
            });
        }
    }

    switchLanguage(lang) {
        if (lang === this.currentLanguage) return;

        this.currentLanguage = lang;
        
        // Update active language button
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-lang') === lang) {
                btn.classList.add('active');
            }
        });

        // Update HTML lang attribute
        document.documentElement.lang = lang;

        // Update translations if i18n is available
        if (window.i18n) {
            window.i18n.setLanguage(lang);
        } else {
            // Fallback: manually update key elements
            this.updateStaticTranslations(lang);
        }

        // Save preference
        localStorage.setItem('preferred-language', lang);
    }

    switchTheme(theme) {
        if (theme === this.currentTheme) return;

        this.currentTheme = theme;
        
        // Update active theme button
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-theme') === theme) {
                btn.classList.add('active');
            }
        });

        // Update body class
        document.body.className = document.body.className.replace(/theme-\w+/, `theme-${theme}`);

        // Save preference
        localStorage.setItem('preferred-theme', theme);

        // Add theme transition effect
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    loadSavedPreferences() {
        // Load saved language
        const savedLang = localStorage.getItem('preferred-language');
        if (savedLang && ['es', 'en'].includes(savedLang)) {
            this.switchLanguage(savedLang);
        }

        // Load saved theme
        const savedTheme = localStorage.getItem('preferred-theme');
        if (savedTheme && ['light', 'dark', 'vibrant'].includes(savedTheme)) {
            this.switchTheme(savedTheme);
        }
    }

    updateStaticTranslations(lang) {
        const translations = {
            es: {
                'landing.hero.title': 'Comparte, organiza y simplifica tus gastos en un solo lugar',
                'landing.hero.subtitle': 'Nuestra aplicación te ayuda a dividir gastos de forma justa y sencilla, ya sea en viajes, cenas, eventos o en tu día a día.',
                'landing.hero.cta': 'Empieza ahora',
                'landing.hero.learn_more': 'Conoce más',
                'landing.features.title': 'Todo lo que necesitas para gestionar gastos compartidos',
                'landing.features.subtitle': 'Con una interfaz simple, moderna y accesible, administrar tus finanzas compartidas nunca fue tan fácil.',
                'landing.features.currencies.title': 'Todas las monedas del mundo',
                'landing.features.currencies.description': 'Elige la que prefieras y mantén tus cuentas claras sin importar dónde estés.',
                'landing.features.groups.title': 'Crea grupos',
                'landing.features.groups.description': 'Invita a amigos, familiares o compañeros y lleva el control de los gastos compartidos.',
                'landing.features.crud.title': 'CRUD completo',
                'landing.features.crud.description': 'Agrega, edita o elimina grupos y gastos en cualquier momento.',
                'landing.features.themes.title': 'Personalización visual',
                'landing.features.themes.description': 'Cambia entre modo claro, oscuro o vibrante con un solo clic en la esquina superior derecha.',
                'landing.features.multilang.title': 'Multilenguaje',
                'landing.features.multilang.description': 'Disponible en español e inglés para mayor comodidad.',
                'landing.features.responsive.title': 'Diseño responsivo',
                'landing.features.responsive.description': 'Funciona perfectamente en computadoras, tablets y móviles.'
            },
            en: {
                'landing.hero.title': 'Share, organize, and simplify your expenses in one place',
                'landing.hero.subtitle': 'Our app helps you split expenses fairly and effortlessly—whether on trips, dinners, events, or everyday life.',
                'landing.hero.cta': 'Get Started',
                'landing.hero.learn_more': 'Learn More',
                'landing.features.title': 'Everything you need to manage shared expenses',
                'landing.features.subtitle': 'With a clean, modern, and accessible interface, managing shared finances has never been easier.',
                'landing.features.currencies.title': 'All world currencies',
                'landing.features.currencies.description': 'Choose your preferred one and keep track no matter where you are.',
                'landing.features.groups.title': 'Create groups',
                'landing.features.groups.description': 'Invite friends, family, or colleagues and manage shared expenses together.',
                'landing.features.crud.title': 'Full CRUD',
                'landing.features.crud.description': 'Add, edit, or delete groups and expenses anytime.',
                'landing.features.themes.title': 'Visual customization',
                'landing.features.themes.description': 'Switch between light, dark, or vibrant mode with one click in the top-right corner.',
                'landing.features.multilang.title': 'Multilanguage',
                'landing.features.multilang.description': 'Available in Spanish and English for your convenience.',
                'landing.features.responsive.title': 'Responsive design',
                'landing.features.responsive.description': 'Works perfectly on computers, tablets, and mobile devices.'
            }
        };

        const langTranslations = translations[lang];
        if (!langTranslations) return;

        // Update elements with data-i18n attributes
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (langTranslations[key]) {
                element.textContent = langTranslations[key];
            }
        });
    }

    setupScrollAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe elements for animation
        document.querySelectorAll('.feature-card, .step-card').forEach(el => {
            observer.observe(el);
        });

        // Parallax effect for hero section
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const heroCard = document.querySelector('.hero-card');
            
            if (heroCard && scrolled < window.innerHeight) {
                const rate = scrolled * -0.5;
                heroCard.style.transform = `rotate(3deg) translateY(${rate}px)`;
            }
        });
    }

    // Utility method to add CSS animation class
    addAnimationClass(element, className, delay = 0) {
        setTimeout(() => {
            element.classList.add(className);
        }, delay);
    }

    // Method to handle form submissions (if needed)
    handleFormSubmit(formData) {
        // This could be used for newsletter signup, contact forms, etc.
        console.log('Form submitted:', formData);
    }

    // Method to track user interactions (for analytics)
    trackInteraction(action, element) {
        // This could integrate with analytics services
        console.log('User interaction:', action, element);
    }
}

// Initialize landing page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.landingPage = new LandingPage();
});

// Add CSS for scroll animations
const style = document.createElement('style');
style.textContent = `
    .feature-card,
    .step-card {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease-out;
    }
    
    .feature-card.animate-in,
    .step-card.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .feature-card:nth-child(2).animate-in { transition-delay: 0.1s; }
    .feature-card:nth-child(3).animate-in { transition-delay: 0.2s; }
    .feature-card:nth-child(4).animate-in { transition-delay: 0.3s; }
    .feature-card:nth-child(5).animate-in { transition-delay: 0.4s; }
    .feature-card:nth-child(6).animate-in { transition-delay: 0.5s; }
    
    .step-card:nth-child(2).animate-in { transition-delay: 0.2s; }
    .step-card:nth-child(3).animate-in { transition-delay: 0.4s; }
`;
document.head.appendChild(style);

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LandingPage;
}
