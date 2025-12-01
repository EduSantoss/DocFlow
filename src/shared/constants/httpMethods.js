// ================================
// shared/constants/httpMethods.js
// ================================

/**
 * Constantes de Métodos HTTP
 */
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
  OPTIONS: 'OPTIONS',
  HEAD: 'HEAD'
};

/**
 * Métodos que aceitam corpo na requisição
 */
export const METHODS_WITH_BODY = [
  HTTP_METHODS.POST,
  HTTP_METHODS.PUT,
  HTTP_METHODS.PATCH
];

/**
 * Cores para cada método (para UI)
 */
export const METHOD_COLORS = {
  [HTTP_METHODS.GET]: 'text-blue-400',
  [HTTP_METHODS.POST]: 'text-green-400',
  [HTTP_METHODS.PUT]: 'text-yellow-400',
  [HTTP_METHODS.PATCH]: 'text-orange-400',
  [HTTP_METHODS.DELETE]: 'text-red-400',
  [HTTP_METHODS.OPTIONS]: 'text-purple-400',
  [HTTP_METHODS.HEAD]: 'text-gray-400'
};