# WhatsApp AI Bot con Groq

Bot inteligente de WhatsApp con integración de Groq AI y base de conocimiento personalizable.

## Características

- **Chatbot de WhatsApp** con Baileys (WhatsApp Web API)
- **Integración con Groq AI** (Llama 3.3 70B)
- **Base de conocimiento JSON** personalizable
- **Flujos conversacionales** predefinidos
- **API REST** para control externo
- **Envío de multimedia** (imágenes, videos, audio, documentos)
- **Gestión de historial** de conversaciones
- **Base de datos en memoria**

## Tecnologías

- **TypeScript** - Lenguaje principal
- **BuilderBot** - Framework para chatbots
- **Baileys** - Conexión con WhatsApp
- **Groq AI** - Modelo de lenguaje LLM
- **OpenAI SDK** - Cliente para Groq
- **Node.js** - Runtime
- **Docker** - Contenedorización

## Requisitos Previos

- Node.js 18+ o superior
- npm o pnpm
- Cuenta en [Groq Cloud](https://console.groq.com/) (API Key gratuita)
- Número de teléfono para WhatsApp

## Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repo>
cd base-ts-baileys-memory
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

Edita `.env` y agrega tu API Key de Groq:

```env
GROQ_API_KEY=tu_groq_api_key_real
PORT=3008
```

**Obtener API Key de Groq:**
1. Ve a [https://console.groq.com/keys](https://console.groq.com/keys)
2. Crea una cuenta (gratis)
3. Genera una nueva API Key
4. Cópiala en el archivo `.env`

### 4. Personalizar la base de conocimiento (opcional)

Edita el archivo `src/data/knowledge-base.json` con la información de tu negocio.

## Uso

### Modo Desarrollo

```bash
npm run dev
```

### Modo Producción

```bash
npm run build
npm start
```

### Conectar WhatsApp

1. Ejecuta el bot
2. Escanea el código QR que aparece en la consola con WhatsApp
3. El bot estará listo para recibir mensajes

## Flujos Disponibles

### Flujos de Conversación

| Palabra Clave | Descripción |
|---------------|-------------|
| `hi`, `hello`, `hola` | Mensaje de bienvenida |
| `doc` | Envía enlace de documentación |
| `samples` | Muestra ejemplos multimedia |
| `ai`, `ia`, `bot` | Activa modo IA con Groq |

### Modo IA

**Activar:**
```
Usuario: ai
```

**Chatear:**
```
Usuario: ¿Qué productos tienen?
Bot: [Respuesta basada en knowledge-base.json]
```

**Salir:**
```
Usuario: salir
```

## API HTTP

El bot expone una API REST en `http://localhost:3008`

### Endpoints Principales

#### Enviar Mensaje

```bash
POST /v1/messages
Content-Type: application/json

{
  "number": "5491112345678",
  "message": "Hola desde la API",
  "urlMedia": "https://example.com/image.jpg" (opcional)
}
```

#### Chat con IA

```bash
POST /v1/ai/chat
Content-Type: application/json

{
  "number": "5491112345678",
  "message": "¿Cuáles son tus productos?"
}
```

#### Recargar Base de Conocimiento

```bash
POST /v1/ai/reload-knowledge
```

#### Ver Base de Conocimiento

```bash
GET /v1/ai/knowledge-base
```

#### Ver System Prompt

```bash
GET /v1/ai/system-prompt
```

#### Limpiar Historial

```bash
POST /v1/ai/clear
Content-Type: application/json

{
  "number": "5491112345678"
}
```

#### Gestión de Lista Negra

```bash
POST /v1/blacklist
Content-Type: application/json

{
  "number": "5491112345678",
  "intent": "add" | "remove"
}
```

## Estructura del Proyecto

```
.
├── src/
│   ├── app.ts                      # Aplicación principal
│   ├── data/
│   │   └── knowledge-base.json     # Base de conocimiento
│   └── services/
│       └── groq.service.ts         # Servicio de Groq AI
├── assets/
│   └── sample.png                  # Archivos multimedia
├── .env.example                    # Ejemplo de configuración
├── .gitignore                      # Archivos ignorados por Git
├── package.json                    # Dependencias
├── tsconfig.json                   # Configuración TypeScript
├── rollup.config.js                # Configuración de build
├── Dockerfile                      # Imagen Docker
├── GROQ_AI_INTEGRATION.md          # Docs: Integración Groq
└── KNOWLEDGE_BASE_GUIDE.md         # Docs: Base de conocimiento
```

## Personalización

### Base de Conocimiento

Edita `src/data/knowledge-base.json` para incluir:
- Información de tu empresa
- Productos y servicios
- Preguntas frecuentes (FAQs)
- Precios
- Horarios
- Contactos

**Ejemplo:**

```json
{
  "empresa": {
    "nombre": "Mi Empresa",
    "email": "contacto@miempresa.com"
  },
  "productos": [
    {
      "nombre": "Producto 1",
      "precio": "$100",
      "descripcion": "..."
    }
  ]
}
```

Después de editar, recarga sin reiniciar:

```bash
curl -X POST http://localhost:3008/v1/ai/reload-knowledge
```

### System Prompt

El system prompt se genera automáticamente desde la base de conocimiento. Puedes modificar la plantilla en:

`src/services/groq.service.ts` → método `generateSystemPrompt()`

### Modelo de IA

Cambiar el modelo en `src/services/groq.service.ts`:

```typescript
model: 'llama-3.3-70b-versatile' // Cambiar aquí
```

**Modelos disponibles en Groq:**
- `llama-3.3-70b-versatile` (recomendado)
- `llama-3.1-70b-versatile`
- `mixtral-8x7b-32768`
- `gemma2-9b-it`

## Docker

### Construir imagen

```bash
docker build -t whatsapp-ai-bot .
```

### Ejecutar contenedor

```bash
docker run -p 3008:3008 -e GROQ_API_KEY=tu_api_key whatsapp-ai-bot
```

## Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Inicia en modo desarrollo con hot-reload |
| `npm run build` | Compila TypeScript a JavaScript |
| `npm start` | Ejecuta versión compilada |
| `npm run lint` | Ejecuta linter de código |

## Seguridad

**Importante:**

- ⚠️ **NUNCA** subas el archivo `.env` al repositorio
- ⚠️ **NUNCA** compartas tu `GROQ_API_KEY` públicamente
- ✅ El archivo `.env` está en `.gitignore` por defecto
- ✅ Usa `.env.example` como plantilla (sin claves reales)

## Solución de Problemas

### Error: Invalid API Key

- Verifica que `GROQ_API_KEY` esté correctamente configurada en `.env`
- Genera una nueva clave en https://console.groq.com/keys
- Reinicia el bot después de cambiar `.env`

### Bot no responde en modo IA

- Verifica que escribiste `ai`, `ia` o `bot` para activar
- Revisa los logs del bot en la consola
- Asegúrate de que la base de conocimiento se cargó correctamente

### Error al cargar knowledge-base.json

- Valida que el JSON sea válido en https://jsonlint.com/
- Verifica que el archivo esté en `src/data/knowledge-base.json`
- Revisa los logs al iniciar el bot

## 📊 CRM - Panel de Administración

El bot incluye un **CRM web completo** para gestionar la base de conocimiento sin editar archivos manualmente.

### Acceso al CRM

1. Inicia el bot: `npm run dev`
2. Abre en tu navegador: `http://localhost:3008/crm`
3. **Credenciales por defecto:**
   - Usuario: `admin`
   - Contraseña: `admin123`

### Funcionalidades

- ✏️ **Editar información** de la empresa
- 📦 **Gestionar productos y servicios**
- ❓ **Actualizar FAQs**
- 💳 **Configurar formas de pago**
- 👥 **Administrar equipo**
- 🔗 **Gestionar integraciones**
- 🔄 **Recargar bot en tiempo real**

### Cambiar Credenciales

En el archivo `.env`:
```env
CRM_USERNAME=tu_usuario
CRM_PASSWORD=tu_contraseña_segura
```

📖 **Documentación completa:** [CRM_GUIDE.md](CRM_GUIDE.md)

---

## Documentación Adicional

- [CRM_GUIDE.md](CRM_GUIDE.md) - Guía completa del panel de administración
- [GROQ_AI_INTEGRATION.md](GROQ_AI_INTEGRATION.md) - Integración completa con Groq AI
- [KNOWLEDGE_BASE_GUIDE.md](KNOWLEDGE_BASE_GUIDE.md) - Guía de la base de conocimiento

## Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## Licencia

ISC

## Autor

Desarrollado con BuilderBot y Groq AI

## Soporte

Para preguntas o problemas:
- Abre un issue en GitHub
- Consulta la documentación en los archivos `.md`

---

**Tecnologías utilizadas:**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Groq](https://img.shields.io/badge/Groq-FF6B00?style=for-the-badge&logo=ai&logoColor=white)](https://groq.com/)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://www.whatsapp.com/)

---

⭐ Si este proyecto te fue útil, considera darle una estrella en GitHub
