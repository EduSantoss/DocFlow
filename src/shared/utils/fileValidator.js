// ================================
// shared/utils/fileValidator.js
// ================================

/**
 * Validador de Arquivos
 * Garante segurança e integridade dos arquivos enviados
 */
export class FileValidator {
  static ALLOWED_EXTENSIONS = ['.js', '.ts'];
  static MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  /**
   * Valida se o arquivo é permitido
   * @param {File} file
   * @returns {Object} { valid: boolean, error?: string }
   */
  static validate(file) {
    // 1. Valida existência
    if (!file) {
      return { valid: false, error: 'File is required' };
    }

    // 2. Valida nome
    const nameValidation = this.validateFileName(file.name);
    if (!nameValidation.valid) {
      return nameValidation;
    }

    // 3. Valida extensão
    const extensionValidation = this.validateExtension(file.name);
    if (!extensionValidation.valid) {
      return extensionValidation;
    }

    // 4. Valida tamanho
    const sizeValidation = this.validateSize(file.size);
    if (!sizeValidation.valid) {
      return sizeValidation;
    }

    return { valid: true };
  }

  /**
   * Valida nome do arquivo
   * @private
   */
  static validateFileName(fileName) {
    // Remove caracteres perigosos
    const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, '');
    
    if (fileName !== sanitized) {
      return {
        valid: false,
        error: 'File name contains invalid characters'
      };
    }

    if (fileName.length === 0 || fileName.length > 255) {
      return {
        valid: false,
        error: 'File name must be between 1 and 255 characters'
      };
    }

    return { valid: true };
  }

  /**
   * Valida extensão do arquivo
   * @private
   */
  static validateExtension(fileName) {
    const extension = fileName.slice(fileName.lastIndexOf('.')).toLowerCase();
    
    if (!this.ALLOWED_EXTENSIONS.includes(extension)) {
      return {
        valid: false,
        error: `Only ${this.ALLOWED_EXTENSIONS.join(', ')} files are allowed`
      };
    }

    return { valid: true };
  }

  /**
   * Valida tamanho do arquivo
   * @private
   */
  static validateSize(fileSize) {
    if (fileSize > this.MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `File size must be less than ${this.MAX_FILE_SIZE / 1024 / 1024}MB`
      };
    }

    if (fileSize === 0) {
      return {
        valid: false,
        error: 'File is empty'
      };
    }

    return { valid: true };
  }

  /**
   * Valida múltiplos arquivos
   * @param {Array<File>} files
   * @returns {Object} { valid: boolean, errors?: Array }
   */
  static validateMultiple(files) {
    const errors = [];

    files.forEach((file, index) => {
      const result = this.validate(file);
      if (!result.valid) {
        errors.push({
          index,
          fileName: file.name,
          error: result.error
        });
      }
    });

    return errors.length > 0 
      ? { valid: false, errors }
      : { valid: true };
  }
}