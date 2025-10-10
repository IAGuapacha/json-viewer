/**
 * JSON Formatter - Funciones para formatear y minificar JSON
 */

class JSONFormatter {
    constructor() {
        this.indentSize = 2;
        this.maxDepth = 100;
    }

    /**
     * Formatea un JSON con indentación y colores
     * @param {string} jsonString - String JSON a formatear
     * @param {number} indent - Tamaño de indentación (default: 2)
     * @returns {Object} - {success: boolean, result: string, error?: string}
     */
    format(jsonString, indent = 2) {
        try {
            // Validar que no esté vacío
            if (!jsonString || jsonString.trim() === '') {
                return {
                    success: false,
                    error: 'El JSON está vacío'
                };
            }

            // Parsear el JSON para validar sintaxis
            const parsed = JSON.parse(jsonString);
            
            // Formatear con indentación
            const formatted = JSON.stringify(parsed, null, indent);
            
            return {
                success: true,
                result: formatted
            };
        } catch (error) {
            return {
                success: false,
                error: this.parseError(error.message),
                position: this.getErrorPosition(error.message, jsonString)
            };
        }
    }

    /**
     * Minifica un JSON removiendo espacios innecesarios
     * @param {string} jsonString - String JSON a minificar
     * @returns {Object} - {success: boolean, result: string, error?: string}
     */
    minify(jsonString) {
        try {
            if (!jsonString || jsonString.trim() === '') {
                return {
                    success: false,
                    error: 'El JSON está vacío'
                };
            }

            const parsed = JSON.parse(jsonString);
            const minified = JSON.stringify(parsed);
            
            return {
                success: true,
                result: minified
            };
        } catch (error) {
            return {
                success: false,
                error: this.parseError(error.message),
                position: this.getErrorPosition(error.message, jsonString)
            };
        }
    }

    /**
     * Convierte errores de JSON en mensajes más amigables
     * @param {string} errorMessage - Mensaje de error original
     * @returns {string} - Mensaje de error amigable
     */
    parseError(errorMessage) {
        const errorMap = {
            'Unexpected token': 'Token inesperado',
            'Unexpected end of JSON input': 'JSON incompleto - falta cerrar llaves, corchetes o comillas',
            'Expected property name': 'Se esperaba el nombre de una propiedad entre comillas',
            'Unexpected string': 'String inesperado - revisa las comas y dos puntos',
            'Unexpected number': 'Número inesperado en esta posición',
            'Unterminated string': 'String sin cerrar - falta comilla de cierre',
            'Invalid number': 'Número inválido',
            'Invalid escape sequence': 'Secuencia de escape inválida'
        };

        for (const [key, value] of Object.entries(errorMap)) {
            if (errorMessage.includes(key)) {
                return value;
            }
        }

        return errorMessage;
    }

    /**
     * Intenta extraer la posición del error del mensaje
     * @param {string} errorMessage - Mensaje de error
     * @param {string} jsonString - JSON original
     * @returns {Object|null} - {line: number, column: number} o null
     */
    getErrorPosition(errorMessage, jsonString) {
        try {
            // Buscar patrones comunes de posición en errores
            const positionMatch = errorMessage.match(/position (\d+)/i);
            if (positionMatch) {
                const position = parseInt(positionMatch[1]);
                return this.getLineAndColumn(jsonString, position);
            }

            // Buscar línea específica
            const lineMatch = errorMessage.match(/line (\d+)/i);
            if (lineMatch) {
                return { line: parseInt(lineMatch[1]), column: null };
            }

            return null;
        } catch (e) {
            return null;
        }
    }

    /**
     * Convierte una posición de carácter a línea y columna
     * @param {string} text - Texto completo
     * @param {number} position - Posición del carácter
     * @returns {Object} - {line: number, column: number}
     */
    getLineAndColumn(text, position) {
        const lines = text.substring(0, position).split('\n');
        return {
            line: lines.length,
            column: lines[lines.length - 1].length + 1
        };
    }

    /**
     * Obtiene estadísticas del JSON
     * @param {string} jsonString - String JSON
     * @returns {Object} - Estadísticas del JSON
     */
    getStats(jsonString) {
        try {
            if (!jsonString || jsonString.trim() === '') {
                return {
                    characters: 0,
                    lines: 0,
                    size: '0 B',
                    valid: false
                };
            }

            const parsed = JSON.parse(jsonString);
            const lines = jsonString.split('\n').length;
            const characters = jsonString.length;
            const bytes = new Blob([jsonString]).size;
            
            return {
                characters,
                lines,
                size: this.formatBytes(bytes),
                valid: true,
                type: Array.isArray(parsed) ? 'Array' : typeof parsed,
                keys: this.countKeys(parsed)
            };
        } catch (error) {
            const lines = jsonString.split('\n').length;
            const characters = jsonString.length;
            const bytes = new Blob([jsonString]).size;
            
            return {
                characters,
                lines,
                size: this.formatBytes(bytes),
                valid: false,
                error: this.parseError(error.message)
            };
        }
    }

    /**
     * Cuenta las claves en un objeto JSON
     * @param {any} obj - Objeto a analizar
     * @returns {number} - Número de claves
     */
    countKeys(obj) {
        if (typeof obj !== 'object' || obj === null) {
            return 0;
        }

        let count = 0;
        
        if (Array.isArray(obj)) {
            count = obj.length;
            for (const item of obj) {
                count += this.countKeys(item);
            }
        } else {
            count = Object.keys(obj).length;
            for (const value of Object.values(obj)) {
                count += this.countKeys(value);
            }
        }

        return count;
    }

    /**
     * Formatea bytes en unidades legibles
     * @param {number} bytes - Número de bytes
     * @returns {string} - Tamaño formateado
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 B';
        
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    /**
     * Valida si un string es JSON válido
     * @param {string} jsonString - String a validar
     * @returns {boolean} - true si es válido
     */
    isValidJSON(jsonString) {
        try {
            JSON.parse(jsonString);
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Escapa caracteres especiales para mostrar en HTML
     * @param {string} text - Texto a escapar
     * @returns {string} - Texto escapado
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Exportar para uso global
window.JSONFormatter = JSONFormatter;
