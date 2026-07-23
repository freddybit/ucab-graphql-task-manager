import { SetMetadata } from '@nestjs/common';

export const LOG_METADATA_KEY = 'LOG_METADATA_KEY';

/**
 * Decorador de AOP para Auditoría de Logs.
 * Permite marcar clases o metodos de resolvers GraphQL para registrar
 * automaticamente sus eventos de inicio, fin y errores.
 */
export const Log = (options: { enabled?: boolean } = {}) =>
  SetMetadata(LOG_METADATA_KEY, options);
