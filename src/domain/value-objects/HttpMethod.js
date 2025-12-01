// ================================
// domain/value-objects/HttpMethod.js
// ================================

/**
 * Value Object: HttpMethod
 * Representa métodos HTTP válidos
 */
export class HttpMethod {
  static VALID_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];

  /**
   * @param {string} method
   */
  constructor(method) {
    const normalized = method.toUpperCase();
    if (!HttpMethod.VALID_METHODS.includes(normalized)) {
      throw new Error(`Invalid HTTP method: ${method}`);
    }
    this.value = normalized;
  }

  /**
   * Verifica se o método aceita corpo
   * @returns {boolean}
   */
  acceptsBody() {
    return ['POST', 'PUT', 'PATCH'].includes(this.value);
  }

  /**
   * Retorna o valor como string
   * @returns {string}
   */
  toString() {
    return this.value;
  }

  /**
   * Valida se uma string é um método HTTP válido
   * @param {string} method
   * @returns {boolean}
   */
  static isValid(method) {
    return HttpMethod.VALID_METHODS.includes(method.toUpperCase());
  }
}