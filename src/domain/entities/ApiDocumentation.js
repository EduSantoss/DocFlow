// ================================
// domain/entities/ApiDocumentation.js
// ================================

/**
 * Agregado Raiz: ApiDocumentation
 * Contém toda a documentação da API
 */
import { Endpoint } from "../entities/Endpoint";
export class ApiDocumentation {
  /**
   * @param {string} title - Título da API
   * @param {string} version - Versão da API
   * @param {string} baseUrl - URL base da API
   */
  constructor(title, version, baseUrl) {
    this.validateInputs(title, version, baseUrl);
    
    this.title = title;
    this.version = version;
    this.baseUrl = baseUrl;
    this.endpoints = [];
    this.createdAt = new Date();
  }

  /**
   * Valida os inputs obrigatórios
   * @private
   */
  validateInputs(title, version, baseUrl) {
    if (!title || typeof title !== 'string') {
      throw new Error('Title is required and must be a string');
    }
    if (!version || typeof version !== 'string') {
      throw new Error('Version is required and must be a string');
    }
    if (!baseUrl || typeof baseUrl !== 'string') {
      throw new Error('BaseUrl is required and must be a string');
    }
  }

  /**
   * Adiciona um endpoint à documentação
   * @param {Endpoint} endpoint
   */
  addEndpoint(endpoint) {
    if (!(endpoint instanceof Endpoint)) {
      throw new Error('Must provide a valid Endpoint instance');
    }
    this.endpoints.push(endpoint);
  }

  /**
   * Retorna endpoints agrupados por path
   * @returns {Object}
   */
  getEndpointsByPath() {
    return this.endpoints.reduce((acc, endpoint) => {
      const path = endpoint.getOpenApiPath();
      if (!acc[path]) {
        acc[path] = [];
      }
      acc[path].push(endpoint);
      return acc;
    }, {});
  }

  /**
   * Retorna total de endpoints
   * @returns {number}
   */
  getTotalEndpoints() {
    return this.endpoints.length;
  }

  /**
   * Retorna estatísticas da documentação
   * @returns {Object}
   */
  getStats() {
    const methods = this.endpoints.reduce((acc, ep) => {
      acc[ep.method] = (acc[ep.method] || 0) + 1;
      return acc;
    }, {});

    return {
      totalEndpoints: this.getTotalEndpoints(),
      totalPaths: Object.keys(this.getEndpointsByPath()).length,
      methodDistribution: methods,
      version: this.version,
      title: this.title
    };
  }
}