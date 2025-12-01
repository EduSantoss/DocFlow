// ================================================
// infrastructure/parsers/strategies/SimpleRouteStrategy.js
// ================================================

import { Endpoint } from '../../../domain/entities/Endpoint';

/**
 * Strategy: Parsing de Rotas Simples
 * Padrão: router.METHOD(path, handler) ou app.METHOD(path, handler)
 */
export class SimpleRouteStrategy {
  /**
   * @param {string} content - Conteúdo do arquivo
   * @returns {Array<Endpoint>}
   */
  parse(content) {
    const endpoints = [];
    // Padrão: router/app.VERB('path', ...)
    const pattern = /(router|app)\.(get|post|put|patch|delete|options)\s*\(\s*['"`]([^'"`]+)['"`]/gi;
    
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const method = match[2];
      const path = match[3];
      const description = this.extractDescription(content, match.index);
      
      // Extrai corpo da função callback
      const functionBody = this.extractFunctionBody(content, match.index);
      
      const params = this.extractParams(path, functionBody);
      const body = this.extractBody(functionBody);
      
      endpoints.push(
        new Endpoint(
          method,
          path,
          description,
          params,
          body,
          this.generateDefaultResponses()
        )
      );
    }
    
    return endpoints;
  }

  /**
   * Extrai a descrição do JSDoc mais próximo
   * @private
   */
  extractDescription(content, matchIndex) {
    const beforeMatch = content.substring(Math.max(0, matchIndex - 500), matchIndex);
    const commentMatch = beforeMatch.match(/\/\*\*\s*([\s\S]+?)\s*\*\/(?=\s*[^*/]*$)/);
    
    if (commentMatch) {
      const cleanDoc = commentMatch[1]
        .replace(/^\s*\* ?/gm, '')
        .trim();
      const firstLine = cleanDoc.split('\n')
        .filter(line => line.trim().length > 0)[0];
      return firstLine || 'Endpoint documentation';
    }
    return 'Endpoint documentation';
  }

  /**
   * Extrai o corpo da função de callback
   * @private
   */
  extractFunctionBody(content, matchIndex) {
    const area = content.substring(matchIndex, matchIndex + 400);
    const match = area.match(/\((?:\w+)\s*,\s*(?:\w+)\)\s*=>\s*\{([\s\S]+?)\}/);
    return match ? match[1] : '';
  }

  /**
   * Extrai parâmetros (path e query)
   * @private
   */
  extractParams(path, functionBody) {
    const params = [];
    
    // 1. Path params (/users/:id)
    const pathParams = path.match(/:(\w+)/g);
    if (pathParams) {
      pathParams.forEach(param => {
        params.push({
          name: param.substring(1),
          in: 'path',
          required: true,
          type: 'string'
        });
      });
    }

    // 2. Query params via destructuring
    const destructMatch = functionBody.match(/(?:const|let|var)\s+\{\s*([\w\s,:=]+)\s*\}\s*=\s*req\.query/);
    if (destructMatch) {
      const vars = destructMatch[1]
        .split(',')
        .map(v => v.trim().split(':')[0].trim().split('=')[0].trim())
        .filter(Boolean);
      
      vars.forEach(v => {
        params.push({
          name: v,
          in: 'query',
          required: false,
          type: 'string'
        });
      });
    }
    
    // 3. Query params via dot notation
    const dotMatches = functionBody.match(/req\.query\.(\w+)/g);
    if (dotMatches) {
      [...new Set(dotMatches)].forEach(match => {
        const paramName = match.split('.')[2];
        if (!params.some(p => p.name === paramName && p.in === 'query')) {
          params.push({
            name: paramName,
            in: 'query',
            required: false,
            type: 'string'
          });
        }
      });
    }

    return params;
  }

  /**
   * Extrai campos do body
   * @private
   */
  extractBody(functionBody) {
    const bodyFields = new Set();

    // 1. Destructuring
    const destructMatch = functionBody.match(/(?:const|let|var)\s+\{\s*([\w\s,:=]+)\s*\}\s*=\s*req\.body/);
    if (destructMatch) {
      const vars = destructMatch[1]
        .split(',')
        .map(v => v.trim().split(':')[0].trim().split('=')[0].trim())
        .filter(Boolean);
      vars.forEach(v => bodyFields.add(v));
    }

    // 2. Dot notation
    const dotMatches = functionBody.match(/req\.body\.(\w+)/g);
    if (dotMatches) {
      dotMatches.forEach(match => bodyFields.add(match.split('.')[2]));
    }

    return Array.from(bodyFields).map(field => ({
      name: field,
      type: 'string'
    }));
  }

  /**
   * Gera respostas padrão
   * @private
   */
  generateDefaultResponses() {
    return {
      '200': { description: 'Successful response' },
      '400': { description: 'Bad request' },
      '500': { description: 'Internal server error' }
    };
  }
}
