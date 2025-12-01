// ================================================
// infrastructure/generators/SwaggerGenerator.js
// ================================================

import { IDocumentationGenerator } from '../../application/ports/IDocumentationGenerator';

/**
 * Adapter: Gerador de Documentação Swagger/OpenAPI 3.0
 * Implementa IDocumentationGenerator
 */
export class SwaggerGenerator extends IDocumentationGenerator {
  /**
   * Gera documentação no formato OpenAPI 3.0
   * @param {ApiDocumentation} documentation
   * @returns {Object} Especificação OpenAPI 3.0
   */
  generate(documentation) {
    const swagger = this.createBaseStructure(documentation);
    this.populatePaths(swagger, documentation);
    return swagger;
  }

  /**
   * Cria a estrutura base do documento OpenAPI
   * @private
   */
  createBaseStructure(documentation) {
    return {
      openapi: '3.0.0',
      info: {
        title: documentation.title,
        version: documentation.version,
        description: `API documentation generated automatically by DocFlow on ${new Date().toISOString()}`,
        contact: {
          name: 'API Support',
          email: 'support@example.com'
        }
      },
      servers: [
        {
          url: documentation.baseUrl,
          description: 'API Server'
        }
      ],
      paths: {},
      components: {
        schemas: {},
        responses: this.generateCommonResponses()
      }
    };
  }

  /**
   * Popula os paths da documentação
   * @private
   */
  populatePaths(swagger, documentation) {
    const endpointsByPath = documentation.getEndpointsByPath();

    Object.entries(endpointsByPath).forEach(([path, endpoints]) => {
      swagger.paths[path] = {};

      endpoints.forEach(endpoint => {
        const method = endpoint.method.toLowerCase();
        swagger.paths[path][method] = this.createOperation(endpoint);
      });
    });
  }

  /**
   * Cria um objeto de operação OpenAPI para um endpoint
   * @private
   */
  createOperation(endpoint) {
    const operation = {
      summary: endpoint.description,
      description: `Endpoint ${endpoint.method} ${endpoint.path}`,
      operationId: this.generateOperationId(endpoint),
      tags: this.extractTags(endpoint.path),
      parameters: this.formatParameters(endpoint.params),
      responses: this.formatResponses(endpoint.responses)
    };

    // Adiciona requestBody apenas para métodos que aceitam corpo
    if (endpoint.acceptsBody() && endpoint.body.length > 0) {
      operation.requestBody = this.createRequestBody(endpoint.body);
    }

    return operation;
  }

  /**
   * Gera um operationId único
   * @private
   */
  generateOperationId(endpoint) {
    const method = endpoint.method.toLowerCase();
    const pathParts = endpoint.path
      .split('/')
      .filter(Boolean)
      .map(part => part.startsWith(':') ? 'By' + this.capitalize(part.slice(1)) : this.capitalize(part));
    
    return method + pathParts.join('');
  }

  /**
   * Extrai tags do path para organização
   * @private
   */
  extractTags(path) {
    const parts = path.split('/').filter(Boolean);
    return parts.length > 0 ? [this.capitalize(parts[0])] : ['Default'];
  }

  /**
   * Formata parâmetros para OpenAPI
   * @private
   */
  formatParameters(params) {
    return params.map(param => ({
      name: param.name,
      in: param.in,
      required: param.required,
      schema: {
        type: param.type || 'string'
      },
      description: `${param.in} parameter: ${param.name}`
    }));
  }

  /**
   * Formata respostas para OpenAPI
   * @private
   */
  formatResponses(responses) {
    const formatted = {};
    
    Object.entries(responses).forEach(([code, response]) => {
      formatted[code] = {
        description: response.description,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                success: { type: 'boolean' },
                message: { type: 'string' },
                data: { type: 'object' }
              }
            }
          }
        }
      };
    });

    return formatted;
  }

  /**
   * Cria requestBody para OpenAPI
   * @private
   */
  createRequestBody(bodyFields) {
    const properties = {};
    const required = [];

    bodyFields.forEach(field => {
      properties[field.name] = {
        type: field.type || 'string',
        description: `Field: ${field.name}`
      };
      // Assume que todos os campos do body são obrigatórios
      required.push(field.name);
    });

    return {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: required,
            properties: properties
          }
        }
      }
    };
  }

  /**
   * Gera respostas comuns reutilizáveis
   * @private
   */
  generateCommonResponses() {
    return {
      BadRequest: {
        description: 'Bad Request - Invalid input',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' }
              }
            }
          }
        }
      },
      Unauthorized: {
        description: 'Unauthorized - Authentication required',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' }
              }
            }
          }
        }
      },
      InternalError: {
        description: 'Internal Server Error',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: { type: 'string' },
                message: { type: 'string' }
              }
            }
          }
        }
      }
    };
  }

  /**
   * Capitaliza primeira letra
   * @private
   */
  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}