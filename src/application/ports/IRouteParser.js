// ================================
// application/ports/IRouteParser.js
// ================================

/**
 * Port (Interface): IRouteParser
 * Define o contrato para implementações de parsers de rotas
 */
export class IRouteParser {
  /**
   * Faz o parsing de um arquivo e retorna endpoints encontrados
   * @param {File} file - Arquivo a ser processado
   * @returns {Promise<Array<Endpoint>>}
   * @abstract
   */
  // eslint-disable-next-line no-unused-vars
  async parseFile(file) {
    throw new Error('Method parseFile() must be implemented');
  }
}
