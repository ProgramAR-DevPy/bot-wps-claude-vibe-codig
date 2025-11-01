# Guía de Base de Conocimiento JSON

## Descripción General

El bot ahora utiliza una **base de conocimiento JSON** para responder preguntas de forma precisa y controlada. La IA **solo responderá** basándose en la información contenida en el archivo JSON, evitando alucinaciones o información incorrecta.

---

## Archivo de Base de Conocimiento

**Ubicación:** `src/data/knowledge-base.json`

Este archivo contiene toda la información que la IA puede usar para responder preguntas.

### Estructura del JSON

```json
{
  "empresa": {
    "nombre": "TechBot Solutions",
    "descripcion": "...",
    "horario_atencion": "...",
    "email": "...",
    "telefono": "...",
    "sitio_web": "..."
  },
  "productos": [...],
  "servicios": [...],
  "faqs": [...],
  "formas_pago": [...],
  "casos_uso": [...]
}
```

### Secciones Incluidas

1. **empresa** - Información general de la empresa
2. **productos** - Catálogo de productos con precios y características
3. **servicios** - Servicios ofrecidos
4. **faqs** - Preguntas frecuentes con respuestas
5. **formas_pago** - Métodos de pago aceptados
6. **proceso_contratacion** - Pasos para contratar servicios
7. **casos_uso** - Ejemplos de aplicación por industria
8. **equipo** - Miembros del equipo
9. **integraciones_disponibles** - Lista de integraciones

---

## System Prompt Generado Automáticamente

El servicio de Groq genera automáticamente un **system prompt** que incluye:

1. **Instrucciones claras** para la IA:
   - Solo usar información de la base de conocimiento
   - No inventar datos
   - Ser amigable y profesional
   - Responder en el mismo idioma del usuario

2. **Base de conocimiento completa** en formato JSON

3. **Recordatorio final** para no usar información externa

### Ejemplo de System Prompt

```
Eres un asistente virtual de WhatsApp para TechBot Solutions.

INSTRUCCIONES IMPORTANTES:
1. SOLO puedes responder preguntas utilizando la información de la BASE DE CONOCIMIENTO proporcionada.
2. Si te preguntan algo que NO está en la base de conocimiento, responde: "Lo siento, no tengo esa información..."
3. NO inventes información ni uses conocimiento externo.
4. Sé amigable, profesional y conciso.
5. Responde en el mismo idioma que te escriban.

BASE DE CONOCIMIENTO:
{...JSON completo...}

Recuerda: SOLO usa la información de la BASE DE CONOCIMIENTO.
```

---

## Cómo Funciona

### 1. Al Iniciar el Bot

```typescript
constructor() {
    // Cargar base de conocimiento desde JSON
    this.loadKnowledgeBase()

    // Generar system prompt con los datos
    this.systemPrompt = this.generateSystemPrompt()
}
```

### 2. Al Recibir un Mensaje

```typescript
async chat(userMessage: string, userId: string) {
    // Si es la primera vez del usuario, crear historial con system prompt
    if (!history) {
        history = [{
            role: 'system',
            content: this.systemPrompt // Incluye la base de conocimiento
        }]
    }

    // Enviar a Groq AI
    const response = await this.client.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: history
    })
}
```

### 3. La IA Responde

La IA analiza la pregunta del usuario y busca la respuesta **solo en la base de conocimiento** proporcionada en el system prompt.

---

## Ejemplos de Uso

### Ejemplo 1: Pregunta sobre Productos

```
Usuario: ¿Qué planes tienen disponibles?

IA: Tenemos 3 planes disponibles:

1. ChatBot Básico - $199 USD/mes
   - Hasta 1000 mensajes/mes
   - 3 flujos conversacionales
   - Respuestas 24/7
   - Ideal para pequeños negocios

2. ChatBot Pro - $499 USD/mes
   - Mensajes ilimitados
   - Integración con Groq AI
   - Dashboard analítico
   - Ideal para empresas medianas

3. ChatBot Enterprise - Precio a consultar
   - Todo lo de Pro + infraestructura dedicada
   - Ideal para grandes corporaciones

¿Te gustaría saber más sobre algún plan específico?
```

### Ejemplo 2: Pregunta FAQ

```
Usuario: ¿Puedo cancelar cuando quiera?

IA: Sí, puedes cancelar tu suscripción en cualquier momento sin penalizaciones. La cancelación será efectiva al final del período de facturación actual.
```

### Ejemplo 3: Pregunta NO en la Base de Conocimiento

```
Usuario: ¿Cuál es la capital de Francia?

IA: Lo siento, no tengo esa información en mi base de datos. ¿Puedo ayudarte con algo más sobre nuestros productos o servicios?
```

---

## Personalización de la Base de Conocimiento

### Paso 1: Editar el JSON

Edita el archivo `src/data/knowledge-base.json` con tu propia información:

```json
{
  "empresa": {
    "nombre": "Tu Empresa",
    "descripcion": "Descripción de tu empresa",
    "email": "tu@email.com"
  },
  "productos": [
    {
      "nombre": "Tu Producto",
      "precio": "$100",
      "descripcion": "..."
    }
  ],
  "faqs": [
    {
      "pregunta": "¿Pregunta común?",
      "respuesta": "Respuesta a la pregunta"
    }
  ]
}
```

### Paso 2: Recargar la Base de Conocimiento

**Opción A: Reiniciar el Bot**
```bash
# Detener el bot (Ctrl + C)
npm run dev
```

**Opción B: Usar el API Endpoint (sin reiniciar)**
```bash
curl -X POST http://localhost:3008/v1/ai/reload-knowledge
```

---

## API Endpoints para Gestión

### POST /v1/ai/reload-knowledge

Recarga la base de conocimiento sin reiniciar el bot.

**Request:**
```bash
curl -X POST http://localhost:3008/v1/ai/reload-knowledge
```

**Response:**
```json
{
  "status": "ok",
  "message": "Knowledge base reloaded successfully"
}
```

### GET /v1/ai/knowledge-base

Obtiene la base de conocimiento actual.

**Request:**
```bash
curl http://localhost:3008/v1/ai/knowledge-base
```

**Response:**
```json
{
  "status": "ok",
  "data": {
    "empresa": {...},
    "productos": [...],
    ...
  }
}
```

### GET /v1/ai/system-prompt

Obtiene el system prompt completo que se envía a la IA.

**Request:**
```bash
curl http://localhost:3008/v1/ai/system-prompt
```

**Response:**
```json
{
  "status": "ok",
  "prompt": "Eres un asistente virtual de WhatsApp para..."
}
```

---

## Mejores Prácticas

### 1. Estructura Clara

Organiza tu información en categorías lógicas:
- `empresa` - Información general
- `productos` - Catálogo de productos/servicios
- `faqs` - Preguntas frecuentes
- `procesos` - Instrucciones paso a paso

### 2. Información Completa

Incluye todos los detalles relevantes:
- Precios
- Horarios
- Contactos
- Características
- Beneficios

### 3. Formato Consistente

Mantén un formato consistente en todo el JSON:

```json
{
  "productos": [
    {
      "id": "prod_001",
      "nombre": "Producto 1",
      "precio": "$100",
      "descripcion": "...",
      "caracteristicas": [...]
    },
    {
      "id": "prod_002",
      "nombre": "Producto 2",
      "precio": "$200",
      "descripcion": "...",
      "caracteristicas": [...]
    }
  ]
}
```

### 4. FAQs Bien Redactadas

Incluye preguntas frecuentes con respuestas claras:

```json
{
  "faqs": [
    {
      "pregunta": "Pregunta clara y directa",
      "respuesta": "Respuesta completa y útil con todos los detalles necesarios"
    }
  ]
}
```

### 5. Actualización Regular

- Actualiza precios cuando cambien
- Agrega nuevos productos/servicios
- Incluye nuevas preguntas frecuentes
- Elimina información obsoleta

---

## Validación del JSON

Antes de recargar, verifica que tu JSON sea válido:

### Usando un Validador Online
- https://jsonlint.com/
- https://jsonformatter.org/

### Usando VS Code
VS Code automáticamente valida archivos `.json` y marca errores de sintaxis.

### Desde la Terminal
```bash
# Validar JSON con Node.js
node -e "console.log(JSON.parse(require('fs').readFileSync('src/data/knowledge-base.json', 'utf-8')))"
```

---

## Troubleshooting

### La IA no carga los datos

**Problema:** El bot no encuentra el archivo JSON

**Solución:**
1. Verifica que el archivo esté en `src/data/knowledge-base.json`
2. Revisa los logs del bot al iniciar:
   ```
   ✅ Base de conocimiento cargada correctamente
   ```

### La IA da información incorrecta

**Problema:** La IA responde con datos que no están en el JSON

**Solución:**
1. Verifica que el system prompt incluya las instrucciones correctas
2. Consulta el system prompt actual:
   ```bash
   curl http://localhost:3008/v1/ai/system-prompt
   ```
3. Ajusta la temperatura del modelo (más baja = más precisa)

### Error al parsear JSON

**Problema:** `SyntaxError: Unexpected token`

**Solución:**
1. Valida el JSON en https://jsonlint.com/
2. Busca:
   - Comas faltantes o extras
   - Comillas sin cerrar
   - Brackets sin cerrar

---

## Ventajas de Este Sistema

✅ **Control Total** - Decides exactamente qué puede responder la IA
✅ **Sin Alucinaciones** - La IA no inventa información
✅ **Actualizable** - Cambios en tiempo real sin reiniciar
✅ **Multiidioma** - Responde en el idioma del usuario
✅ **Trazable** - Puedes auditar exactamente qué datos tiene
✅ **Escalable** - Agrega toda la información que necesites

---

## Próximos Pasos

1. **Personaliza** el archivo `knowledge-base.json` con tu información
2. **Prueba** haciendo preguntas a través de WhatsApp
3. **Ajusta** basándote en las respuestas
4. **Expande** agregando más información útil

¿Necesitas ayuda? Consulta la documentación principal en [GROQ_AI_INTEGRATION.md](GROQ_AI_INTEGRATION.md)
