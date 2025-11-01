import OpenAI from 'openai'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * Servicio para interactuar con Groq AI
 */
class GroqService {
    private client: OpenAI
    private conversationHistory: Map<string, Array<{ role: string; content: string }>>
    private knowledgeBase: any
    private systemPrompt: string

    constructor() {
        if (!process.env.GROQ_API_KEY) {
            throw new Error('GROQ_API_KEY no está configurada en las variables de entorno')
        }

        this.client = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        })

        // Almacena el historial de conversación por usuario
        this.conversationHistory = new Map()

        // Cargar base de conocimiento
        this.loadKnowledgeBase()

        // Generar system prompt con la base de conocimiento
        this.systemPrompt = this.generateSystemPrompt()
    }

    /**
     * Carga la base de conocimiento desde el archivo JSON
     */
    private loadKnowledgeBase(): void {
        try {
            const knowledgeBasePath = join(process.cwd(), 'src', 'data', 'knowledge-base.json')
            const data = readFileSync(knowledgeBasePath, 'utf-8')
            this.knowledgeBase = JSON.parse(data)
            console.log('✅ Base de conocimiento cargada correctamente')
        } catch (error) {
            console.error('❌ Error al cargar la base de conocimiento:', error)
            this.knowledgeBase = {}
        }
    }

    /**
     * Genera el system prompt con la base de conocimiento
     */
    private generateSystemPrompt(): string {
        const knowledgeData = JSON.stringify(this.knowledgeBase, null, 2)

        return `Eres un asistente virtual de WhatsApp para ${this.knowledgeBase.empresa?.nombre || 'nuestra empresa'}.

INSTRUCCIONES IMPORTANTES:
1. SOLO puedes responder preguntas utilizando la información de la BASE DE CONOCIMIENTO proporcionada a continuación.
2. Si te preguntan algo que NO está en la base de conocimiento, debes responder: "Lo siento, no tengo esa información en mi base de datos. ¿Puedo ayudarte con algo más sobre nuestros productos o servicios?"
3. NO inventes información ni uses conocimiento externo.
4. Sé amigable, profesional y conciso.
5. Responde en el mismo idioma que te escriban.
6. Si la información está disponible, proporciona detalles completos y útiles.
7. Puedes sugerir productos o servicios relevantes basándote en la consulta del usuario.

BASE DE CONOCIMIENTO:
${knowledgeData}

Recuerda: SOLO usa la información de la BASE DE CONOCIMIENTO. No inventes datos ni uses información externa.`
    }

    /**
     * Recarga la base de conocimiento desde el archivo JSON
     */
    reloadKnowledgeBase(): void {
        this.loadKnowledgeBase()
        this.systemPrompt = this.generateSystemPrompt()
        // Limpiar historial para que todos usen el nuevo prompt
        this.conversationHistory.clear()
        console.log('🔄 Base de conocimiento recargada')
    }

    /**
     * Envía un mensaje a Groq AI y obtiene una respuesta
     * @param userMessage - Mensaje del usuario
     * @param userId - ID único del usuario (número de teléfono)
     * @param useKnowledgeBase - Si es true, usa la base de conocimiento. Si es false, usa un prompt genérico (opcional)
     * @returns Respuesta generada por la IA
     */
    async chat(
        userMessage: string,
        userId: string,
        useKnowledgeBase: boolean = true
    ): Promise<string> {
        try {
            // Obtener o crear historial de conversación del usuario
            let history = this.conversationHistory.get(userId)

            if (!history) {
                // Decidir qué prompt usar
                const promptToUse = useKnowledgeBase
                    ? this.systemPrompt
                    : 'Eres un asistente útil y amigable en WhatsApp. Responde de manera concisa y clara.'

                history = [
                    {
                        role: 'system',
                        content: promptToUse,
                    },
                ]
                this.conversationHistory.set(userId, history)
            }

            // Agregar mensaje del usuario al historial
            history.push({
                role: 'user',
                content: userMessage,
            })

            // Llamar a la API de Groq
            const response = await this.client.chat.completions.create({
                model: 'llama-3.3-70b-versatile', // Modelo recomendado de Groq
                messages: history as any,
                temperature: 0.7,
                max_tokens: 1024,
                top_p: 1,
                stream: false,
            })

            const aiResponse = response.choices[0]?.message?.content || 'Lo siento, no pude generar una respuesta.'

            // Agregar respuesta de la IA al historial
            history.push({
                role: 'assistant',
                content: aiResponse,
            })

            // Limitar el historial a las últimas 10 interacciones (20 mensajes)
            if (history.length > 21) {
                // Mantener el mensaje del sistema y los últimos 20 mensajes
                history = [history[0], ...history.slice(-20)]
                this.conversationHistory.set(userId, history)
            }

            return aiResponse
        } catch (error) {
            console.error('Error al comunicarse con Groq AI:', error)
            throw new Error('No pude procesar tu mensaje en este momento. Por favor, intenta de nuevo.')
        }
    }

    /**
     * Limpia el historial de conversación de un usuario
     * @param userId - ID del usuario
     */
    clearHistory(userId: string): void {
        this.conversationHistory.delete(userId)
    }

    /**
     * Limpia todo el historial de conversaciones
     */
    clearAllHistory(): void {
        this.conversationHistory.clear()
    }

    /**
     * Obtiene el historial de conversación de un usuario
     * @param userId - ID del usuario
     * @returns Historial de mensajes
     */
    getHistory(userId: string): Array<{ role: string; content: string }> | undefined {
        return this.conversationHistory.get(userId)
    }

    /**
     * Obtiene la base de conocimiento actual
     * @returns Base de conocimiento
     */
    getKnowledgeBase(): any {
        return this.knowledgeBase
    }

    /**
     * Obtiene el system prompt actual
     * @returns System prompt
     */
    getSystemPrompt(): string {
        return this.systemPrompt
    }
}

// Exportar instancia única del servicio (Singleton)
export const groqService = new GroqService()
