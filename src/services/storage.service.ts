import { writeFileSync } from 'fs'
import { join } from 'path'

/**
 * Servicio para gestionar el almacenamiento de la base de conocimiento
 */
class StorageService {
    private knowledgeBasePath: string

    constructor() {
        this.knowledgeBasePath = join(process.cwd(), 'src', 'data', 'knowledge-base.json')
    }

    /**
     * Guarda la base de conocimiento en el archivo JSON
     * @param data - Base de conocimiento a guardar
     */
    saveKnowledgeBase(data: any): void {
        try {
            const jsonData = JSON.stringify(data, null, 2)
            writeFileSync(this.knowledgeBasePath, jsonData, 'utf-8')
            console.log('✅ Base de conocimiento guardada en archivo')
        } catch (error) {
            console.error('❌ Error al guardar la base de conocimiento:', error)
            throw new Error('No se pudo guardar la base de conocimiento')
        }
    }

    /**
     * Valida la estructura de la base de conocimiento
     * @param data - Datos a validar
     * @returns true si es válida, false en caso contrario
     */
    validateKnowledgeBase(data: any): boolean {
        try {
            // Validaciones básicas
            if (!data || typeof data !== 'object') {
                return false
            }

            // Validar que tenga al menos la sección empresa
            if (!data.empresa || typeof data.empresa !== 'object') {
                return false
            }

            return true
        } catch (error) {
            return false
        }
    }
}

// Exportar instancia única del servicio
export const storageService = new StorageService()
