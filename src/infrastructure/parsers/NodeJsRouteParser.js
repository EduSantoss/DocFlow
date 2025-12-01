// ================================================
// infrastructure/parsers/NodeJsRouteParser.js
// ================================================

import { IRouteParser } from '../../application/ports/IRouteParser';
import { SimpleRouteStrategy } from './strategies/SimpleRouteStrategy';
import { ChainedRouteStrategy } from './strategies/ChainedRouteStrategy';

/**
 * Adapter: Parser de Rotas Node.js/Express
 * Implementa IRouteParser usando múltiplas estratégias
 */
export class NodeJsRouteParser extends IRouteParser {
  constructor() {
    super();
    this.strategies = [
      new SimpleRouteStrategy(),
      new ChainedRouteStrategy()
    ];
  }

  /**
   * Faz parsing de um arquivo usando todas as estratégias
   * @param {File} file
   * @returns {Promise<Array<Endpoint>>}
   */
  async parseFile(file) {
    const content = await file.text();
    const allEndpoints = [];

    // Aplica todas as estratégias
    for (const strategy of this.strategies) {
      const endpoints = strategy.parse(content);
      allEndpoints.push(...endpoints);
    }

    return allEndpoints;
  }
}