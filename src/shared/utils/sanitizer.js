// ================================
// shared/utils/sanitizer.js
// ================================

/**
 * Sanitizador de Inputs
 * Previne XSS e injection attacks
 */
export class Sanitizer {
  /**
   * Sanitiza string removendo caracteres perigosos
   * @param {string} input
   * @returns {string}
   */
  static sanitizeString(input) {
    if (typeof input !== 'string') {
      return '';
    }

    return input
      .trim()
      .replace(/[<>]/g, '') // Remove tags HTML
      .replace(/['"]/g, '') // Remove aspas
      .replace(/[/\\]/g, '') // Remove barras
      .substring(0, 500); // Limita tamanho
  }

  /**
   * Sanitiza URL
   * @param {string} url
   * @returns {string}
   */
  static sanitizeUrl(url) {
    if (typeof url !== 'string') {
      return '';
    }

    try {
      const parsed = new URL(url);
      
      // Permite apenas http e https
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return '';
      }

      return parsed.href;
    } catch {
      return '';
    }
  }

  /**
   * Sanitiza objeto de metadados
   * @param {Object} metadata
   * @returns {Object}
   */
  static sanitizeMetadata(metadata) {
    return {
      title: this.sanitizeString(metadata.title || ''),
      version: this.sanitizeString(metadata.version || ''),
      baseUrl: this.sanitizeUrl(metadata.baseUrl || '')
    };
  }

  /**
   * Remove caracteres especiais de nome de arquivo
   * @param {string} fileName
   * @returns {string}
   */
  static sanitizeFileName(fileName) {
    return fileName
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .substring(0, 255);
  }
}