# Browser Agent

Extension de Chrome que ejecuta instrucciones automatizadas en el navegador real del usuario.

## Estructura del proyecto

```
Rian/
├── index.html              # Frontend web
├── extension/
│   ├── manifest.json       # Configuracion de la extension
│   ├── background.js       # Service Worker (coordinador)
│   └── content.js          # Script de comunicacion
```

## Instalacion

### 1. Instalar la extension en Chrome

1. Abre Chrome y ve a `chrome://extensions/`
2. Activa el **Modo desarrollador** (switch en la esquina superior derecha)
3. Haz click en **Cargar descomprimida**
4. Selecciona la carpeta `extension` dentro de este proyecto
5. La extension "Browser Agent" aparecera en la lista

### 2. Iniciar el servidor local

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
python3 -m http.server 8080
```

### 3. Abrir el frontend

Abre Chrome y ve a:

```
http://localhost:8080/index.html
```

## Uso

### Paso 1: Escribir el JSON de comandos

El frontend muestra un textarea donde puedes escribir un array de steps en formato JSON:

```json
[
  {"type": "navigate", "url": "https://www.google.com"},
  {"type": "type", "selector": "textarea[name='q']", "text": "tu busqueda"},
  {"type": "submit", "selector": "textarea[name='q']"}
]
```

### Paso 2: Ejecutar

1. Haz click en **Ejecutar**
2. Se abrira una nueva pestana con la URL indicada
3. La extension escribira el texto y hara submit automaticamente

### Paso 3: Verificar resultado

1. Vuelve a la pestana del frontend
2. Haz click en **Verificar Resultado**
3. Los resultados extraidos se mostraran en la pagina

## Steps disponibles

| Tipo | Descripcion | Parametros |
|------|-------------|------------|
| `navigate` | Abre una URL | `url`: URL a abrir |
| `type` | Escribe texto en un input | `selector`: selector CSS, `text`: texto a escribir |
| `submit` | Envia un formulario | `selector`: selector CSS del input |
| `click` | Hace click en un elemento | `selector`: selector CSS |

## Ejemplos de JSON

### Busqueda en Google

```json
[
  {"type": "navigate", "url": "https://www.google.com"},
  {"type": "type", "selector": "textarea[name='q']", "text": "clima en madrid"},
  {"type": "submit", "selector": "textarea[name='q']"}
]
```

### Busqueda en DuckDuckGo

```json
[
  {"type": "navigate", "url": "https://duckduckgo.com"},
  {"type": "type", "selector": "input[name='q']", "text": "noticias tecnologia"},
  {"type": "submit", "selector": "input[name='q']"}
]
```

## Notas

- La extension necesita permisos para acceder a todas las URLs
- Despues de modificar archivos de la extension, recarga la extension en `chrome://extensions/`
- Despues de recargar la extension, recarga tambien la pagina del frontend (F5)
