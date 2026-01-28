/**
 * Utilidades de normalización basadas en VTEX
 * Para asegurar consistencia entre URLs, slugs y búsquedas en Algolia
 */

/**
 * Normaliza texto para slugs (URLs y búsquedas en Algolia)
 * - Remueve acentos y diéresis
 * - Convierte ñ a n
 * - Mantiene guiones como excepción
 * - Preserva siglas como H-E-B, H-C-F
 */
export function searchSlugify(text: string): string {
    if (typeof text !== 'string') {
        console.error('Error: La entrada debe ser una cadena de texto.');
        return '';
    }

    // Excepciones fijas con guiones
    const fixedExceptions = [
        { original: 'HEB', replacement: 'H-E-B' },
        { original: 'HCF', replacement: 'H-C-F' },
    ];

    // Normalizar para quitar acentos y diéresis
    let normalized = text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    // Reemplazar ñ por n
    normalized = normalized.replace(/[ñÑ]/g, 'n');

    // Aplicar excepciones fijas
    fixedExceptions.forEach(({ original, replacement }) => {
        if (normalized.includes(original) && !normalized.includes(replacement)) {
            const regex = new RegExp(original, 'g');
            normalized = normalized.replace(regex, replacement);
        }
    });

    // Convertir a minúsculas
    normalized = normalized.toLowerCase();

    // Reemplazar espacios y comas por guiones
    normalized = normalized.replace(/[,\s]+/g, '-');

    // Remover caracteres especiales excepto guiones y alfanuméricos
    // Preservar H-E-B y H-C-F
    normalized = normalized.replace(/[^a-z0-9-]/g, '');

    // Remover guiones duplicados
    normalized = normalized.replace(/-+/g, '-');

    // Remover guiones al inicio y final
    normalized = normalized.replace(/^-+|-+$/g, '');

    return normalized;
}

/**
 * Normaliza texto para comparación (facets, filtros)
 * Similar a searchSlugify pero más agresivo
 */
export function normalizeForComparison(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remover acentos
        .replace(/[,\s\-]+/g, '-') // Convertir comas, espacios y guiones múltiples
        .replace(/^-+|-+$/g, '') // Remover guiones al inicio y final
        .toLowerCase();
}

/**
 * Convierte texto a Title Case
 * Maneja casos especiales como H-E-B
 */
export function toTitleCase(str: string): string {
    // Si contiene H-E-B o H-C-F, preservar el formato
    if (str.includes('H-E-B') || str.includes('h-e-b')) {
        return str.replace(/h-e-b/gi, 'H-E-B');
    }
    if (str.includes('H-C-F') || str.includes('h-c-f')) {
        return str.replace(/h-c-f/gi, 'H-C-F');
    }

    return str
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}

/**
 * Remueve caracteres especiales de un texto
 * Preserva excepciones como H-E-B, H-C-F
 */
export function removeSpecialCharacters(text: string): string {
    const additionalExceptions = ['-'];
    const fixedExceptionsData = [
        { original: 'HEB', exception: 'H-E-B' },
        { original: 'HCF', exception: 'H-C-F' },
    ];

    if (typeof text !== 'string') {
        console.error('Error: La entrada debe ser una cadena de texto.');
        return '';
    }

    // Si ya contiene HEB o HCF en formato original, aplicar excepciones
    if (text.includes('HEB') || text.includes('HCF')) {
        return text;
    }

    // Normalizar para quitar acentos
    const normalized = text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[ñÑ]/g, 'n');

    let processed = normalized;

    // Aplicar excepciones fijas
    fixedExceptionsData.forEach(({ original, exception }) => {
        if (processed.includes(original) && !processed.includes(exception)) {
            const regex = new RegExp(original, 'g');
            processed = processed.replace(regex, exception);
        }
    });

    // Crear regex para preservar excepciones
    const fixedExceptions = fixedExceptionsData.map(data => data.exception);
    const allExceptions = [...fixedExceptions, ...additionalExceptions];
    const exceptionsRegex = allExceptions
        .map(exception => `\\${exception.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}`)
        .join('|');

    const excludedCharsPattern = exceptionsRegex
        ? `[^a-zA-Z0-9\\s${exceptionsRegex}]`
        : `[^a-zA-Z0-9\\s]`;

    return processed.replace(new RegExp(excludedCharsPattern, 'g'), '');
}
