#!/bin/bash

# 🚀 Script de Inicio Rápido del CRM

echo "╔════════════════════════════════════════╗"
echo "║  🤖 Bot WhatsApp + CRM - Setup        ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Verificar si existe .env
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cp .env.example .env
    echo "✅ Archivo .env creado"
    echo ""
    echo "⚠️  IMPORTANTE: Debes agregar tu GROQ_API_KEY en el archivo .env"
    echo "   1. Ve a: https://console.groq.com/keys"
    echo "   2. Crea una API Key"
    echo "   3. Pégala en .env → GROQ_API_KEY=tu_key_aqui"
    echo ""
else
    echo "✅ Archivo .env ya existe"
fi

# Verificar si existen node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
    echo "✅ Dependencias instaladas"
else
    echo "✅ Dependencias ya instaladas"
fi

echo ""
echo "╔════════════════════════════════════════╗"
echo "║  ✅ Setup Completado                   ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo "🚀 Para iniciar el bot:"
echo "   npm run dev"
echo ""
echo "📊 Para acceder al CRM:"
echo "   http://localhost:3008/crm"
echo ""
echo "👤 Credenciales por defecto:"
echo "   Usuario: admin"
echo "   Contraseña: admin123"
echo ""
echo "📚 Documentación:"
echo "   - CRM_GUIDE.md (Guía completa del CRM)"
echo "   - QUICKSTART.md (Inicio rápido)"
echo "   - README.md (Documentación general)"
echo ""
