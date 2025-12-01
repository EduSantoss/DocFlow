// ==========================
// domain/entities/Endpoint.js
// ==========================

/**
 * Entidade de Domínio: Endpoint
 * Representa um endpoint de API com todas suas características
 */
export class Endpoint {
  /**
   * @param {string} method - Método HTTP (GET, POST, etc)
   * @param {string} path - Caminho do endpoint
   * @param {string} description - Descrição do endpoint
   * @param {Array} params - Parâmetros (path, query, etc)
   * @param {Array} body - Campos do corpo da requisição
   * @param {Object} responses - Respostas possíveis
   */
  constructor(method, path, description, params = [], body = [], responses = {}) {
    this.validateInputs(method, path);
    
    this.method = method.toUpperCase();
    this.path = path;
    this.description = description || 'Endpoint documentation';
    this.params = params;
    this.body = body;
    this.responses = responses;
    this.createdAt = new Date();
  }

  /**
   * Valida os inputs obrigatórios
   * @private
   */
  validateInputs(method, path) {
    if (!method || typeof method !== 'string') {
      throw new Error('Method is required and must be a string');
    }
    if (!path || typeof path !== 'string') {
      throw new Error('Path is required and must be a string');
    }
    if (!path.startsWith('/')) {
      throw new Error('Path must start with /');
    }
  }

  /**
   * Verifica se o endpoint aceita corpo na requisição
   * @returns {boolean}
   */
  acceptsBody() {
    return ['POST', 'PUT', 'PATCH'].includes(this.method);
  }

  /**
   * Retorna o path no formato OpenAPI (substitui :param por {param})
   * @returns {string}
   */
  getOpenApiPath() {
    return this.path.replace(/:(\w+)/g, '{$1}');
  }

  /**
   * Retorna parâmetros de path
   * @returns {Array}
   */
  getPathParams() {
    return this.params.filter(p => p.in === 'path');
  }

  /**
   * Retorna parâmetros de query
   * @returns {Array}
   */
  getQueryParams() {
    return this.params.filter(p => p.in === 'query');
  }
}
