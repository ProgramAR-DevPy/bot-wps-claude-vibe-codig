# 🚀 Inicio Rápido - Bot WhatsApp + CRM

## Pasos de Instalación

### 1️⃣ Instalar Dependencias

```bash
npm install
```

### 2️⃣ Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# API Key de Groq (obtener en https://console.groq.com/keys)
GROQ_API_KEY=tu_api_key_de_groq

# Puerto del servidor
PORT=3008

# Credenciales del CRM
CRM_USERNAME=admin
CRM_PASSWORD=admin123
```

### 3️⃣ Iniciar el Bot

**Modo Desarrollo (recomendado):**
```bash
npm run dev
```

**Modo Producción:**
```bash
npm run build
npm start
```

### 4️⃣ Conectar WhatsApp

1. Abre la terminal donde se ejecuta el bot
2. Escanea el código QR con WhatsApp
3. ¡Listo! El bot está conectado

---

## 📊 Acceder al CRM

Una vez iniciado el bot:

1. Abre tu navegador
2. Ve a: **http://localhost:3008/crm**
3. Inicia sesión:
   - Usuario: `admin`
   - Contraseña: `admin123`

---

## 🤖 Probar el Bot

### En WhatsApp

Envía un mensaje al número conectado:

**Activar modo IA:**
```
ai
```

**Hacer una pregunta:**
```
¿Qué productos tienen disponibles?
```

**Salir del modo IA:**
```
salir
```

### Flujos Disponibles

- `hi` / `hola` → Mensaje de bienvenida
- `doc` → Ver documentación
- `samples` → Ver ejemplos multimedia
- `ai` / `ia` / `bot` → Activar modo IA

---

## 🛠️ Gestionar Base de Conocimiento

### Desde el CRM (Recomendado)

1. Accede a http://localhost:3008/crm
2. Edita productos, servicios, FAQs, etc.
3. Haz clic en **"Guardar Cambios"**
4. Haz clic en **"🔄 Recargar Bot"**

### Manualmente (Avanzado)

Edita el archivo:
```
src/data/knowledge-base.json
```

Luego recarga:
```bash
curl -X POST http://localhost:3008/v1/ai/reload-knowledge
```

---

## 📡 API REST

El bot expone una API en `http://localhost:3008`

### Enviar Mensaje
```bash
curl -X POST http://localhost:3008/v1/messages \
  -H "Content-Type: application/json" \
  -d '{
    "number": "5491112345678",
    "message": "Hola desde la API"
  }'
```

### Chat con IA
```bash
curl -X POST http://localhost:3008/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "number": "5491112345678",
    "message": "¿Cuáles son tus productos?"
  }'
```

---

## 📚 Documentación Completa

- **[README.md](README.md)** - Documentación general
- **[CRM_GUIDE.md](CRM_GUIDE.md)** - Guía del panel de administración
- **[GROQ_AI_INTEGRATION.md](GROQ_AI_INTEGRATION.md)** - Integración con IA
- **[KNOWLEDGE_BASE_GUIDE.md](KNOWLEDGE_BASE_GUIDE.md)** - Base de conocimiento

---

## ❓ Solución de Problemas

### Error: GROQ_API_KEY no configurada

1. Ve a https://console.groq.com/keys
2. Crea una API Key
3. Agrégala al archivo `.env`
4. Reinicia el bot

### El bot no responde

1. Verifica que el código QR fue escaneado
2. Revisa que el número no esté en lista negra
3. Comprueba los logs en la terminal

### No puedo acceder al CRM

1. Verifica que el bot esté corriendo
2. Asegúrate de usar el puerto correcto (3008)
3. Usa las credenciales correctas del `.env`

---

## 🎯 Próximos Pasos

1. ✅ Personaliza la base de conocimiento desde el CRM
2. ✅ Prueba el bot con diferentes preguntas
3. ✅ Explora los flujos conversacionales
4. ✅ Integra con tus sistemas externos vía API
5. ✅ Despliega en producción con Docker

---

**¡Listo para comenzar! 🚀**
