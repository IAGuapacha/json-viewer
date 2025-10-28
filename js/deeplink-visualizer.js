/**
 * Deeplink Visualizer - Componente UI para mostrar deeplinks parseados
 */

class DeeplinkVisualizer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.isVisible = false;
        this.isCollapsed = false;
        this.deeplinks = [];
        
        this.init();
    }

    /**
     * Inicializa el visualizador
     */
    init() {
        if (!this.container) {
            console.error('Container para DeeplinkVisualizer no encontrado');
            return;
        }

        this.createPanelStructure();
        this.bindEvents();
    }

    /**
     * Crea la estructura HTML del panel
     */
    createPanelStructure() {
        this.container.innerHTML = `
            <div class="deeplinks-panel hidden" id="deeplinks-panel">
                <div class="deeplinks-header">
                    <div class="deeplinks-title">
                        <span class="deeplinks-icon">🔗</span>
                        <span class="deeplinks-text">Deeplinks Detectados</span>
                        <span class="deeplinks-count">(0)</span>
                    </div>
                    <button class="deeplinks-toggle" id="deeplinks-toggle" title="Colapsar/Expandir">
                        <span class="toggle-icon">↕️</span>
                    </button>
                </div>
                <div class="deeplinks-content" id="deeplinks-content">
                    <div class="deeplinks-list" id="deeplinks-list">
                        <!-- Los deeplinks se insertarán aquí -->
                    </div>
                </div>
            </div>
        `;

        // Referencias a elementos
        this.panel = this.container.querySelector('#deeplinks-panel');
        this.toggleBtn = this.container.querySelector('#deeplinks-toggle');
        this.content = this.container.querySelector('#deeplinks-content');
        this.list = this.container.querySelector('#deeplinks-list');
        this.countSpan = this.container.querySelector('.deeplinks-count');
    }

    /**
     * Vincula eventos del panel
     */
    bindEvents() {
        if (this.toggleBtn) {
            this.toggleBtn.addEventListener('click', () => this.toggleCollapse());
        }
    }

    /**
     * Actualiza el panel con nuevos deeplinks
     * @param {Array} deeplinks - Array de deeplinks parseados
     */
    updateDeeplinks(deeplinks) {
        this.deeplinks = deeplinks || [];
        
        if (this.deeplinks.length === 0) {
            this.hide();
            return;
        }

        this.updateCount();
        this.renderDeeplinks();
        this.show();
    }

    /**
     * Actualiza el contador de deeplinks
     */
    updateCount() {
        if (this.countSpan) {
            this.countSpan.textContent = `(${this.deeplinks.length})`;
        }
    }

    /**
     * Renderiza la lista de deeplinks
     */
    renderDeeplinks() {
        if (!this.list) return;

        this.list.innerHTML = '';

        this.deeplinks.forEach((deeplink, index) => {
            const deeplinkCard = this.createDeeplinkCard(deeplink, index);
            this.list.appendChild(deeplinkCard);
        });
    }

    /**
     * Crea una card para un deeplink individual
     * @param {Object} deeplink - Deeplink parseado
     * @param {number} index - Índice del deeplink
     * @returns {HTMLElement} - Elemento de la card
     */
    createDeeplinkCard(deeplink, index) {
        const card = document.createElement('div');
        card.className = 'deeplink-card';
        card.setAttribute('data-index', index);

        const formattedUrl = this.escapeHtml(deeplink.original);
        const shortUrl = this.truncateText(formattedUrl, 80);
        const description = this.getDeeplinkDescription(deeplink);

        card.innerHTML = `
            <div class="deeplink-header">
                <div class="deeplink-url" title="${formattedUrl}">
                    ${shortUrl}
                </div>
                <div class="deeplink-actions">
                    <button class="btn-copy-deeplink" data-text="${formattedUrl}" title="Copiar deeplink completo">
                        📋
                    </button>
                </div>
            </div>
            
            <div class="deeplink-description">
                ${description}
            </div>
            
            <div class="deeplink-details">
                <div class="deeplink-info-row">
                    <span class="info-label">📱 Scheme:</span>
                    <span class="info-value">${deeplink.scheme || 'N/A'}</span>
                    <button class="btn-copy-small" data-text="${deeplink.scheme || ''}" title="Copiar scheme">📋</button>
                </div>
                
                ${deeplink.host ? `
                <div class="deeplink-info-row">
                    <span class="info-label">🌐 Host:</span>
                    <span class="info-value">${deeplink.host}</span>
                    <button class="btn-copy-small" data-text="${deeplink.host}" title="Copiar host">📋</button>
                </div>
                ` : ''}
                
                <div class="deeplink-info-row">
                    <span class="info-label">📂 Path:</span>
                    <span class="info-value">${deeplink.path || '/'}</span>
                    <button class="btn-copy-small" data-text="${deeplink.path || '/'}" title="Copiar path">📋</button>
                </div>
                
                ${this.renderParameters(deeplink.parameters)}
            </div>
        `;

        // Agregar eventos de copia
        this.addCopyEvents(card);

        return card;
    }

    /**
     * Renderiza los parámetros de un deeplink
     * @param {Object} parameters - Parámetros del deeplink
     * @returns {string} - HTML de los parámetros
     */
    renderParameters(parameters) {
        if (!parameters || Object.keys(parameters).length === 0) {
            return `
                <div class="deeplink-info-row">
                    <span class="info-label">🔧 Parámetros:</span>
                    <span class="info-value-empty">Ninguno</span>
                </div>
            `;
        }

        const paramCount = Object.keys(parameters).length;
        let html = `
            <div class="deeplink-info-row">
                <span class="info-label">🔧 Parámetros (${paramCount}):</span>
                <button class="btn-copy-small" data-text="${this.formatParametersForCopy(parameters)}" title="Copiar todos los parámetros">📋</button>
            </div>
            <div class="parameters-list">
        `;

        Object.entries(parameters).forEach(([key, value]) => {
            const escapedKey = this.escapeHtml(key);
            
            // Intentar parsear y formatear si es JSON
            let displayValue = value;
            let isJSON = false;
            try {
                const parsed = JSON.parse(value);
                if (typeof parsed === 'object' && parsed !== null) {
                    displayValue = JSON.stringify(parsed, null, 2);
                    isJSON = true;
                }
            } catch (e) {
                // No es JSON válido, usar valor original
            }
            
            const escapedValue = this.escapeHtml(displayValue);
            // Escapar comillas para el atributo HTML
            const paramText = String(value).replace(/"/g, '&quot;');
            
            html += `
                <div class="parameter-item ${isJSON ? 'json-param' : ''}">
                    <div class="param-content">
                        <span class="param-key">${escapedKey}:</span>
                        <span class="param-value ${isJSON ? 'json-value' : ''}">${isJSON ? escapedValue : '"' + escapedValue + '"'}</span>
                    </div>
                    <button class="btn-copy-small" data-text="${paramText}" title="Copiar valor">📋</button>
                </div>
            `;
        });

        html += '</div>';
        return html;
    }

    /**
     * Agrega eventos de copia a una card
     * @param {HTMLElement} card - Elemento de la card
     */
    addCopyEvents(card) {
        const copyButtons = card.querySelectorAll('[class*="btn-copy"]');
        
        copyButtons.forEach(button => {
            button.addEventListener('click', async (e) => {
                e.preventDefault();
                let textToCopy = button.getAttribute('data-text');
                
                if (textToCopy) {
                    // Decodificar entidades HTML
                    textToCopy = textToCopy.replace(/&quot;/g, '"')
                                           .replace(/&amp;/g, '&')
                                           .replace(/&lt;/g, '<')
                                           .replace(/&gt;/g, '>');
                    
                    try {
                        await navigator.clipboard.writeText(textToCopy);
                        this.showCopyFeedback(button);
                    } catch (error) {
                        this.fallbackCopy(textToCopy);
                        this.showCopyFeedback(button);
                    }
                }
            });
        });
    }

    /**
     * Muestra feedback visual al copiar
     * @param {HTMLElement} button - Botón que se presionó
     */
    showCopyFeedback(button) {
        const originalText = button.textContent;
        button.textContent = '✅';
        button.style.color = 'var(--success-color)';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.color = '';
        }, 1000);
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
        } catch (error) {
            console.warn('No se pudo copiar al portapapeles');
        }
        
        document.body.removeChild(textarea);
    }

    /**
     * Formatea parámetros para copia
     * @param {Object} parameters - Parámetros a formatear
     * @returns {string} - Parámetros formateados
     */
    formatParametersForCopy(parameters) {
        return Object.entries(parameters)
            .map(([key, value]) => `${key}=${value}`)
            .join('&');
    }

    /**
     * Obtiene descripción de un deeplink
     * @param {Object} deeplink - Deeplink parseado
     * @returns {string} - Descripción
     */
    getDeeplinkDescription(deeplink) {
        if (!deeplink) {
            return '📱 Deeplink detectado';
        }

        if (deeplink.scheme) {
            return `📱 Deeplink (${deeplink.scheme})`;
        }

        return '📱 Deeplink detectado';
    }

    /**
     * Colapsa/expande el panel
     */
    toggleCollapse() {
        this.isCollapsed = !this.isCollapsed;
        
        if (this.isCollapsed) {
            this.content.style.display = 'none';
            this.toggleBtn.querySelector('.toggle-icon').textContent = '↕️';
            this.toggleBtn.title = 'Expandir';
        } else {
            this.content.style.display = 'block';
            this.toggleBtn.querySelector('.toggle-icon').textContent = '↕️';
            this.toggleBtn.title = 'Colapsar';
        }
    }

    /**
     * Muestra el panel
     */
    show() {
        if (this.panel) {
            this.panel.classList.remove('hidden');
            this.isVisible = true;
        }
    }

    /**
     * Oculta el panel
     */
    hide() {
        if (this.panel) {
            this.panel.classList.add('hidden');
            this.isVisible = false;
        }
    }

    /**
     * Verifica si el panel está visible
     * @returns {boolean}
     */
    isShown() {
        return this.isVisible;
    }

    /**
     * Limpia el panel
     */
    clear() {
        this.deeplinks = [];
        if (this.list) {
            this.list.innerHTML = '';
        }
        this.updateCount();
        this.hide();
    }

    /**
     * Escapa HTML para prevenir XSS
     * @param {string} text - Texto a escapar
     * @returns {string} - Texto escapado
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Trunca texto si es muy largo
     * @param {string} text - Texto a truncar
     * @param {number} maxLength - Longitud máxima
     * @returns {string} - Texto truncado
     */
    truncateText(text, maxLength) {
        if (!text || text.length <= maxLength) {
            return text;
        }
        return text.substring(0, maxLength) + '...';
    }
}

// Exportar para uso global
window.DeeplinkVisualizer = DeeplinkVisualizer;
