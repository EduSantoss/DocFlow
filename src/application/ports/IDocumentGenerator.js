// =============================================
// application/ports/IDocumentationGenerator.js
// =============================================

/**
 * Port (Interface): IDocumentationGenerator
 * Define o contrato para geradores de documentação
 */
export class IDocumentationGenerator {
  /**
   * Gera documentação a partir de ApiDocumentation
   * @param {ApiDocumentation} documentation
   * @returns {Object} Documentação no formato específico
   * @abstract
   */
  // eslint-disable-next-line no-unused-vars
  generate(documentation) {
    throw new Error('Method generate() must be implemented');
  }
}

