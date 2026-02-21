/**
 * Theme Manager - Manejo de temas claro y oscuro
 */

class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.themes = {
            light: {
                name: 'Claro',
                icon: '🌙',
                cssFile: 'css/themes/light.css',
                codemirrorTheme: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/6.65.7/theme/default.min.css'
            },
            dark: {
                name: 'Oscuro',
                icon: '☀️',
                cssFile: 'css/themes/dark.css',
                codemirrorTheme: 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/6.65.7/theme/material.min.css'
            }
        };
        
        this.init();
    }

    /**
     * Inicializa el manejador de temas
     */
    init() {
        // Cargar tema guardado o detectar preferencia del sistema
        this.loadSavedTheme();
        
        // Escuchar cambios en la preferencia del sistema
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (!this.hasUserPreference()) {
                    this.setTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
    }

    /**
     * Carga el tema guardado o detecta la preferencia del sistema
     */
    loadSavedTheme() {
        const savedTheme = localStorage.getItem('json-visualizer-theme');
        
        if (savedTheme && this.themes[savedTheme]) {
            this.setTheme(savedTheme);
        } else {
            // El editor tipo IDE usa oscuro por defecto
            this.setTheme('dark');
        }
    }

    /**
     * Verifica si el usuario ha establecido una preferencia de tema
     * @returns {boolean}
     */
    hasUserPreference() {
        return localStorage.getItem('json-visualizer-theme') !== null;
    }

    /**
     * Establece el tema actual
     * @param {string} themeName - Nombre del tema ('light' o 'dark')
     */
    setTheme(themeName) {
        if (!this.themes[themeName]) {
            console.warn(`Tema '${themeName}' no encontrado`);
            return;
        }

        const theme = this.themes[themeName];
        this.currentTheme = themeName;

        // Exponer tema activo para estilos globales.
        document.documentElement.setAttribute('data-theme', themeName);
        if (document.body) {
            document.body.setAttribute('data-theme', themeName);
        }

        // Actualizar CSS del tema
        this.updateThemeCSS(theme.cssFile);
        
        // Actualizar tema de CodeMirror
        this.updateCodeMirrorTheme(theme.codemirrorTheme);
        
        // Actualizar botón de tema
        this.updateThemeButton(theme);
        
        // Guardar preferencia
        localStorage.setItem('json-visualizer-theme', themeName);
        
        // Disparar evento personalizado
        this.dispatchThemeChangeEvent(themeName);
    }

    /**
     * Actualiza el archivo CSS del tema
     * @param {string} cssFile - Ruta del archivo CSS
     */
    updateThemeCSS(cssFile) {
        const themeLink = document.getElementById('theme-link');
        if (themeLink) {
            themeLink.href = cssFile;
        }
    }

    /**
     * Actualiza el tema de CodeMirror
     * @param {string} codemirrorThemeUrl - URL del tema de CodeMirror
     */
    updateCodeMirrorTheme(codemirrorThemeUrl) {
        const codemirrorLink = document.getElementById('codemirror-theme');
        if (codemirrorLink) {
            codemirrorLink.href = codemirrorThemeUrl;
        }
    }

    /**
     * Actualiza el botón de cambio de tema
     * @param {Object} theme - Objeto del tema actual
     */
    updateThemeButton(theme) {
        const themeButton = document.getElementById('theme-toggle');
        if (themeButton) {
            if (themeButton.classList.contains('icon-btn')) {
                themeButton.textContent = theme.icon;
            } else {
                themeButton.innerHTML = `${theme.icon} Tema`;
            }
            themeButton.title = `Cambiar a tema ${this.getNextTheme().name.toLowerCase()}`;
            themeButton.setAttribute('aria-label', themeButton.title);
        }
    }

    /**
     * Obtiene el siguiente tema en la rotación
     * @returns {Object} - Objeto del siguiente tema
     */
    getNextTheme() {
        const themeNames = Object.keys(this.themes);
        const currentIndex = themeNames.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themeNames.length;
        const nextThemeName = themeNames[nextIndex];
        
        return {
            name: this.themes[nextThemeName].name,
            key: nextThemeName
        };
    }

    /**
     * Cambia al siguiente tema
     */
    toggleTheme() {
        const nextTheme = this.getNextTheme();
        this.setTheme(nextTheme.key);
    }

    /**
     * Obtiene el tema actual
     * @returns {string} - Nombre del tema actual
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * Verifica si el tema actual es oscuro
     * @returns {boolean}
     */
    isDarkTheme() {
        return this.currentTheme === 'dark';
    }

    /**
     * Dispara un evento personalizado cuando cambia el tema
     * @param {string} themeName - Nombre del nuevo tema
     */
    dispatchThemeChangeEvent(themeName) {
        const event = new CustomEvent('themechange', {
            detail: {
                theme: themeName,
                isDark: themeName === 'dark'
            }
        });
        
        document.dispatchEvent(event);
    }

    /**
     * Obtiene los colores CSS del tema actual
     * @returns {Object} - Objeto con los colores del tema
     */
    getCurrentThemeColors() {
        const root = document.documentElement;
        const computedStyle = getComputedStyle(root);
        
        return {
            primary: computedStyle.getPropertyValue('--primary-color').trim(),
            secondary: computedStyle.getPropertyValue('--secondary-color').trim(),
            background: computedStyle.getPropertyValue('--bg-primary').trim(),
            text: computedStyle.getPropertyValue('--text-primary').trim(),
            success: computedStyle.getPropertyValue('--success-color').trim(),
            warning: computedStyle.getPropertyValue('--warning-color').trim(),
            danger: computedStyle.getPropertyValue('--danger-color').trim()
        };
    }

    /**
     * Aplica una animación suave al cambiar de tema
     */
    animateThemeChange() {
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    /**
     * Resetea el tema a la preferencia del sistema
     */
    resetToSystemTheme() {
        localStorage.removeItem('json-visualizer-theme');
        
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.setTheme(prefersDark ? 'dark' : 'light');
    }

    /**
     * Obtiene información sobre todos los temas disponibles
     * @returns {Object} - Información de todos los temas
     */
    getAvailableThemes() {
        return Object.keys(this.themes).map(key => ({
            key,
            name: this.themes[key].name,
            icon: this.themes[key].icon,
            current: key === this.currentTheme
        }));
    }
}

// Exportar para uso global
window.ThemeManager = ThemeManager;
