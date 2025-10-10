/**
 * JSON Validator - Funciones para validar y analizar JSON
 */

class JSONValidator {
    constructor() {
        this.commonErrors = [
            {
                pattern: /,(\s*[}\]])/g,
                message: 'Coma innecesaria antes de cerrar objeto o array',
                fix: (match, p1) => p1
            },
            {
                pattern: /([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g,
                message: 'Las claves deben estar entre comillas dobles',
                fix: (match, p1, p2) => `${p1}"${p2}":`
            },
            {
                pattern: /'([^']*)'/g,
                message: 'Usar comillas dobles en lugar de simples',
                fix: (match, p1) => `"${p1}"`
            }
        ];
    }

    /**
     * Valida un JSON y proporciona información detallada
     * @param {string} jsonString - String JSON a validar
     * @returns {Object} - Resultado de la validación
     */
    validate(jsonString) {
        const result = {
            isValid: false,
            errors: [],
            warnings: [],
            suggestions: [],
            stats: null
        };

        // Verificar si está vacío
        if (!jsonString || jsonString.trim() === '') {
            result.errors.push({
                type: 'empty',
                message: 'El JSON está vacío',
                line: 1,
                column: 1
            });
            return result;
        }

        try {
            // Intentar parsear
            const parsed = JSON.parse(jsonString);
            result.isValid = true;
            result.stats = this.analyzeStructure(parsed);
            
            // Buscar advertencias y sugerencias
            result.warnings = this.findWarnings(jsonString, parsed);
            result.suggestions = this.getSuggestions(jsonString, parsed);
            
        } catch (error) {
            result.isValid = false;
            result.errors.push(this.parseError(error, jsonString));
            
            // Intentar sugerir correcciones
            result.suggestions = this.suggestFixes(jsonString, error);
        }

        return result;
    }

    /**
     * Analiza la estructura del JSON parseado
     * @param {any} parsed - Objeto JSON parseado
     * @returns {Object} - Estadísticas de la estructura
     */
    analyzeStructure(parsed) {
        const stats = {
            type: Array.isArray(parsed) ? 'array' : typeof parsed,
            depth: this.getMaxDepth(parsed),
            totalKeys: 0,
            totalValues: 0,
            dataTypes: {}
        };

        this.analyzeObject(parsed, stats, 0);
        
        return stats;
    }

    /**
     * Analiza recursivamente un objeto para obtener estadísticas
     * @param {any} obj - Objeto a analizar
     * @param {Object} stats - Objeto de estadísticas
     * @param {number} currentDepth - Profundidad actual
     */
    analyzeObject(obj, stats, currentDepth) {
        if (obj === null || obj === undefined) {
            this.incrementDataType(stats, 'null');
            stats.totalValues++;
            return;
        }

        const type = Array.isArray(obj) ? 'array' : typeof obj;
        this.incrementDataType(stats, type);

        if (type === 'object') {
            const keys = Object.keys(obj);
            stats.totalKeys += keys.length;
            
            for (const [key, value] of Object.entries(obj)) {
                stats.totalValues++;
                this.analyzeObject(value, stats, currentDepth + 1);
            }
        } else if (type === 'array') {
            stats.totalValues += obj.length;
            
            for (const item of obj) {
                this.analyzeObject(item, stats, currentDepth + 1);
            }
        } else {
            stats.totalValues++;
        }
    }

    /**
     * Incrementa el contador de tipos de datos
     * @param {Object} stats - Objeto de estadísticas
     * @param {string} type - Tipo de dato
     */
    incrementDataType(stats, type) {
        if (!stats.dataTypes[type]) {
            stats.dataTypes[type] = 0;
        }
        stats.dataTypes[type]++;
    }

    /**
     * Calcula la profundidad máxima del JSON
     * @param {any} obj - Objeto a analizar
     * @param {number} currentDepth - Profundidad actual
     * @returns {number} - Profundidad máxima
     */
    getMaxDepth(obj, currentDepth = 0) {
        if (obj === null || typeof obj !== 'object') {
            return currentDepth;
        }

        let maxDepth = currentDepth;
        const values = Array.isArray(obj) ? obj : Object.values(obj);
        
        for (const value of values) {
            const depth = this.getMaxDepth(value, currentDepth + 1);
            maxDepth = Math.max(maxDepth, depth);
        }

        return maxDepth;
    }

    /**
     * Encuentra advertencias en el JSON
     * @param {string} jsonString - String JSON original
     * @param {any} parsed - Objeto parseado
     * @returns {Array} - Lista de advertencias
     */
    findWarnings(jsonString, parsed) {
        const warnings = [];

        // Verificar profundidad excesiva
        const depth = this.getMaxDepth(parsed);
        if (depth > 10) {
            warnings.push({
                type: 'deep_nesting',
                message: `JSON muy anidado (${depth} niveles). Considera reestructurar.`,
                severity: 'medium'
            });
        }

        // Verificar tamaño excesivo
        if (jsonString.length > 100000) {
            warnings.push({
                type: 'large_size',
                message: 'JSON muy grande. Considera dividirlo en partes más pequeñas.',
                severity: 'low'
            });
        }

        // Verificar claves duplicadas (aproximado)
        const duplicateKeys = this.findPotentialDuplicateKeys(jsonString);
        if (duplicateKeys.length > 0) {
            warnings.push({
                type: 'duplicate_keys',
                message: `Posibles claves duplicadas: ${duplicateKeys.join(', ')}`,
                severity: 'high'
            });
        }

        return warnings;
    }

    /**
     * Busca posibles claves duplicadas en el JSON
     * @param {string} jsonString - String JSON
     * @returns {Array} - Lista de posibles claves duplicadas
     */
    findPotentialDuplicateKeys(jsonString) {
        const keyPattern = /"([^"]+)"\s*:/g;
        const keys = [];
        const duplicates = [];
        let match;

        while ((match = keyPattern.exec(jsonString)) !== null) {
            const key = match[1];
            if (keys.includes(key) && !duplicates.includes(key)) {
                duplicates.push(key);
            } else {
                keys.push(key);
            }
        }

        return duplicates;
    }

    /**
     * Genera sugerencias para mejorar el JSON
     * @param {string} jsonString - String JSON
     * @param {any} parsed - Objeto parseado
     * @returns {Array} - Lista de sugerencias
     */
    getSuggestions(jsonString, parsed) {
        const suggestions = [];

        // Sugerir minificación si hay mucho espacio en blanco
        const minified = JSON.stringify(parsed);
        const compressionRatio = minified.length / jsonString.length;
        
        if (compressionRatio < 0.7) {
            suggestions.push({
                type: 'minify',
                message: `Se puede reducir el tamaño en ${Math.round((1 - compressionRatio) * 100)}% minificando`,
                action: 'minify'
            });
        }

        // Sugerir formateo si está minificado
        if (compressionRatio > 0.95 && jsonString.length > 100) {
            suggestions.push({
                type: 'format',
                message: 'El JSON parece estar minificado. ¿Quieres formatearlo para mejor legibilidad?',
                action: 'format'
            });
        }

        return suggestions;
    }

    /**
     * Convierte un error de parsing en un objeto estructurado
     * @param {Error} error - Error de parsing
     * @param {string} jsonString - String JSON original
     * @returns {Object} - Error estructurado
     */
    parseError(error, jsonString) {
        const errorObj = {
            type: 'syntax',
            message: error.message,
            originalMessage: error.message,
            line: null,
            column: null,
            position: null,
            context: null
        };

        // Intentar extraer posición del error
        const positionMatch = error.message.match(/position (\d+)/i);
        if (positionMatch) {
            const position = parseInt(positionMatch[1]);
            const lineCol = this.getLineAndColumn(jsonString, position);
            errorObj.line = lineCol.line;
            errorObj.column = lineCol.column;
            errorObj.position = position;
            errorObj.context = this.getErrorContext(jsonString, position);
        }

        // Mejorar el mensaje de error
        errorObj.message = this.getHumanReadableError(error.message);

        return errorObj;
    }

    /**
     * Convierte mensajes de error técnicos en mensajes más amigables
     * @param {string} errorMessage - Mensaje de error original
     * @returns {string} - Mensaje mejorado
     */
    getHumanReadableError(errorMessage) {
        const errorMap = {
            'Unexpected token': 'Carácter inesperado',
            'Unexpected end of JSON input': 'JSON incompleto - revisa que estén cerradas todas las llaves y corchetes',
            'Expected property name': 'Se esperaba el nombre de una propiedad entre comillas dobles',
            'Unexpected string': 'String en posición incorrecta - revisa las comas',
            'Unexpected number': 'Número en posición incorrecta',
            'Unterminated string': 'String sin cerrar - falta la comilla de cierre',
            'Invalid number': 'Formato de número inválido',
            'Invalid escape sequence': 'Secuencia de escape inválida (ej: \\x en lugar de \\n)'
        };

        for (const [pattern, replacement] of Object.entries(errorMap)) {
            if (errorMessage.includes(pattern)) {
                return replacement;
            }
        }

        return errorMessage;
    }

    /**
     * Obtiene el contexto alrededor de un error
     * @param {string} text - Texto completo
     * @param {number} position - Posición del error
     * @returns {Object} - Contexto del error
     */
    getErrorContext(text, position) {
        const start = Math.max(0, position - 50);
        const end = Math.min(text.length, position + 50);
        const context = text.substring(start, end);
        const relativePosition = position - start;

        return {
            text: context,
            position: relativePosition,
            before: context.substring(0, relativePosition),
            after: context.substring(relativePosition)
        };
    }

    /**
     * Convierte posición de carácter a línea y columna
     * @param {string} text - Texto completo
     * @param {number} position - Posición del carácter
     * @returns {Object} - {line: number, column: number}
     */
    getLineAndColumn(text, position) {
        const beforeError = text.substring(0, position);
        const lines = beforeError.split('\n');
        
        return {
            line: lines.length,
            column: lines[lines.length - 1].length + 1
        };
    }

    /**
     * Sugiere correcciones automáticas para errores comunes
     * @param {string} jsonString - String JSON con errores
     * @param {Error} error - Error de parsing
     * @returns {Array} - Lista de sugerencias de corrección
     */
    suggestFixes(jsonString, error) {
        const suggestions = [];

        // Intentar correcciones automáticas para errores comunes
        for (const commonError of this.commonErrors) {
            if (commonError.pattern.test(jsonString)) {
                const fixed = jsonString.replace(commonError.pattern, commonError.fix);
                
                try {
                    JSON.parse(fixed);
                    suggestions.push({
                        type: 'auto_fix',
                        message: commonError.message,
                        fixedJson: fixed,
                        confidence: 'high'
                    });
                } catch (e) {
                    // La corrección no funcionó
                }
            }
        }

        return suggestions;
    }
}

// Exportar para uso global
window.JSONValidator = JSONValidator;
