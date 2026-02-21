/**
 * Deeplink Detector - Detecta y parsea deeplinks en JSONs
 */

class DeeplinkDetector {
    constructor() {
        // Regex para detectar custom schemes y universal links
        this.deeplinkRegex = /\b(?:[a-z][a-z0-9+.-]*:\/\/[^\s"'<>]+|https?:\/\/[^\s"'<>]+)/gi;
        
        // Schemes conocidos, se pueden ampliar dinámicamente
        this.supportedSchemes = ['mercadopago', 'http', 'https'];
    }

    /**
     * Detecta todos los deeplinks en un texto JSON
     * @param {string} jsonText - Texto JSON a analizar
     * @returns {Array} - Array de objetos deeplink parseados
     */
    detectDeeplinks(jsonText) {
        if (!jsonText || typeof jsonText !== 'string') {
            return [];
        }

        const matches = jsonText.match(this.deeplinkRegex);
        if (!matches) {
            return [];
        }

        // Remover duplicados y parsear cada deeplink
        const uniqueDeeplinks = [...new Set(matches)];
        return uniqueDeeplinks.map(deeplink => this.parseDeeplink(deeplink));
    }

    /**
     * Parsea un deeplink individual
     * @param {string} deeplink - URL del deeplink
     * @returns {Object} - Objeto con componentes parseados
     */
    parseDeeplink(deeplink) {
        try {
            // Crear URL object para parsing fácil
            const url = new URL(deeplink);
            
            const parsed = {
                original: deeplink,
                scheme: url.protocol.replace(':', ''),
                host: url.hostname || null,
                path: url.pathname || '/',
                query: url.search,
                parameters: this.parseQueryParameters(url.search),
                hash: url.hash || null,
                isValid: true
            };

            return parsed;
        } catch (error) {
            // Si falla el parsing con URL, intentar parsing manual
            return this.manualParseDeeplink(deeplink);
        }
    }

    /**
     * Parsing manual para deeplinks que no funcionan con URL()
     * @param {string} deeplink - Deeplink a parsear
     * @returns {Object} - Objeto parseado
     */
    manualParseDeeplink(deeplink) {
        const parsed = {
            original: deeplink,
            scheme: null,
            host: null,
            path: '/',
            query: '',
            parameters: {},
            hash: null,
            isValid: false
        };

        try {
            // Extraer scheme
            const schemeMatch = deeplink.match(/^([^:]+):\/\//);
            if (schemeMatch) {
                parsed.scheme = schemeMatch[1];
            }

            // Extraer path y query
            const pathQueryMatch = deeplink.match(/^([^:]+):\/\/([^?#]*)(\?[^#]*)?(#.*)?$/);
            if (pathQueryMatch) {
                parsed.path = '/' + (pathQueryMatch[2] || '');
                parsed.query = pathQueryMatch[3] || '';
                parsed.hash = pathQueryMatch[4] || null;
                parsed.parameters = this.parseQueryParameters(parsed.query);
                parsed.isValid = true;
            }

        } catch (error) {
            console.warn('Error parsing deeplink:', deeplink, error);
        }

        return parsed;
    }

    /**
     * Parsea los parámetros de query string
     * @param {string} queryString - String de parámetros (?param1=value1&param2=value2)
     * @returns {Object} - Objeto con parámetros parseados
     */
    parseQueryParameters(queryString) {
        const params = {};
        
        if (!queryString) {
            return params;
        }

        // Remover el ? inicial si existe
        const cleanQuery = queryString.startsWith('?') ? queryString.slice(1) : queryString;
        
        if (!cleanQuery) {
            return params;
        }

        // Dividir por & y parsear cada parámetro
        cleanQuery.split('&').forEach(param => {
            const [key, value] = param.split('=');
            if (key) {
                params[decodeURIComponent(key)] = value ? decodeURIComponent(value) : '';
            }
        });

        return params;
    }

    /**
     * Obtiene estadísticas de los deeplinks detectados
     * @param {Array} deeplinks - Array de deeplinks parseados
     * @returns {Object} - Estadísticas
     */
    getDeeplinkStats(deeplinks) {
        if (!deeplinks || deeplinks.length === 0) {
            return {
                total: 0,
                valid: 0,
                invalid: 0,
                schemes: {}
            };
        }

        const stats = {
            total: deeplinks.length,
            valid: 0,
            invalid: 0,
            schemes: {}
        };

        deeplinks.forEach(deeplink => {
            // Contar válidos/inválidos
            if (deeplink.isValid) {
                stats.valid++;
            } else {
                stats.invalid++;
            }

            // Contar schemes
            if (deeplink.scheme) {
                stats.schemes[deeplink.scheme] = (stats.schemes[deeplink.scheme] || 0) + 1;
            }
        });

        return stats;
    }

    /**
     * Valida si un string parece ser un deeplink
     * @param {string} text - Texto a validar
     * @returns {boolean} - true si parece un deeplink
     */
    looksLikeDeeplink(text) {
        if (!text || typeof text !== 'string') {
            return false;
        }

        return /\b(?:[a-z][a-z0-9+.-]*:\/\/[^\s"'<>]+|https?:\/\/[^\s"'<>]+)/i.test(text);
    }

    /**
     * Formatea un deeplink para mostrar de forma legible
     * @param {Object} deeplink - Deeplink parseado
     * @returns {string} - Deeplink formateado
     */
    formatDeeplink(deeplink) {
        if (!deeplink || !deeplink.original) {
            return '';
        }

        // Si es muy largo, truncar
        const maxLength = 60;
        if (deeplink.original.length > maxLength) {
            return deeplink.original.substring(0, maxLength) + '...';
        }

        return deeplink.original;
    }

    /**
     * Obtiene una descripción amigable del deeplink
     * @param {Object} deeplink - Deeplink parseado
     * @returns {string} - Descripción amigable
     */
    getDeeplinkDescription(deeplink) {
        if (!deeplink) {
            return 'Deeplink detectado';
        }

        if (deeplink.scheme) {
            return `Deeplink (${deeplink.scheme})`;
        }

        return 'Deeplink detectado';
    }
}

// Exportar para uso global
window.DeeplinkDetector = DeeplinkDetector;
