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
        this.currentWorkspace = 'editor';
        // Mantener panel inferior de deeplinks desactivado por ahora.
        // Cambiar a true para volver a mostrarlo en el editor.
        this.showInlineDeeplinkPanel = false;
        this.inspectorState = {
            deeplinks: [],
            filteredIndexes: [],
            selectedIndex: -1
        };
        
        this.init();
    }

    /**
     * Inicializa la aplicación
     */
    init() {
        this.initElements();
        this.initEditor();
        this.initDeeplinkVisualizer();
        this.loadStarterContent();
        this.initTextUtilities();
        this.initDeeplinkInspector();
        this.bindEvents();
        this.setupKeyboardShortcuts();
        this.switchWorkspace('editor');
        
        console.log('🎨 JSON Visualizer iniciado correctamente');
    }

    /**
     * Inicializa las referencias a elementos del DOM
     */
    initElements() {
        this.elements = {
            // Navegación por módulos
            workspaceTabs: Array.from(document.querySelectorAll('.workspace-tab[data-workspace]')),
            workspaceEditor: document.getElementById('workspace-editor'),
            workspaceText: document.getElementById('workspace-text'),
            workspaceInspector: document.getElementById('workspace-inspector'),

            // Editor
            editorContainer: document.getElementById('json-editor'),
            
            // Botones
            formatBtn: document.getElementById('format-btn'),
            minifyBtn: document.getElementById('minify-btn'),
            copyBtn: document.getElementById('copy-btn'),
            clearBtn: document.getElementById('clear-btn'),
            themeToggle: document.getElementById('theme-toggle'),
            
            // Estadísticas y estado
            editorStats: document.getElementById('editor-stats'),
            validationStatus: document.getElementById('validation-status'),
            cursorPosition: document.getElementById('cursor-position'),
            jsonType: document.getElementById('json-type'),
            fileSize: document.getElementById('file-size'),
            lineCount: document.getElementById('line-count'),

            // Text Utilities
            urlInput: document.getElementById('url-input'),
            urlOutput: document.getElementById('url-output'),
            urlMode: document.getElementById('url-mode'),
            urlAutoUpdate: document.getElementById('url-autoupdate'),
            urlPasteBtn: document.getElementById('url-paste-btn'),
            urlClearBtn: document.getElementById('url-clear-btn'),
            urlCopyBtn: document.getElementById('url-copy-btn'),
            urlEncodeBtn: document.getElementById('url-encode-btn'),
            urlDecodeBtn: document.getElementById('url-decode-btn'),
            urlStatus: document.getElementById('url-status'),
            urlInputStats: document.getElementById('url-input-stats'),
            urlOutputStats: document.getElementById('url-output-stats'),

            // Deeplink Inspector
            inspectorSearch: document.getElementById('inspector-search'),
            inspectorSummary: document.getElementById('inspector-summary'),
            inspectorFilterSummary: document.getElementById('inspector-filter-summary'),
            inspectorList: document.getElementById('inspector-list'),
            inspectorSelectedTitle: document.getElementById('inspector-selected-title'),
            inspectorRaw: document.getElementById('inspector-raw'),
            inspectorCopyRaw: document.getElementById('inspector-copy-raw'),
            inspectorScheme: document.getElementById('inspector-scheme'),
            inspectorHost: document.getElementById('inspector-host'),
            inspectorPath: document.getElementById('inspector-path'),
            inspectorParamCount: document.getElementById('inspector-param-count'),
            inspectorParams: document.getElementById('inspector-params'),
            inspectorPayloads: document.getElementById('inspector-payloads'),
            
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
     * Carga un JSON de ejemplo para arrancar el editor
     */
    loadStarterContent() {
        if (!this.editor || this.editor.getValue().trim()) {
            return;
        }

        const starterJSON = {
            project: 'JSON DevTools',
            version: '2.4.0',
            active: true,
            theme: 'dark',
            features: [
                'Syntax Highlighting',
                'Auto-formatting',
                'Validation',
                'Minification'
            ],
            author: {
                role: 'UX Developer',
                name: 'Lead Engineer'
            },
            stats: {
                downloads: 14608,
                stars: 892,
                forks: 124
            }
        };

        this.editor.setValue(JSON.stringify(starterJSON, null, 2));
        this.updateBasicStats();
        this.validateInput();
    }

    /**
     * Inicializa estado de Text Utilities
     */
    initTextUtilities() {
        this.updateTextUtilityStats();
        this.setUtilityStatus('Ready', 'info');
    }

    /**
     * Inicializa estado del Deeplink Inspector
     */
    initDeeplinkInspector() {
        this.renderInspectorList();
        this.renderInspectorDetail(null);
        this.updateInspectorCounters();
    }

    /**
     * Cambia entre vistas del workspace
     * @param {string} workspace - editor | text | inspector
     */
    switchWorkspace(workspace) {
        const availableWorkspaces = ['editor', 'text', 'inspector'];

        if (!availableWorkspaces.includes(workspace)) {
            return;
        }

        this.currentWorkspace = workspace;

        const sectionMap = {
            editor: this.elements.workspaceEditor,
            text: this.elements.workspaceText,
            inspector: this.elements.workspaceInspector
        };

        Object.entries(sectionMap).forEach(([key, section]) => {
            if (!section) return;
            section.classList.toggle('hidden', key !== workspace);
        });

        this.elements.workspaceTabs.forEach((tab) => {
            const isActive = tab.dataset.workspace === workspace;
            tab.classList.toggle('active', isActive);
        });

        if (workspace === 'editor' && this.editor) {
            setTimeout(() => {
                this.editor.refresh();
                this.updateBasicStats();
                this.validateInput();
                this.detectDeeplinks();
            }, 0);
        }

        if (workspace === 'inspector') {
            this.detectDeeplinks();
        }
    }

    /**
     * Vincula eventos a los elementos
     */
    bindEvents() {
        // Eventos de tabs del workspace
        this.elements.workspaceTabs.forEach((tab) => {
            tab.addEventListener('click', () => this.switchWorkspace(tab.dataset.workspace));
        });

        // Eventos de botones
        this.elements.formatBtn.addEventListener('click', () => this.formatJSON());
        this.elements.minifyBtn.addEventListener('click', () => this.minifyJSON());
        this.elements.copyBtn.addEventListener('click', () => this.copyOutput());
        this.elements.clearBtn.addEventListener('click', () => this.clearAll());
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Eventos de Text Utilities
        this.elements.urlInput.addEventListener('input', () => this.onTextUtilityInput());
        this.elements.urlMode.addEventListener('change', () => this.onTextUtilityModeChange());
        this.elements.urlAutoUpdate.addEventListener('change', () => this.onTextUtilityAutoUpdateChange());
        this.elements.urlPasteBtn.addEventListener('click', () => this.pasteTextUtilityInput());
        this.elements.urlClearBtn.addEventListener('click', () => this.clearTextUtility());
        this.elements.urlCopyBtn.addEventListener('click', () => this.copyTextUtilityOutput());
        this.elements.urlEncodeBtn.addEventListener('click', () => this.runUrlUtility('encode'));
        this.elements.urlDecodeBtn.addEventListener('click', () => this.runUrlUtility('decode'));

        // Eventos de Deeplink Inspector
        this.elements.inspectorSearch.addEventListener('input', () => this.onInspectorSearch());
        this.elements.inspectorCopyRaw.addEventListener('click', () => this.copyInspectorRaw());
        this.elements.inspectorList.addEventListener('click', (e) => this.onInspectorListClick(e));
        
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
            const isEditorWorkspace = this.currentWorkspace === 'editor';

            // Ctrl/Cmd + Enter: Formatear
            if (isEditorWorkspace && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                this.formatJSON();
            }
            
            // Ctrl/Cmd + M: Minificar
            if (isEditorWorkspace && (e.ctrlKey || e.metaKey) && e.key === 'm') {
                e.preventDefault();
                this.minifyJSON();
            }
            
            // Ctrl/Cmd + K: Limpiar
            if (isEditorWorkspace && (e.ctrlKey || e.metaKey) && e.key === 'k') {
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
     * Maneja cambios en el input de Text Utilities
     */
    onTextUtilityInput() {
        this.updateTextUtilityStats();

        if (this.elements.urlAutoUpdate.checked) {
            this.runUrlUtility();
        } else {
            this.setUtilityStatus('Auto-update desactivado', 'info');
        }
    }

    /**
     * Maneja cambios de modo en Text Utilities
     */
    onTextUtilityModeChange() {
        if (this.elements.urlAutoUpdate.checked) {
            this.runUrlUtility();
        } else {
            this.setUtilityStatus(`Modo: ${this.elements.urlMode.value}`, 'info');
        }
    }

    /**
     * Maneja toggle de auto-update
     */
    onTextUtilityAutoUpdateChange() {
        if (this.elements.urlAutoUpdate.checked) {
            this.runUrlUtility();
            return;
        }

        this.setUtilityStatus('Auto-update desactivado', 'info');
    }

    /**
     * Decide operación de URL a ejecutar
     * @param {string|null} forcedAction - encode | decode | null
     * @param {string} input - texto de entrada
     * @returns {string} operación
     */
    resolveUrlOperation(forcedAction, input) {
        if (forcedAction === 'encode' || forcedAction === 'decode') {
            return forcedAction;
        }

        const selectedMode = this.elements.urlMode.value;

        if (selectedMode === 'encode' || selectedMode === 'decode') {
            return selectedMode;
        }

        return this.looksUrlEncoded(input) ? 'decode' : 'encode';
    }

    /**
     * Heurística para detectar si un texto ya está URL-encoded
     * @param {string} text - texto a evaluar
     * @returns {boolean}
     */
    looksUrlEncoded(text) {
        return /%[0-9A-Fa-f]{2}/.test(text) || /\+/.test(text);
    }

    /**
     * Ejecuta transformación de URL
     * @param {string|null} forcedAction - encode | decode | null
     */
    runUrlUtility(forcedAction = null) {
        const input = this.elements.urlInput.value;

        if (!input.trim()) {
            this.elements.urlOutput.value = '';
            this.updateTextUtilityStats();
            this.setUtilityStatus('Ready', 'info');
            return;
        }

        const operation = this.resolveUrlOperation(forcedAction, input);

        try {
            let result = '';

            if (operation === 'encode') {
                result = encodeURIComponent(input);
                this.setUtilityStatus('Texto codificado', 'success');
            } else {
                result = decodeURIComponent(input.replace(/\+/g, '%20'));
                this.setUtilityStatus('Texto decodificado', 'success');
            }

            this.elements.urlOutput.value = result;
            this.updateTextUtilityStats();
        } catch (error) {
            this.setUtilityStatus('No se pudo procesar: contenido inválido', 'error');
            this.elements.urlOutput.value = '';
            this.updateTextUtilityStats();
        }
    }

    /**
     * Actualiza métricas de Text Utilities
     */
    updateTextUtilityStats() {
        const inputChars = this.elements.urlInput.value.length;
        const outputChars = this.elements.urlOutput.value.length;

        this.elements.urlInputStats.textContent = `${inputChars} chars`;
        this.elements.urlOutputStats.textContent = `${outputChars} chars`;
    }

    /**
     * Establece el mensaje de estado en Text Utilities
     * @param {string} message - texto de estado
     * @param {string} type - info | success | error
     */
    setUtilityStatus(message, type = 'info') {
        const status = this.elements.urlStatus;

        if (!status) {
            return;
        }

        status.textContent = message;
        status.className = 'utility-status';

        if (type) {
            status.classList.add(type);
        }
    }

    /**
     * Pega texto desde portapapeles en Text Utilities
     */
    async pasteTextUtilityInput() {
        try {
            const clipboardText = await navigator.clipboard.readText();
            this.elements.urlInput.value = clipboardText;
            this.onTextUtilityInput();
            this.setUtilityStatus('Contenido pegado', 'success');
        } catch (error) {
            this.setUtilityStatus('No se pudo leer el portapapeles', 'error');
        }
    }

    /**
     * Copia salida de Text Utilities
     */
    async copyTextUtilityOutput() {
        const output = this.elements.urlOutput.value;

        if (!output.trim()) {
            this.setUtilityStatus('No hay salida para copiar', 'error');
            return;
        }

        try {
            await navigator.clipboard.writeText(output);
            this.setUtilityStatus('Salida copiada', 'success');
        } catch (error) {
            const copied = this.fallbackCopySilent(output);
            this.setUtilityStatus(copied ? 'Salida copiada' : 'No se pudo copiar', copied ? 'success' : 'error');
        }
    }

    /**
     * Limpia campos de Text Utilities
     */
    clearTextUtility() {
        this.elements.urlInput.value = '';
        this.elements.urlOutput.value = '';
        this.updateTextUtilityStats();
        this.setUtilityStatus('Campos limpiados', 'info');
        this.elements.urlInput.focus();
    }

    /**
     * Maneja búsqueda en Deeplink Inspector
     */
    onInspectorSearch() {
        this.applyInspectorFilter();
        this.ensureInspectorSelection();
        this.renderInspectorList();
        this.renderInspectorDetail(this.getSelectedInspectorDeeplink());
        this.updateInspectorCounters();
    }

    /**
     * Maneja click en la lista de deeplinks del inspector
     * @param {MouseEvent} event - evento click
     */
    onInspectorListClick(event) {
        const targetButton = event.target.closest('.inspector-list-item');

        if (!targetButton) {
            return;
        }

        const selectedIndex = Number(targetButton.dataset.index);

        if (!Number.isNaN(selectedIndex)) {
            this.inspectorState.selectedIndex = selectedIndex;
            this.renderInspectorList();
            this.renderInspectorDetail(this.getSelectedInspectorDeeplink());
        }
    }

    /**
     * Copia raw URL del inspector
     */
    async copyInspectorRaw() {
        const raw = this.elements.inspectorRaw.value;

        if (!raw.trim()) {
            return;
        }

        const button = this.elements.inspectorCopyRaw;
        const originalText = button.textContent;

        try {
            await navigator.clipboard.writeText(raw);
            button.textContent = 'Copied';
        } catch (error) {
            const copied = this.fallbackCopySilent(raw);
            button.textContent = copied ? 'Copied' : 'Error';
        }

        setTimeout(() => {
            button.textContent = originalText;
        }, 1000);
    }

    /**
     * Actualiza estado del Deeplink Inspector
     * @param {Array} deeplinks - deeplinks detectados
     */
    updateDeeplinkInspector(deeplinks) {
        this.inspectorState.deeplinks = Array.isArray(deeplinks) ? deeplinks : [];
        this.applyInspectorFilter();
        this.ensureInspectorSelection();
        this.renderInspectorList();
        this.renderInspectorDetail(this.getSelectedInspectorDeeplink());
        this.updateInspectorCounters();
    }

    /**
     * Aplica filtro de búsqueda al listado del inspector
     */
    applyInspectorFilter() {
        const term = this.elements.inspectorSearch.value.trim().toLowerCase();

        this.inspectorState.filteredIndexes = this.inspectorState.deeplinks
            .map((deeplink, index) => ({ deeplink, index }))
            .filter(({ deeplink }) => {
                if (!term) {
                    return true;
                }

                const searchBag = [
                    deeplink.original || '',
                    deeplink.scheme || '',
                    deeplink.host || '',
                    deeplink.path || '',
                    ...Object.keys(deeplink.parameters || {}),
                    ...Object.values(deeplink.parameters || {}).map(String)
                ].join(' ').toLowerCase();

                return searchBag.includes(term);
            })
            .map(({ index }) => index);
    }

    /**
     * Asegura que haya selección válida en el inspector
     */
    ensureInspectorSelection() {
        const { filteredIndexes, selectedIndex } = this.inspectorState;

        if (filteredIndexes.length === 0) {
            this.inspectorState.selectedIndex = -1;
            return;
        }

        if (!filteredIndexes.includes(selectedIndex)) {
            this.inspectorState.selectedIndex = filteredIndexes[0];
        }
    }

    /**
     * Obtiene deeplink seleccionado en inspector
     * @returns {Object|null}
     */
    getSelectedInspectorDeeplink() {
        if (this.inspectorState.selectedIndex < 0) {
            return null;
        }

        return this.inspectorState.deeplinks[this.inspectorState.selectedIndex] || null;
    }

    /**
     * Renderiza listado del inspector
     */
    renderInspectorList() {
        const list = this.elements.inspectorList;
        const { filteredIndexes, deeplinks, selectedIndex } = this.inspectorState;

        list.innerHTML = '';

        if (filteredIndexes.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'inspector-empty';
            empty.textContent = deeplinks.length === 0
                ? 'No se detectaron deeplinks en el JSON.'
                : 'No hay resultados para ese filtro.';
            list.appendChild(empty);
            return;
        }

        filteredIndexes.forEach((originalIndex) => {
            const deeplink = deeplinks[originalIndex];
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'inspector-list-item';
            button.dataset.index = String(originalIndex);

            if (selectedIndex === originalIndex) {
                button.classList.add('active');
            }

            const paramsCount = Object.keys(deeplink.parameters || {}).length;
            const shortUrl = this.truncateText(deeplink.original || '', 72);

            button.innerHTML = `
                <div class="inspector-list-item-top">
                    <span class="inspector-list-title">${deeplink.scheme || 'deeplink'}://${deeplink.host || ''}</span>
                    <span class="inspector-list-badge">${paramsCount} params</span>
                </div>
                <div class="inspector-list-url">${this.escapeHtml(shortUrl)}</div>
            `;

            list.appendChild(button);
        });
    }

    /**
     * Renderiza detalle del deeplink seleccionado
     * @param {Object|null} deeplink - deeplink seleccionado
     */
    renderInspectorDetail(deeplink) {
        if (!deeplink) {
            this.elements.inspectorSelectedTitle.textContent = 'Selecciona un deeplink';
            this.elements.inspectorRaw.value = '';
            this.elements.inspectorScheme.textContent = '-';
            this.elements.inspectorHost.textContent = '-';
            this.elements.inspectorPath.textContent = '-';
            this.elements.inspectorParamCount.textContent = '0';
            this.elements.inspectorParams.innerHTML = '<div class="inspector-empty">Sin parámetros para mostrar.</div>';
            this.elements.inspectorPayloads.innerHTML = '<div class="inspector-empty">Sin payloads detectados.</div>';
            return;
        }

        this.elements.inspectorSelectedTitle.textContent = deeplink.path || deeplink.original;
        this.elements.inspectorRaw.value = deeplink.original || '';
        this.elements.inspectorScheme.textContent = deeplink.scheme || '-';
        this.elements.inspectorHost.textContent = deeplink.host || '-';
        this.elements.inspectorPath.textContent = deeplink.path || '/';
        this.elements.inspectorParamCount.textContent = String(Object.keys(deeplink.parameters || {}).length);

        const parameters = deeplink.parameters || {};
        const payloads = this.collectInspectorPayloads(parameters);

        this.renderInspectorParams(parameters, payloads);
        this.renderInspectorPayloads(payloads);
    }

    /**
     * Renderiza parámetros del deeplink
     * @param {Object} parameters - parámetros
     * @param {Array} payloads - payloads detectados
     */
    renderInspectorParams(parameters, payloads = []) {
        const container = this.elements.inspectorParams;
        container.innerHTML = '';

        const payloadKeys = new Set(payloads.map(({ key }) => key));
        const entries = Object.entries(parameters).filter(([key]) => !payloadKeys.has(key));

        if (entries.length === 0) {
            container.innerHTML = '<div class="inspector-empty">Sin parámetros para mostrar.</div>';
            return;
        }

        entries.forEach(([key, value]) => {
            const item = document.createElement('div');
            item.className = 'inspector-param-item';
            item.innerHTML = `
                <strong>${this.escapeHtml(key)}</strong>
                <code>${this.escapeHtml(String(value))}</code>
            `;
            container.appendChild(item);
        });
    }

    /**
     * Renderiza payloads JSON detectados en parámetros
     * @param {Array} payloads - payloads detectados
     */
    renderInspectorPayloads(payloads) {
        const container = this.elements.inspectorPayloads;
        container.innerHTML = '';

        if (payloads.length === 0) {
            container.innerHTML = '<div class="inspector-empty">Sin payloads JSON detectados.</div>';
            return;
        }

        payloads.forEach(({ key, parsed }) => {
            const item = document.createElement('div');
            item.className = 'inspector-payload-item';
            item.innerHTML = `
                <h5>${this.escapeHtml(key)}</h5>
                <pre class="inspector-json">${this.syntaxHighlightJSON(parsed)}</pre>
            `;
            container.appendChild(item);
        });
    }

    /**
     * Genera HTML con resaltado de sintaxis JSON para payloads del inspector
     * @param {any} value - valor JSON parseado
     * @returns {string}
     */
    syntaxHighlightJSON(value) {
        const json = JSON.stringify(value, null, 2);

        if (!json) {
            return '';
        }

        const tokenRegex = /"(?:\\.|[^"\\])*"|[-]?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|\btrue\b|\bfalse\b|\bnull\b|[{}[\],:]/g;
        let highlighted = '';
        let lastIndex = 0;
        let match = null;

        while ((match = tokenRegex.exec(json)) !== null) {
            highlighted += this.escapeHtml(json.slice(lastIndex, match.index));

            const token = match[0];
            const tokenClass = this.getJSONTokenClass(token, json, match.index);
            highlighted += `<span class="inspector-json-${tokenClass}">${this.escapeHtml(token)}</span>`;
            lastIndex = tokenRegex.lastIndex;
        }

        highlighted += this.escapeHtml(json.slice(lastIndex));
        return highlighted;
    }

    /**
     * Determina clase de token para resaltado JSON
     * @param {string} token - token detectado
     * @param {string} source - JSON completo
     * @param {number} index - índice del token en source
     * @returns {string}
     */
    getJSONTokenClass(token, source, index) {
        if (token.startsWith('"')) {
            const afterToken = source.slice(index + token.length);
            return /^\s*:/.test(afterToken) ? 'key' : 'string';
        }

        if (/^-?\d/.test(token)) {
            return 'number';
        }

        if (token === 'true' || token === 'false') {
            return 'boolean';
        }

        if (token === 'null') {
            return 'null';
        }

        return 'punctuation';
    }

    /**
     * Detecta payloads JSON en valores de parámetros
     * @param {Object} parameters - parámetros deeplink
     * @returns {Array}
     */
    collectInspectorPayloads(parameters) {
        const payloads = [];

        Object.entries(parameters).forEach(([key, value]) => {
            const parsed = this.tryParsePayloadJSON(String(value));

            if (parsed !== null) {
                payloads.push({ key, parsed });
            }
        });

        return payloads;
    }

    /**
     * Intenta parsear valor como JSON directo o URL-decoded
     * @param {string} rawValue - valor a parsear
     * @returns {Object|null}
     */
    tryParsePayloadJSON(rawValue) {
        const candidates = [rawValue];

        try {
            const decoded = decodeURIComponent(rawValue);
            if (decoded !== rawValue) {
                candidates.push(decoded);
            }
        } catch (error) {
            // Ignorar valores no codificados
        }

        try {
            const decodedWithPlus = decodeURIComponent(rawValue.replace(/\+/g, '%20'));
            if (!candidates.includes(decodedWithPlus)) {
                candidates.push(decodedWithPlus);
            }
        } catch (error) {
            // Ignorar valores no codificados
        }

        for (const candidate of candidates) {
            try {
                const parsed = JSON.parse(candidate);

                if (parsed && typeof parsed === 'object') {
                    return parsed;
                }
            } catch (error) {
                // Continuar con siguiente candidato
            }
        }

        return null;
    }

    /**
     * Actualiza contadores del inspector
     */
    updateInspectorCounters() {
        const total = this.inspectorState.deeplinks.length;
        const visible = this.inspectorState.filteredIndexes.length;

        this.elements.inspectorSummary.textContent = `${total} detectados`;
        this.elements.inspectorFilterSummary.textContent = `${visible} visibles`;
    }

    /**
     * Escapa HTML para renderizado seguro
     * @param {string} text - texto a escapar
     * @returns {string}
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Trunca texto largo para celdas del inspector
     * @param {string} text - texto original
     * @param {number} maxLength - longitud máxima
     * @returns {string}
     */
    truncateText(text, maxLength = 72) {
        if (!text || text.length <= maxLength) {
            return text;
        }

        return `${text.slice(0, maxLength)}...`;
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
            this.updateInlineDeeplinkPanel([]);
            this.updateDeeplinkInspector([]);
            return;
        }

        try {
            const deeplinks = this.deeplinkDetector.detectDeeplinks(content);
            this.updateInlineDeeplinkPanel(deeplinks);
            this.updateDeeplinkInspector(deeplinks);
            
            // Actualizar estadísticas si hay deeplinks
            if (deeplinks.length > 0) {
                const stats = this.deeplinkDetector.getDeeplinkStats(deeplinks);
                console.log('Deeplinks detectados:', stats);
            }
        } catch (error) {
            console.warn('Error detectando deeplinks:', error);
            this.updateInlineDeeplinkPanel([]);
            this.updateDeeplinkInspector([]);
        }
    }

    /**
     * Muestra/oculta el panel de deeplinks inline del editor
     * @param {Array} deeplinks - deeplinks detectados
     */
    updateInlineDeeplinkPanel(deeplinks) {
        if (!this.deeplinkVisualizer) {
            return;
        }

        if (!this.showInlineDeeplinkPanel) {
            this.deeplinkVisualizer.clear();
            return;
        }

        this.deeplinkVisualizer.updateDeeplinks(deeplinks);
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
     * Copia texto silenciosamente sin tocar estado del editor
     * @param {string} text - Texto a copiar
     * @returns {boolean}
     */
    fallbackCopySilent(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();

        let copied = false;

        try {
            copied = document.execCommand('copy');
        } catch (error) {
            copied = false;
        }

        document.body.removeChild(textarea);
        return copied;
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
        this.updateDeeplinkInspector([]);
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

}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.jsonVisualizer = new JSONVisualizer();
});
