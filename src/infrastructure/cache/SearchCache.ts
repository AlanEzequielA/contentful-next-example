/**
 * Caché en memoria para resultados de búsqueda de Algolia
 * Evita consultas duplicadas durante la misma sesión
 */

interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

type CacheParams = Record<string, unknown>;

export class SearchCache {
    private cache: Map<string, CacheEntry<unknown>> = new Map();
    private ttl: number; // Time to live en milisegundos

    constructor(ttlMinutes: number = 5) {
        this.ttl = ttlMinutes * 60 * 1000;
    }

    /**
     * Generar clave única basada en parámetros de búsqueda
     */
    private generateKey(params: CacheParams): string {
        return JSON.stringify(params, Object.keys(params).sort());
    }

    /**
     * Obtener dato del caché si existe y no ha expirado
     */
    get<T>(params: CacheParams): T | null {
        const key = this.generateKey(params);
        const entry = this.cache.get(key);

        if (!entry) {
            return null;
        }

        const now = Date.now();
        if (now - entry.timestamp > this.ttl) {
            this.cache.delete(key);
            return null;
        }

        return entry.data as T;
    }

    /**
     * Guardar dato en el caché
     */
    set<T>(params: CacheParams, data: T): void {
        const key = this.generateKey(params);
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
        });
    }

    /**
     * Limpiar caché completo
     */
    clear(): void {
        this.cache.clear();
    }

    /**
     * Limpiar entradas expiradas
     */
    cleanup(): void {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (now - entry.timestamp > this.ttl) {
                this.cache.delete(key);
            }
        }
    }

    /**
     * Obtener estadísticas del caché
     */
    getStats() {
        return {
            size: this.cache.size,
            ttl: this.ttl,
        };
    }
}

// Singleton instance para usar en toda la aplicación
export const searchCache = new SearchCache(5); // 5 minutos de TTL

// Limpiar caché cada 10 minutos
if (typeof window === 'undefined') {
    // Solo en servidor
    setInterval(() => {
        searchCache.cleanup();
    }, 10 * 60 * 1000);
}
