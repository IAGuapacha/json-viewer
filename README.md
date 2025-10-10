# 🎨 JSON Visualizer

Un visualizador y formateador de JSON moderno, elegante y fácil de usar. Perfecto para desarrolladores que necesitan formatear, validar y visualizar archivos JSON de manera rápida y eficiente.

## ✨ Características

### 🔧 Funcionalidades Principales
- **Formateo automático** - Indentación perfecta y estructura limpia
- **Minificación** - Reduce el tamaño eliminando espacios innecesarios
- **Validación en tiempo real** - Detecta errores de sintaxis al instante
- **Syntax highlighting** - Colores para diferentes tipos de datos
- **Copia rápida** - Un clic para copiar al portapapeles

### 🎨 Interfaz y Experiencia
- **Diseño moderno y responsive** - Funciona en desktop, tablet y móvil
- **Temas claro y oscuro** - Cambia según tu preferencia
- **Atajos de teclado** - Trabaja más rápido con shortcuts
- **Estadísticas en tiempo real** - Información sobre tu JSON
- **Mensajes de error amigables** - Errores fáciles de entender

### 🚀 Características Avanzadas
- **Auto-detección de tema del sistema**
- **Persistencia de preferencias**
- **Validación con sugerencias de corrección**
- **Análisis de estructura del JSON**
- **Manejo de archivos grandes**

## 🚀 Instalación y Uso

### Instalación Local
1. Clona o descarga este repositorio
2. Abre `index.html` en tu navegador web
3. ¡Listo! No necesita instalación adicional

### Uso en Servidor Web
```bash
# Con Python 3
python -m http.server 8000

# Con Node.js (si tienes http-server instalado)
npx http-server

# Con PHP
php -S localhost:8000
```

Luego visita `http://localhost:8000` en tu navegador.

## 📖 Cómo Usar

### Formatear JSON
1. Pega tu JSON en el área de entrada (izquierda)
2. Haz clic en "📝 Formatear" o presiona `Ctrl/Cmd + Enter`
3. El JSON formateado aparecerá en el área de salida (derecha)

### Minificar JSON
1. Ingresa tu JSON formateado
2. Haz clic en "🗜️ Minificar" o presiona `Ctrl/Cmd + M`
3. Obtienes una versión compacta sin espacios

### Cambiar Tema
- Haz clic en "🌙 Tema" o presiona `Ctrl/Cmd + D`
- Alterna entre tema claro y oscuro
- La preferencia se guarda automáticamente

## ⌨️ Atajos de Teclado

| Atajo | Acción |
|-------|--------|
| `Ctrl/Cmd + Enter` | Formatear JSON |
| `Ctrl/Cmd + M` | Minificar JSON |
| `Ctrl/Cmd + K` | Limpiar todo |
| `Ctrl/Cmd + D` | Cambiar tema |

## 🎯 Ejemplos de Uso

### JSON Básico
```json
{
  "nombre": "Juan Pérez",
  "edad": 30,
  "activo": true,
  "hobbies": ["programar", "leer", "viajar"]
}
```

### JSON Complejo
```json
{
  "usuarios": [
    {
      "id": 1,
      "perfil": {
        "nombre": "Ana García",
        "contacto": {
          "email": "ana@ejemplo.com",
          "teléfonos": ["+123456789", "+987654321"]
        }
      },
      "configuración": {
        "tema": "oscuro",
        "notificaciones": true,
        "idioma": "es"
      }
    }
  ],
  "metadatos": {
    "versión": "2.1.0",
    "fechaCreación": "2024-01-15T10:30:00Z"
  }
}
```

## 🛠️ Tecnologías Utilizadas

- **HTML5** - Estructura semántica
- **CSS3** - Estilos modernos con variables CSS
- **JavaScript ES6+** - Lógica de la aplicación
- **Prism.js** - Syntax highlighting
- **CSS Grid & Flexbox** - Layout responsive

## 📁 Estructura del Proyecto

```
json-visualizer/
├── index.html              # Página principal
├── css/
│   ├── styles.css          # Estilos principales
│   └── themes/
│       ├── light.css       # Tema claro
│       └── dark.css        # Tema oscuro
├── js/
│   ├── main.js            # Aplicación principal
│   ├── formatter.js       # Lógica de formateo
│   ├── validator.js       # Validación de JSON
│   └── themes.js          # Manejo de temas
└── README.md              # Este archivo
```

## 🔧 Personalización

### Cambiar Colores del Tema
Edita las variables CSS en `css/themes/light.css` o `css/themes/dark.css`:

```css
:root {
    --primary-color: #3b82f6;    /* Color principal */
    --success-color: #10b981;    /* Color de éxito */
    --danger-color: #ef4444;     /* Color de error */
    /* ... más variables */
}
```

### Modificar Tamaño de Indentación
En `js/formatter.js`, cambia el valor por defecto:

```javascript
format(jsonString, indent = 4) { // Cambiar de 2 a 4 espacios
    // ...
}
```

## 🐛 Solución de Problemas

### El JSON no se formatea
- Verifica que la sintaxis sea válida
- Revisa que las comillas sean dobles (`"`) no simples (`'`)
- Asegúrate de que todas las llaves y corchetes estén cerrados

### Los colores no aparecen
- Verifica que tu navegador soporte CSS moderno
- Asegúrate de que Prism.js se haya cargado correctamente
- Revisa la consola del navegador para errores

### El tema no cambia
- Limpia la caché del navegador
- Verifica que los archivos CSS de temas existan
- Revisa la consola para errores de JavaScript

## 🌟 Características Futuras

- [ ] Búsqueda y filtrado dentro del JSON
- [ ] Vista de árbol expandible/colapsable
- [ ] Comparación de dos JSONs
- [ ] Exportación a diferentes formatos
- [ ] Validación con esquemas JSON Schema
- [ ] Historial de JSONs procesados
- [ ] Modo de pantalla completa
- [ ] Integración con APIs externas

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Puedes usarlo libremente en proyectos personales y comerciales.

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Si tienes ideas para mejorar el JSON Visualizer:

1. Haz un fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit tus cambios (`git commit -m 'Añadir nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Abre un Pull Request

## 📞 Soporte

Si encuentras algún problema o tienes sugerencias:

- Abre un issue en el repositorio
- Describe el problema detalladamente
- Incluye pasos para reproducir el error
- Menciona tu navegador y sistema operativo

---

**¡Disfruta formateando tus JSONs! 🎉**
