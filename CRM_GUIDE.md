# 📊 CRM - Sistema de Gestión de Base de Conocimiento

## 🎯 ¿Qué es el CRM?

El CRM (Customer Relationship Management) es un panel de administración web que te permite gestionar toda la información que el bot usa para responder a los usuarios. Con este sistema puedes:

- ✏️ Editar información de la empresa
- 📦 Agregar, modificar y eliminar productos
- 🛠️ Gestionar servicios
- ❓ Actualizar FAQs (Preguntas Frecuentes)
- 💳 Configurar formas de pago
- 📊 Administrar casos de uso
- 👥 Gestionar equipo
- 🔗 Actualizar integraciones disponibles

**Todo desde una interfaz web moderna y fácil de usar, sin necesidad de editar archivos JSON manualmente.**

---

## 🚀 Acceso al CRM

### 1. Iniciar el Bot

Primero, asegúrate de que el bot esté en ejecución:

```bash
npm run dev
```

### 2. Abrir el CRM

Una vez iniciado el bot, abre tu navegador y ve a:

```
http://localhost:3008/crm
```

### 3. Iniciar Sesión

**Credenciales por defecto:**
- **Usuario:** `admin`
- **Contraseña:** `admin123`

> 💡 **Nota:** Puedes cambiar estas credenciales en el archivo `.env`

---

## 🔐 Configurar Credenciales Personalizadas

### Paso 1: Editar el archivo `.env`

Abre el archivo `.env` en la raíz del proyecto y agrega o modifica:

```env
CRM_USERNAME=tu_usuario
CRM_PASSWORD=tu_contraseña_segura
```

### Paso 2: Reiniciar el Bot

Guarda los cambios y reinicia el bot para que tome las nuevas credenciales:

```bash
# Detén el bot (Ctrl + C)
# Vuelve a iniciarlo
npm run dev
```

---

## 📝 Cómo Usar el CRM

### Navegación

El CRM tiene un menú lateral con 8 secciones:

1. **🏢 Empresa** - Información general de tu negocio
2. **📦 Productos** - Catálogo de productos
3. **🛠️ Servicios** - Servicios que ofreces
4. **❓ FAQs** - Preguntas frecuentes
5. **💳 Formas de Pago** - Métodos de pago aceptados
6. **📊 Casos de Uso** - Ejemplos de aplicación
7. **👥 Equipo** - Miembros del equipo
8. **🔗 Integraciones** - Plataformas integradas

### Editar Información de la Empresa

1. Haz clic en **"Empresa"** en el menú lateral
2. Completa los campos:
   - Nombre de la empresa
   - Descripción
   - Año de fundación
   - Ubicación
   - Horario de atención
   - Email y teléfono
   - Sitio web
3. Haz clic en **"Guardar Cambios"**

### Agregar un Producto

1. Ve a la sección **"Productos"**
2. Haz clic en **"➕ Agregar Producto"**
3. Completa los campos:
   - **ID:** Identificador único (ej: `prod_001`)
   - **Nombre:** Nombre del producto
   - **Descripción:** Qué es y qué hace
   - **Precio:** Precio en el formato que prefieras
   - **Características:** Una por línea
   - **Ideal para:** Público objetivo
4. Haz clic en **"Guardar Cambios"**

### Editar un Producto Existente

1. Ve a la sección **"Productos"**
2. Busca el producto que quieres editar
3. Modifica los campos directamente (los cambios se guardan en memoria)
4. Haz clic en **"Guardar Cambios"** para aplicarlos

### Eliminar un Producto

1. Ve a la sección **"Productos"**
2. Busca el producto que quieres eliminar
3. Haz clic en el botón **"🗑️ Eliminar"**
4. Confirma la eliminación
5. Haz clic en **"Guardar Cambios"**

### Agregar FAQs (Preguntas Frecuentes)

1. Ve a la sección **"FAQs"**
2. Haz clic en **"➕ Agregar FAQ"**
3. Completa:
   - **Pregunta:** La pregunta que hacen los clientes
   - **Respuesta:** La respuesta que debe dar el bot
4. Haz clic en **"Guardar Cambios"**

### Actualizar Integraciones

1. Ve a la sección **"Integraciones"**
2. Escribe cada integración en una línea nueva:
   ```
   WhatsApp Business API
   Telegram
   Facebook Messenger
   Shopify
   ```
3. Haz clic en **"Guardar Cambios"**

---

## 🔄 Recargar el Bot

Después de guardar cambios en el CRM, el bot necesita recargar la información:

### Opción 1: Desde el CRM (Recomendado)

Haz clic en el botón **"🔄 Recargar Bot"** en la parte superior derecha del CRM.

### Opción 2: Desde la API

```bash
curl -X POST http://localhost:3008/v1/ai/reload-knowledge
```

### Opción 3: Reiniciar el Bot

Reinicia el bot manualmente (Ctrl + C y luego `npm run dev`)

---

## 💾 Persistencia de Datos

Los cambios que hagas en el CRM se guardan en:

```
src/data/knowledge-base.json
```

Este archivo se actualiza automáticamente cuando haces clic en **"Guardar Cambios"**.

---

## 🎨 Características del CRM

### Interfaz Moderna
- ✅ Diseño responsive (funciona en móviles)
- ✅ Tema oscuro en sidebar
- ✅ Animaciones suaves
- ✅ Iconos visuales
- ✅ Alertas de éxito/error

### Funcionalidades
- ✅ Agregar elementos dinámicamente
- ✅ Editar en tiempo real
- ✅ Eliminar con confirmación
- ✅ Validación de datos
- ✅ Guardado seguro
- ✅ Recarga sin reiniciar

### Seguridad
- ✅ Login protegido
- ✅ Sesión en localStorage
- ✅ Credenciales configurables
- ✅ Validación de estructura de datos

---

## 🛠️ Solución de Problemas

### Error: No se puede acceder al CRM

**Causa:** El bot no está en ejecución.

**Solución:**
```bash
npm run dev
```

### Error: Credenciales incorrectas

**Causa:** Usuario o contraseña equivocados.

**Solución:**
1. Verifica el archivo `.env`
2. Usa las credenciales por defecto: `admin` / `admin123`
3. Reinicia el bot después de cambiar `.env`

### Error al guardar cambios

**Causa:** Estructura de datos inválida.

**Solución:**
1. Verifica que los campos requeridos estén completos
2. Revisa la consola del navegador (F12) para ver errores
3. Recarga la página y vuelve a intentar

### Los cambios no se reflejan en el bot

**Causa:** El bot no recargó la base de conocimiento.

**Solución:**
1. Haz clic en **"🔄 Recargar Bot"** en el CRM
2. O reinicia el bot manualmente

---

## 📡 Endpoints de la API del CRM

### Login
```bash
POST /v1/crm/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

### Obtener Base de Conocimiento
```bash
GET /v1/crm/knowledge-base
```

### Actualizar Base de Conocimiento
```bash
PUT /v1/crm/knowledge-base
Content-Type: application/json

{
  "empresa": { ... },
  "productos": [ ... ],
  ...
}
```

---

## 🎯 Mejores Prácticas

### 1. Información Clara y Concisa
- Escribe descripciones cortas y fáciles de entender
- Usa precios y datos actualizados
- Evita jerga técnica innecesaria

### 2. FAQs Efectivas
- Usa preguntas que realmente hacen tus clientes
- Responde de forma completa pero breve
- Cubre temas comunes: precios, plazos, formas de pago

### 3. Estructura Organizada
- Mantén productos y servicios bien categorizados
- Usa IDs consistentes (`prod_001`, `prod_002`, etc.)
- Revisa periódicamente información desactualizada

### 4. Guarda Frecuentemente
- Haz clic en **"Guardar Cambios"** cada vez que hagas modificaciones
- Recarga el bot después de cambios importantes
- Haz backups del archivo `knowledge-base.json`

---

## 🔒 Seguridad

### Recomendaciones

1. **Cambia las credenciales por defecto**
   ```env
   CRM_USERNAME=tu_usuario_seguro
   CRM_PASSWORD=tu_contraseña_fuerte_12345
   ```

2. **No expongas el CRM a Internet sin protección adicional**
   - Usa firewall
   - Configura VPN
   - Implementa HTTPS

3. **Haz backups regulares**
   ```bash
   cp src/data/knowledge-base.json backups/knowledge-base-$(date +%Y%m%d).json
   ```

---

## 📞 Soporte

Si tienes problemas con el CRM:

1. Revisa esta documentación
2. Verifica los logs del bot en la terminal
3. Abre las herramientas de desarrollo del navegador (F12)
4. Revisa el archivo `src/data/knowledge-base.json` para verificar la estructura

---

## ✨ Próximas Mejoras

Funcionalidades planeadas para futuras versiones:

- 🔍 Búsqueda de elementos
- 📊 Estadísticas de uso
- 🎨 Personalización de temas
- 👥 Usuarios múltiples con roles
- 📱 App móvil nativa
- 🔄 Historial de cambios
- 📤 Importar/Exportar datos

---

**¡Disfruta gestionando tu bot con el CRM! 🚀**
