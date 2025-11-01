import 'dotenv/config'
import { join } from 'path'
import { createBot, createProvider, createFlow, addKeyword, utils, EVENTS } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { BaileysProvider as Provider } from '@builderbot/provider-baileys'
import { groqService } from './services/groq.service'
import { storageService } from './services/storage.service'
import { readFileSync } from 'fs'

const PORT = process.env.PORT ?? 3008

const discordFlow = addKeyword<Provider, Database>('doc').addAnswer(
    ['You can see the documentation here', '📄 https://builderbot.app/docs \n', 'Do you want to continue? *yes*'].join(
        '\n'
    ),
    { capture: true },
    async (ctx, { gotoFlow, flowDynamic }) => {
        if (ctx.body.toLocaleLowerCase().includes('yes')) {
            return gotoFlow(registerFlow)
        }
        await flowDynamic('Thanks!')
        return
    }
)

const welcomeFlow = addKeyword<Provider, Database>(['hi', 'hello', 'hola'])
    .addAnswer(`🙌 Hello welcome to this *Chatbot*`)
    .addAnswer(
        [
            'I share with you the following links of interest about the project',
            '👉 *doc* to view the documentation',
        ].join('\n'),
        { delay: 800, capture: true },
        async (ctx, { fallBack }) => {
            if (!ctx.body.toLocaleLowerCase().includes('doc')) {
                return fallBack('You should type *doc*')
            }
            return
        },
        [discordFlow]
    )

const registerFlow = addKeyword<Provider, Database>(utils.setEvent('REGISTER_FLOW'))
    .addAnswer(`What is your name?`, { capture: true }, async (ctx, { state }) => {
        await state.update({ name: ctx.body })
    })
    .addAnswer('What is your age?', { capture: true }, async (ctx, { state }) => {
        await state.update({ age: ctx.body })
    })
    .addAction(async (_, { flowDynamic, state }) => {
        await flowDynamic(`${state.get('name')}, thanks for your information!: Your age: ${state.get('age')}`)
    })

const fullSamplesFlow = addKeyword<Provider, Database>(['samples', utils.setEvent('SAMPLES')])
    .addAnswer(`💪 I'll send you a lot files...`)
    .addAnswer(`Send image from Local`, { media: join(process.cwd(), 'assets', 'sample.png') })
    .addAnswer(`Send video from URL`, {
        media: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExYTJ0ZGdjd2syeXAwMjQ4aWdkcW04OWlqcXI3Ynh1ODkwZ25zZWZ1dCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/LCohAb657pSdHv0Q5h/giphy.mp4',
    })
    .addAnswer(`Send audio from URL`, { media: 'https://cdn.freesound.org/previews/728/728142_11861866-lq.mp3' })
    .addAnswer(`Send file from URL`, {
        media: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    })

// Flujo de IA con Groq - Activado con la palabra 'ai' o 'ia'
const aiFlow = addKeyword<Provider, Database>(['ai', 'ia', 'bot']).addAnswer(
    '🤖 *Modo IA activado*\n\nAhora estoy conectado con Groq AI. Pregúntame lo que quieras.\n\nEscribe *salir* para terminar la conversación.',
    null,
    async (_ctx, { state }) => {
        // Activar modo IA para este usuario
        await state.update({ aiMode: true })
    }
)

// Flujo global que captura TODOS los mensajes
const idleFlow = addKeyword<Provider, Database>(EVENTS.WELCOME).addAction(
    async (ctx, { state, flowDynamic, endFlow }) => {
        // Verificar si el usuario está en modo IA
        const aiMode = state.get('aiMode')

        if (aiMode) {
            const userMessage = ctx.body.trim()

            // Comando para salir del modo IA
            if (userMessage.toLowerCase() === 'salir' || userMessage.toLowerCase() === 'exit') {
                await state.update({ aiMode: false })
                groqService.clearHistory(ctx.from)
                await flowDynamic('👋 Saliste del modo IA. Escribe *ai* para volver a activarlo.')
                return endFlow()
            }

            // Evitar que las palabras clave del bot se procesen como mensajes de IA
            const keywords = ['hi', 'hello', 'hola', 'doc', 'samples', 'ai', 'ia', 'bot']
            if (keywords.includes(userMessage.toLowerCase())) {
                // Si el usuario escribió una keyword justo después de activar IA, ignorar
                return
            }

            try {
                // Enviar mensaje a Groq AI
                const aiResponse = await groqService.chat(userMessage, ctx.from)
                await flowDynamic(aiResponse)
            } catch (error: any) {
                console.error('Error en modo IA:', error)
                await flowDynamic('❌ Lo siento, ocurrió un error al procesar tu mensaje. Intenta de nuevo.')
            }

            // Finalizar el flujo para evitar que se activen otros flujos
            return endFlow()
        }

        // Si no está en modo IA, continuar con los flujos normales
        return
    }
)

const main = async () => {
    const adapterFlow = createFlow([idleFlow, welcomeFlow, registerFlow, fullSamplesFlow, aiFlow])
    
    const adapterProvider = createProvider(Provider, {
            version: [2, 3000, 1025190524],
            browser: ["Windows", "Chrome", "Chrome 114.0.5735.198"],
            writeMyself: "both",
            experimentalStore: true, // Significantly reduces resource consumption
            timeRelease: 86400000 // Cleans up data every 24 hours (in milliseconds)
        });
    const adapterDB = new Database()

    const { handleCtx, httpServer } = await createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB,
    })

    adapterProvider.server.post(
        '/v1/messages',
        handleCtx(async (bot, req, res) => {
            const { number, message, urlMedia } = req.body
            await bot.sendMessage(number, message, { media: urlMedia ?? null })
            return res.end('sended')
        })
    )

    adapterProvider.server.post(
        '/v1/register',
        handleCtx(async (bot, req, res) => {
            const { number, name } = req.body
            await bot.dispatch('REGISTER_FLOW', { from: number, name })
            return res.end('trigger')
        })
    )

    adapterProvider.server.post(
        '/v1/samples',
        handleCtx(async (bot, req, res) => {
            const { number, name } = req.body
            await bot.dispatch('SAMPLES', { from: number, name })
            return res.end('trigger')
        })
    )

    adapterProvider.server.post(
        '/v1/blacklist',
        handleCtx(async (bot, req, res) => {
            const { number, intent } = req.body
            if (intent === 'remove') bot.blacklist.remove(number)
            if (intent === 'add') bot.blacklist.add(number)

            res.writeHead(200, { 'Content-Type': 'application/json' })
            return res.end(JSON.stringify({ status: 'ok', number, intent }))
        })
    )

    adapterProvider.server.post(
        '/v1/ai/chat',
        handleCtx(async (bot, req, res) => {
            const { number, message } = req.body

            try {
                // Obtener respuesta de la IA
                const aiResponse = await groqService.chat(message, number)

                // Enviar respuesta al usuario
                await bot.sendMessage(number, aiResponse, {})

                res.writeHead(200, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ status: 'ok', response: aiResponse }))
            } catch (error: any) {
                res.writeHead(500, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ status: 'error', message: error.message }))
            }
        })
    )

    adapterProvider.server.post(
        '/v1/ai/clear',
        handleCtx(async (_bot, req, res) => {
            const { number } = req.body

            // Limpiar historial de conversación
            groqService.clearHistory(number)

            res.writeHead(200, { 'Content-Type': 'application/json' })
            return res.end(JSON.stringify({ status: 'ok', message: 'History cleared' }))
        })
    )

    adapterProvider.server.post(
        '/v1/ai/reload-knowledge',
        handleCtx(async (_bot, _req, res) => {
            try {
                // Recargar base de conocimiento
                groqService.reloadKnowledgeBase()

                res.writeHead(200, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ status: 'ok', message: 'Knowledge base reloaded successfully' }))
            } catch (error: any) {
                res.writeHead(500, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ status: 'error', message: error.message }))
            }
        })
    )

    adapterProvider.server.get(
        '/v1/ai/knowledge-base',
        handleCtx(async (_bot, _req, res) => {
            const knowledgeBase = groqService.getKnowledgeBase()

            res.writeHead(200, { 'Content-Type': 'application/json' })
            return res.end(JSON.stringify({ status: 'ok', data: knowledgeBase }))
        })
    )

    adapterProvider.server.get(
        '/v1/ai/system-prompt',
        handleCtx(async (_bot, _req, res) => {
            const systemPrompt = groqService.getSystemPrompt()

            res.writeHead(200, { 'Content-Type': 'application/json' })
            return res.end(JSON.stringify({ status: 'ok', prompt: systemPrompt }))
        })
    )

    // ===== ENDPOINTS DEL CRM =====

    // Servir archivos estáticos del CRM
    adapterProvider.server.get('/crm', (_req, res) => {
        res.writeHead(301, { Location: '/crm/' })
        return res.end()
    })

    adapterProvider.server.get('/crm/', (_req, res) => {
        try {
            const html = readFileSync(join(process.cwd(), 'public', 'login.html'), 'utf-8')
            res.writeHead(200, { 'Content-Type': 'text/html' })
            return res.end(html)
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'text/plain' })
            return res.end('Error loading CRM')
        }
    })

    adapterProvider.server.get('/crm/login.html', (_req, res) => {
        try {
            const html = readFileSync(join(process.cwd(), 'public', 'login.html'), 'utf-8')
            res.writeHead(200, { 'Content-Type': 'text/html' })
            return res.end(html)
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'text/plain' })
            return res.end('Error loading login page')
        }
    })

    adapterProvider.server.get('/crm/crm.html', (_req, res) => {
        try {
            const html = readFileSync(join(process.cwd(), 'public', 'crm.html'), 'utf-8')
            res.writeHead(200, { 'Content-Type': 'text/html' })
            return res.end(html)
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'text/plain' })
            return res.end('Error loading CRM page')
        }
    })

    adapterProvider.server.get('/crm/crm-styles.css', (_req, res) => {
        try {
            const css = readFileSync(join(process.cwd(), 'public', 'crm-styles.css'), 'utf-8')
            res.writeHead(200, { 'Content-Type': 'text/css' })
            return res.end(css)
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'text/plain' })
            return res.end('Error loading CSS')
        }
    })

    adapterProvider.server.get('/crm/crm-script.js', (_req, res) => {
        try {
            const js = readFileSync(join(process.cwd(), 'public', 'crm-script.js'), 'utf-8')
            res.writeHead(200, { 'Content-Type': 'application/javascript' })
            return res.end(js)
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'text/plain' })
            return res.end('Error loading JavaScript')
        }
    })

    // Login del CRM
    adapterProvider.server.post(
        '/v1/crm/login',
        handleCtx(async (_bot, req, res) => {
            const { username, password } = req.body

            const crmUsername = process.env.CRM_USERNAME || 'admin'
            const crmPassword = process.env.CRM_PASSWORD || 'admin123'

            if (username === crmUsername && password === crmPassword) {
                res.writeHead(200, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ 
                    status: 'ok', 
                    token: 'crm-token-' + Date.now() 
                }))
            } else {
                res.writeHead(401, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ 
                    status: 'error', 
                    message: 'Invalid credentials' 
                }))
            }
        })
    )

    // Obtener base de conocimiento para el CRM
    adapterProvider.server.get(
        '/v1/crm/knowledge-base',
        handleCtx(async (_bot, _req, res) => {
            const knowledgeBase = groqService.getKnowledgeBase()

            res.writeHead(200, { 'Content-Type': 'application/json' })
            return res.end(JSON.stringify({ status: 'ok', data: knowledgeBase }))
        })
    )

    // Actualizar base de conocimiento desde el CRM
    adapterProvider.server.put(
        '/v1/crm/knowledge-base',
        handleCtx(async (_bot, req, res) => {
            try {
                const newKnowledgeBase = req.body

                // Validar datos
                if (!storageService.validateKnowledgeBase(newKnowledgeBase)) {
                    res.writeHead(400, { 'Content-Type': 'application/json' })
                    return res.end(JSON.stringify({ 
                        status: 'error', 
                        message: 'Invalid knowledge base structure' 
                    }))
                }

                // Guardar en archivo
                storageService.saveKnowledgeBase(newKnowledgeBase)

                // Recargar en el servicio de Groq
                groqService.reloadKnowledgeBase()

                res.writeHead(200, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ 
                    status: 'ok', 
                    message: 'Knowledge base updated successfully' 
                }))
            } catch (error: any) {
                console.error('Error updating knowledge base:', error)
                res.writeHead(500, { 'Content-Type': 'application/json' })
                return res.end(JSON.stringify({ 
                    status: 'error', 
                    message: error.message 
                }))
            }
        })
    )

    httpServer(+PORT)

    console.log(`🤖 Bot de WhatsApp iniciado correctamente`)
    console.log(`🌐 Servidor HTTP en puerto ${PORT}`)
    console.log(`🧠 Groq AI integrado y listo`)
    console.log(`📊 CRM disponible en: http://localhost:${PORT}/crm`)
    console.log(`👤 Usuario: ${process.env.CRM_USERNAME || 'admin'}`)
    console.log(`🔑 Contraseña: ${process.env.CRM_PASSWORD || 'admin123'}`)
}

main()
