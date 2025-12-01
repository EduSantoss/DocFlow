// =============================================
// application/use-cases/GenerateDocumentationUseCase.js
// =============================================

import { ApiDocumentation } from '../../domain/entities/ApiDocumentation';
import { AppError } from '../../shared/errors/AppError';

/**
 * Use Case: Gerar Documentação de API
 * 
 * Responsabilidades:
 * - Orquestrar o processo de geração de documentação
 * - Validar inputs
 * - Coordenar parsers e geradores
 * - Tratar erros
 */
export class GenerateDocumentationUseCase {
  /**
   * @param {IRouteParser} parserPort - Implementação de parser
   * @param {IDocumentationGenerator} generatorPort - Implementação de gerador
   */
  constructor(parserPort, generatorPort) {
    if (!parserPort || !generatorPort) {
      throw new AppError('Parser and Generator are required', 400);
    }
    
    this.parserPort = parserPort;
    this.generatorPort = generatorPort;
  }

  /**
   * Executa o caso de uso
   * @param {Array<File>} files - Arquivos de rotas
   * @param {Object} metadata - Metadados da API (title, version, baseUrl)
   * @returns {Promise<Object>} Documentação gerada
   */
  async execute(files, metadata) {
    try {
      // 1. Validação de entrada
      this.validateInputs(files, metadata);

      // 2. Parsing de todos os arquivos
      const allEndpoints = await this.parseAllFiles(files);

      // 3. Criação da documentação
      const documentation = this.createDocumentation(metadata, allEndpoints);

      // 4. Geração do formato final
      const generatedDoc = this.generatorPort.generate(documentation);

      // 5. Retorno com metadados adicionais
      return {
        documentation: generatedDoc,
        stats: documentation.getStats(),
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(`Failed to generate documentation: ${error.message}`, 500);
    }
  }

  /**
   * Valida os inputs do caso de uso
   * @private
   */
  validateInputs(files, metadata) {
    if (!Array.isArray(files) || files.length === 0) {
      throw new AppError('At least one file is required', 400);
    }

    if (!metadata || !metadata.title || !metadata.version || !metadata.baseUrl) {
      throw new AppError('Metadata (title, version, baseUrl) is required', 400);
    }

    // Validação adicional de URLs
    try {
      new URL(metadata.baseUrl);
    } catch {
      throw new AppError('Invalid baseUrl format', 400);
    }
  }

  /**
   * Faz parsing de todos os arquivos
   * @private
   */
  async parseAllFiles(files) {
    const allEndpoints = [];
    const errors = [];

    for (const file of files) {
      try {
        const endpoints = await this.parserPort.parseFile(file);
        allEndpoints.push(...endpoints);
      } catch (error) {
        errors.push({
          file: file.name,
          error: error.message
        });
      }
    }

    // Se houver erros mas também endpoints, continua e loga os erros
    if (errors.length > 0) {
      console.warn('Some files failed to parse:', errors);
    }

    // Se não encontrou nenhum endpoint, lança erro
    if (allEndpoints.length === 0) {
      throw new AppError('No endpoints found in provided files', 400);
    }

    return allEndpoints;
  }

  /**
   * Cria a entidade ApiDocumentation
   * @private
   */
  createDocumentation(metadata, endpoints) {
    const documentation = new ApiDocumentation(
      metadata.title,
      metadata.version,
      metadata.baseUrl
    );

    // Remove duplicatas (mesmo método + path)
    const uniqueEndpoints = this.removeDuplicates(endpoints);
    
    uniqueEndpoints.forEach(endpoint => {
      documentation.addEndpoint(endpoint);
    });

    return documentation;
  }

  /**
   * Remove endpoints duplicados
   * @private
   */
  removeDuplicates(endpoints) {
    const seen = new Set();
    return endpoints.filter(ep => {
      const key = `${ep.method}:${ep.path}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }
}