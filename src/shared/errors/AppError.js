// ================================
// shared/errors/AppError.js
// ================================

/**
 * Classe de Erro Customizada para a Aplicação
 * Permite tratamento de erros com código de status
 */
export class AppError extends Error {
  /**
   * @param {string} message - Mensagem de erro
   * @param {number} statusCode - Código HTTP de status
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
    
    // Captura stack trace
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Retorna representação JSON do erro
   */
  toJSON() {
    return {
      error: this.name,
      message: this.message,
      statusCode: this.statusCode,
      timestamp: new Date().toISOString()
    };
  }
}

