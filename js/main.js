/**
 * JSON Visualizer - Aplicación Principal
 */

class JSONVisualizer {
    constructor() {
        this.formatter = new JSONFormatter();
        this.validator = new JSONValidator();
        this.themeManager = new ThemeManager();
        this.deeplinkDetector = new DeeplinkDetector();
        this.deeplinkVisualizer = null;
        
        this.elements = {};
        this.editor = null;
        this.debounceTimer = null;
        this.debounceDelay = 300;
        
        this.init();
    }

    /**
     * Inicializa la aplicación
     */
    init() {
        this.initElements();
        this.initEditor();
        this.initDeeplinkVisualizer();
        this.bindEvents();
        this.setupKeyboardShortcuts();
        this.showWelcomeMessage();
        
        console.log('🎨 JSON Visualizer iniciado correctamente');
    }

    /**
     * Inicializa las referencias a elementos del DOM
     */
    initElements() {
        this.elements = {
            // Editor
            editorContainer: document.getElementById('json-editor'),
            
            // Botones
            formatBtn: document.getElementById('format-btn'),
            minifyBtn: document.getElementById('minify-btn'),
            copyBtn: document.getElementById('copy-btn'),
            clearBtn: document.getElementById('clear-btn'),
            themeToggle: document.getElementById('theme-toggle'),
            exampleBtn: document.getElementById('example-btn'),
            
            // Estadísticas y estado
            editorStats: document.getElementById('editor-stats'),
            validationStatus: document.getElementById('validation-status'),
            cursorPosition: document.getElementById('cursor-position'),
            jsonType: document.getElementById('json-type'),
            fileSize: document.getElementById('file-size'),
            lineCount: document.getElementById('line-count'),
            
            // Error handling
            errorContainer: document.getElementById('error-container'),
            errorMessage: document.getElementById('error-message'),
            closeError: document.getElementById('close-error')
        };
    }

    /**
     * Inicializa el editor CodeMirror
     */
    initEditor() {
        this.editor = CodeMirror(this.elements.editorContainer, {
            mode: { name: "javascript", json: true },
            theme: "default",
            lineNumbers: true,
            lineWrapping: true,
            matchBrackets: true,
            autoCloseBrackets: true,
            foldGutter: true,
            gutters: ["CodeMirror-linenumbers", "CodeMirror-foldgutter"],
            styleActiveLine: true,
            indentUnit: 2,
            tabSize: 2,
            indentWithTabs: false,
            placeholder: "Escribe o pega tu JSON aquí...\n\nEjemplo:\n{\n  \"nombre\": \"Juan\",\n  \"edad\": 30,\n  \"activo\": true\n}",
            extraKeys: {
                "Ctrl-Enter": () => this.formatJSON(),
                "Cmd-Enter": () => this.formatJSON(),
                "Ctrl-M": () => this.minifyJSON(),
                "Cmd-M": () => this.minifyJSON(),
                "Ctrl-K": () => this.clearAll(),
                "Cmd-K": () => this.clearAll(),
                "Ctrl-D": () => this.toggleTheme(),
                "Cmd-D": () => this.toggleTheme()
            }
        });

        // Eventos del editor
        this.editor.on('change', () => this.onEditorChange());
        this.editor.on('cursorActivity', () => this.updateCursorPosition());
        this.editor.on('focus', () => this.onEditorFocus());
        this.editor.on('blur', () => this.onEditorBlur());
    }

    /**
     * Inicializa el visualizador de deeplinks
     */
    initDeeplinkVisualizer() {
        this.deeplinkVisualizer = new DeeplinkVisualizer('deeplinks-container');
    }

    /**
     * Vincula eventos a los elementos
     */
    bindEvents() {
        // Eventos de botones
        this.elements.formatBtn.addEventListener('click', () => this.formatJSON());
        this.elements.minifyBtn.addEventListener('click', () => this.minifyJSON());
        this.elements.copyBtn.addEventListener('click', () => this.copyOutput());
        this.elements.clearBtn.addEventListener('click', () => this.clearAll());
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.elements.exampleBtn.addEventListener('click', () => this.showWelcomeMessage());
        
        // Eventos de error
        this.elements.closeError.addEventListener('click', () => this.hideError());
        
        // Eventos de tema
        document.addEventListener('themechange', (e) => this.onThemeChange(e.detail));
    }

    /**
     * Configura atajos de teclado
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter: Formatear
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                this.formatJSON();
            }
            
            // Ctrl/Cmd + M: Minificar
            if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
                e.preventDefault();
                this.minifyJSON();
            }
            
            // Ctrl/Cmd + K: Limpiar
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.clearAll();
            }
            
            // Ctrl/Cmd + D: Cambiar tema
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault();
                this.toggleTheme();
            }
        });
    }

    /**
     * Maneja cambios en el editor
     */
    onEditorChange() {
        clearTimeout(this.debounceTimer);
        
        this.debounceTimer = setTimeout(() => {
            this.updateEditorStats();
            this.validateInput();
            this.detectDeeplinks();
        }, this.debounceDelay);
        
        // Actualización inmediata de estadísticas básicas
        this.updateBasicStats();
    }

    /**
     * Maneja el foco del editor
     */
    onEditorFocus() {
        this.elements.validationStatus.textContent = 'Editando...';
        this.elements.validationStatus.className = 'status-indicator';
    }

    /**
     * Maneja cuando el editor pierde el foco
     */
    onEditorBlur() {
        this.validateInput();
    }

    /**
     * Actualiza la posición del cursor
     */
    updateCursorPosition() {
        const cursor = this.editor.getCursor();
        const line = cursor.line + 1;
        const col = cursor.ch + 1;
        this.elements.cursorPosition.textContent = `Línea ${line}, Columna ${col}`;
    }

    /**
     * Actualiza estadísticas básicas inmediatamente
     */
    updateBasicStats() {
        const content = this.editor.getValue();
        const chars = content.length;
        const lines = this.editor.lineCount();
        
        this.elements.editorStats.textContent = `${chars} caracteres`;
        this.elements.lineCount.textContent = `${lines} líneas`;
        this.elements.fileSize.textContent = this.formatter.formatBytes(new Blob([content]).size);
    }

    /**
     * Actualiza estadísticas completas del editor
     */
    updateEditorStats() {
        const content = this.editor.getValue();
        const stats = this.formatter.getStats(content);
        
        this.elements.editorStats.textContent = `${stats.characters} caracteres`;
        this.elements.lineCount.textContent = `${stats.lines} líneas`;
        this.elements.fileSize.textContent = stats.size;
        
        if (stats.valid && stats.type) {
            this.elements.jsonType.textContent = `Tipo: ${stats.type}`;
        } else {
            this.elements.jsonType.textContent = '';
        }
    }

    /**
     * Valida el contenido del editor y actualiza el estado
     */
    validateInput() {
        const content = this.editor.getValue().trim();
        
        if (!content) {
            this.clearValidationStatus();
            return;
        }
        
        const validation = this.validator.validate(content);
        this.updateValidationStatus(validation);
    }

    /**
     * Detecta deeplinks en el contenido del editor
     */
    detectDeeplinks() {
        const content = this.editor.getValue();
        
        if (!content.trim()) {
            this.deeplinkVisualizer.clear();
            return;
        }

        try {
            const deeplinks = this.deeplinkDetector.detectDeeplinks(content);
            this.deeplinkVisualizer.updateDeeplinks(deeplinks);
            
            // Actualizar estadísticas si hay deeplinks
            if (deeplinks.length > 0) {
                const stats = this.deeplinkDetector.getDeeplinkStats(deeplinks);
                console.log('Deeplinks detectados:', stats);
            }
        } catch (error) {
            console.warn('Error detectando deeplinks:', error);
            this.deeplinkVisualizer.clear();
        }
    }

    /**
     * Actualiza el estado de validación
     * @param {Object} validation - Resultado de la validación
     */
    updateValidationStatus(validation) {
        const status = this.elements.validationStatus;
        
        if (validation.isValid) {
            status.textContent = '✓ Válido';
            status.className = 'status-indicator valid';
            this.hideError();
        } else {
            status.textContent = '✗ Inválido';
            status.className = 'status-indicator invalid';
            
            if (validation.errors.length > 0) {
                this.showError(validation.errors[0].message);
            }
        }
    }

    /**
     * Limpia el estado de validación
     */
    clearValidationStatus() {
        this.elements.validationStatus.textContent = '';
        this.elements.validationStatus.className = 'status-indicator';
        this.hideError();
    }

    /**
     * Formatea el JSON en el editor
     */
    formatJSON() {
        const content = this.editor.getValue().trim();
        
        if (!content) {
            this.showError('No hay JSON para formatear');
            return;
        }
        
        this.setProcessingState(true);
        
        setTimeout(() => {
            const result = this.formatter.format(content);
            
            if (result.success) {
                this.editor.setValue(result.result);
                this.showTemporaryMessage('✅ JSON formateado correctamente');
                this.hideError();
            } else {
                this.showError(result.error);
            }
            
            this.setProcessingState(false);
        }, 100);
    }

    /**
     * Minifica el JSON en el editor
     */
    minifyJSON() {
        const content = this.editor.getValue().trim();
        
        if (!content) {
            this.showError('No hay JSON para minificar');
            return;
        }
        
        this.setProcessingState(true);
        
        setTimeout(() => {
            const result = this.formatter.minify(content);
            
            if (result.success) {
                this.editor.setValue(result.result);
                this.showTemporaryMessage('🗜️ JSON minificado correctamente');
                this.hideError();
            } else {
                this.showError(result.error);
            }
            
            this.setProcessingState(false);
        }, 100);
    }

    /**
     * Copia el contenido del editor al portapapeles
     */
    async copyOutput() {
        const content = this.editor.getValue();
        
        if (!content.trim()) {
            this.showError('No hay contenido para copiar');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(content);
            this.showTemporaryMessage('📋 Copiado al portapapeles');
        } catch (error) {
            // Fallback para navegadores sin soporte de clipboard API
            this.fallbackCopy(content);
        }
    }

    /**
     * Método de respaldo para copiar al portapapeles
     * @param {string} text - Texto a copiar
     */
    fallbackCopy(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            document.execCommand('copy');
            this.showTemporaryMessage('📋 Copiado al portapapeles');
        } catch (error) {
            this.showError('No se pudo copiar al portapapeles');
        }
        
        document.body.removeChild(textarea);
    }

    /**
     * Limpia todo el contenido del editor
     */
    clearAll() {
        this.editor.setValue('');
        this.clearValidationStatus();
        this.hideError();
        this.updateBasicStats();
        this.elements.jsonType.textContent = '';
        this.deeplinkVisualizer.clear();
        this.editor.focus();
        this.showTemporaryMessage('🗑️ Editor limpiado');
    }

    /**
     * Cambia el tema
     */
    toggleTheme() {
        this.themeManager.toggleTheme();
    }

    /**
     * Maneja cambios de tema
     * @param {Object} themeInfo - Información del tema
     */
    onThemeChange(themeInfo) {
        // Actualizar tema del editor CodeMirror
        if (this.editor) {
            const theme = themeInfo.isDark ? 'material' : 'default';
            this.editor.setOption('theme', theme);
        }
    }

    /**
     * Establece el estado de procesamiento
     * @param {boolean} processing - Si está procesando
     */
    setProcessingState(processing) {
        const buttons = [this.elements.formatBtn, this.elements.minifyBtn];
        
        buttons.forEach(btn => {
            btn.disabled = processing;
            if (processing) {
                btn.classList.add('processing');
            } else {
                btn.classList.remove('processing');
            }
        });
        
        if (processing) {
            this.elements.validationStatus.textContent = 'Procesando...';
            this.elements.validationStatus.className = 'status-indicator processing';
        }
    }

    /**
     * Muestra un error en la barra de estado
     * @param {string} message - Mensaje de error
     */
    showError(message) {
        const originalText = this.elements.validationStatus.textContent;
        const originalClass = this.elements.validationStatus.className;
        
        this.elements.validationStatus.textContent = `⚠️ ${message}`;
        this.elements.validationStatus.className = 'status-indicator error';
        
        // Auto-restaurar después de 4 segundos
        setTimeout(() => {
            this.elements.validationStatus.textContent = originalText;
            this.elements.validationStatus.className = originalClass;
        }, 4000);
    }

    /**
     * Oculta el error (método mantenido por compatibilidad)
     */
    hideError() {
        // Ya no se usa el popup, pero mantenemos el método por compatibilidad
        if (this.elements.errorContainer) {
            this.elements.errorContainer.classList.add('hidden');
        }
    }

    /**
     * Muestra un mensaje temporal
     * @param {string} message - Mensaje a mostrar
     */
    showTemporaryMessage(message) {
        const originalText = this.elements.validationStatus.textContent;
        const originalClass = this.elements.validationStatus.className;
        
        this.elements.validationStatus.textContent = message;
        this.elements.validationStatus.className = 'status-indicator valid';
        
        setTimeout(() => {
            this.elements.validationStatus.textContent = originalText;
            this.elements.validationStatus.className = originalClass;
        }, 2000);
    }

    /**
     * Muestra mensaje de bienvenida
     */
    showWelcomeMessage() {
        const welcomeJSON = {
            "bienvenido": "JSON Visualizer",
            "version": "1.0",
            "características": [
                "Formateo automático",
                "Syntax highlighting",
                "Validación en tiempo real",
                "Detección de deeplinks",
                "Temas claro y oscuro",
                "Atajos de teclado"
            ],
            "atajos": {
                "formatear": "Ctrl/Cmd + Enter",
                "minificar": "Ctrl/Cmd + M",
                "limpiar": "Ctrl/Cmd + K",
                "tema": "Ctrl/Cmd + D"
            },
            "ejemplo_con_deeplinks": {
                "status": "success",
                "config": {
                    "transfer_deeplink": "mercadopago://transfer/calculator-router?flow_id=transfer&animated=true",
                    "amount_picker_deeplink": "mercadopago://amount_screen?flow=transfers&animated=false&currency=ARS"
                },
                "usuario": {
                    "nombre": "Juan Pérez",
                    "edad": 30,
                    "activo": true,
                    "wallet_deeplink": "mercadopago://wallet/home?user_id=12345"
                }
            }
        };
        
        this.editor.setValue(JSON.stringify(welcomeJSON, null, 2));
        this.updateBasicStats();
        this.validateInput();
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.jsonVisualizer = new JSONVisualizer();
});
