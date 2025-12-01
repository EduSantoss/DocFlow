// ================================================
// infrastructure/parsers/strategies/ChainedRouteStrategy.js
// ================================================

import { Endpoint } from '../../../domain/entities/Endpoint';

/**
 * Strategy: Parsing de Rotas Encadeadas
 * Padrão: router.route(path).METHOD1().METHOD2()
 */
export class ChainedRouteStrategy {
  /**
   * @param {string} content - Conteúdo do arquivo
   * @returns {Array<Endpoint>}
   */
  parse(content) {
    const endpoints = [];
    const routePattern = /\.route\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/gi;
    const verbPattern = /\.(get|post|put|patch|delete|options)\s*\((.*?)\)/gi;
    
    let routeMatch;
    while ((routeMatch = routePattern.exec(content)) !== null) {
      const path = routeMatch[1];
      const description = this.extractDescription(content, routeMatch.index);
      
      // Área limitada para buscar verbos encadeados
      const chainArea = content.substring(
        routeMatch.index + routeMatch[0].length,
        routeMatch.index + routeMatch[0].length + 300
      );
      
      verbPattern.lastIndex = 0;
      let verbMatch;
      
      while ((verbMatch = verbPattern.exec(chainArea)) !== null) {
        const method = verbMatch[1];
        const callbackText = verbMatch[2];
        
        const functionBody = this.extractFunctionBody(callbackText);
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
    }
    
    return endpoints;
  }

  extractDescription(content, matchIndex) {
    const beforeMatch = content.substring(Math.max(0, matchIndex - 500), matchIndex);
    const commentMatch = beforeMatch.match(/\/\*\*\s*([\s\S]+?)\s*\*\/(?=\s*[^*/]*$)/);
    
    if (commentMatch) {
      const cleanDoc = commentMatch[1].replace(/^\s*\* ?/gm, '').trim();
      const firstLine = cleanDoc.split('\n').filter(line => line.trim().length > 0)[0];
      return firstLine || 'Endpoint documentation';
    }
    return 'Endpoint documentation';
  }

  extractFunctionBody(callbackText) {
    const match = callbackText.match(/\((?:\w+)\s*,\s*(?:\w+)\)\s*=>\s*\{([\s\S]*?)\}/);
    return match ? match[1] : '';
  }

  extractParams(path, functionBody) {
    const params = [];
    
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

    const destructMatch = functionBody.match(/(?:const|let|var)\s+\{\s*([\w\s,:=]+)\s*\}\s*=\s*req\.query/);
    if (destructMatch) {
      const vars = destructMatch[1]
        .split(',')
        .map(v => v.trim().split(':')[0].trim().split('=')[0].trim())
        .filter(Boolean);
      vars.forEach(v => {
        params.push({ name: v, in: 'query', required: false, type: 'string' });
      });
    }

    return params;
  }

  extractBody(functionBody) {
    const bodyFields = new Set();

    const destructMatch = functionBody.match(/(?:const|let|var)\s+\{\s*([\w\s,:=]+)\s*\}\s*=\s*req\.body/);
    if (destructMatch) {
      const vars = destructMatch[1]
        .split(',')
        .map(v => v.trim().split(':')[0].trim().split('=')[0].trim())
        .filter(Boolean);
      vars.forEach(v => bodyFields.add(v));
    }

    const dotMatches = functionBody.match(/req\.body\.(\w+)/g);
    if (dotMatches) {
      dotMatches.forEach(match => bodyFields.add(match.split('.')[2]));
    }

    return Array.from(bodyFields).map(field => ({ name: field, type: 'string' }));
  }

  generateDefaultResponses() {
    return {
      '200': { description: 'Successful response' },
      '400': { description: 'Bad request' },
      '500': { description: 'Internal server error' }
    };
  }
}