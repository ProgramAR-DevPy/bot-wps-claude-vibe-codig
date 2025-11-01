# Integración de Groq AI con WhatsApp Bot

## Cambios Realizados

### 1. Problema Solucionado
El bot estaba activando múltiples flujos simultáneamente cuando el usuario estaba en modo IA. Esto causaba que los mensajes del usuario se procesaran tanto por la IA como por los flujos normales del bot.

### 2. Solución Implementada
Se creó un **flujo global (`idleFlow`)** que:
- Se activa con **TODOS** los mensajes entrantes (`EVENTS.WELCOME`)
- Verifica si el usuario está en modo IA
- Si está en modo IA, envía el mensaje a Groq y finaliza (`endFlow()`) para evitar que otros flujos se activen
- Si NO está en modo IA, deja que los flujos normales se ejecuten

## Cómo Usar el Bot

### Activar Modo IA
El usuario escribe cualquiera de estas palabras:
- `ai`
- `ia`
- `bot`

El bot responde:
```
🤖 *Modo IA activado*

Ahora estoy conectado con Groq AI. Pregúntame lo que quieras.

Escribe *salir* para terminar la conversación.
```

### Chatear con la IA
Una vez activado el modo IA, **cualquier mensaje** que envíe el usuario será procesado por Groq AI.

Ejemplos:
```
Usuario: ¿Cuál es la capital de Francia?
Bot: [Respuesta de Groq AI]

Usuario: ¿Y cuántos habitantes tiene?
Bot: [Respuesta con contexto de conversación anterior]
```

### Salir del Modo IA
El usuario escribe:
- `salir`
- `exit`

El bot responde:
```
👋 Saliste del modo IA. Escribe *ai* para volver a activarlo.
```

## Flujos del Bot

### Flujos Disponibles
1. **idleFlow** (EVENTS.WELCOME) - Flujo global que maneja el modo IA
2. **welcomeFlow** - Se activa con: `hi`, `hello`, `hola`
3. **discordFlow** - Se activa con: `doc`
4. **registerFlow** - Recolecta información del usuario
5. **fullSamplesFlow** - Se activa con: `samples`
6. **aiFlow** - Se activa con: `ai`, `ia`, `bot`

### Orden de Ejecución
```
1. idleFlow (se ejecuta primero)
   ├─> Si aiMode = true → Envía a Groq → endFlow()
   └─> Si aiMode = false → Continúa a flujos normales

2. welcomeFlow, discordFlow, etc. (solo si aiMode = false)
```

## API HTTP Endpoints

### POST /v1/ai/chat
Envía un mensaje a la IA y responde al usuario en WhatsApp.

**Request:**
```json
{
  "number": "5491112345678",
  "message": "¿Qué es la inteligencia artificial?"
}
```

**Response:**
```json
{
  "status": "ok",
  "response": "La inteligencia artificial es..."
}
```

### POST /v1/ai/clear
Limpia el historial de conversación de un usuario.

**Request:**
```json
{
  "number": "5491112345678"
}
```

**Response:**
```json
{
  "status": "ok",
  "message": "History cleared"
}
```

## Configuración de Groq

### Variables de Entorno (.env)
```env
GROQ_API_KEY=tu_api_key_aqui
PORT=3008
```

### Obtener API Key
1. Ve a: https://console.groq.com/keys
2. Crea una nueva API Key
3. Cópiala en el archivo `.env`

### Modelo Utilizado
- **Modelo:** `llama-3.3-70b-versatile`
- **Temperature:** 0.7 (creatividad moderada)
- **Max Tokens:** 1024 (~750 palabras)
- **Historial:** Últimas 10 interacciones por usuario

## Personalización

### Cambiar el Prompt del Sistema
Edita el archivo `src/services/groq.service.ts`:

```typescript
async chat(
    userMessage: string,
    userId: string,
    systemPrompt: string = 'TU PROMPT PERSONALIZADO AQUÍ'
): Promise<string>
```

### Cambiar el Modelo
En `src/services/groq.service.ts`:

```typescript
const response = await this.client.chat.completions.create({
    model: 'llama-3.3-70b-versatile', // Cambiar aquí
    // ...
})
```

Modelos disponibles en Groq:
- `llama-3.3-70b-versatile`
- `llama-3.1-70b-versatile`
- `mixtral-8x7b-32768`
- `gemma2-9b-it`

## Estructura de Archivos

```
src/
├── app.ts                      # Aplicación principal con flujos
└── services/
    └── groq.service.ts         # Servicio de Groq AI

.env                            # Variables de entorno (API Key)
.env.example                    # Ejemplo de configuración
```

## Ejecución

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
npm run build
npm start
```

## Troubleshooting

### Error: Invalid API Key
- Verifica que la API Key esté correctamente copiada en `.env`
- Reinicia el bot después de cambiar `.env`
- Genera una nueva API Key en https://console.groq.com/keys

### El bot responde múltiples veces
- Este problema ya fue solucionado con el `idleFlow`
- Si persiste, verifica que `idleFlow` esté **primero** en el array de flujos

### La IA no mantiene contexto
- El historial se guarda por número de teléfono
- Se mantienen las últimas 10 interacciones
- Si cambias de número, el contexto se pierde (esto es intencional)

## Seguridad

- **NUNCA** compartas tu `GROQ_API_KEY`
- **NUNCA** subas el archivo `.env` a repositorios públicos
- El archivo `.env` está en `.gitignore` por defecto
- Usa `.env.example` como plantilla (sin API Keys reales)
