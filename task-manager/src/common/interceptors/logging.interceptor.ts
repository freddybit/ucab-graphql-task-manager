import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Reflector } from '@nestjs/core';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { GraphQLResolveInfo } from 'graphql';
import { LOG_METADATA_KEY } from '../decorators/log.decorator';

/**
 * Capa de AOP y auditoria de Logs para operaciones GraphQL.
 * Intercepta consultas y mutaciones para registrar el inicio, fin y duracion
 * de cada ejecucion con fines de trazabilidad y diagnostico.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if ((context.getType() as string) !== 'graphql') {
      return next.handle();
    }

    const gqlContext = GqlExecutionContext.create(context);
    const info = gqlContext.getInfo<GraphQLResolveInfo>();
    const operation = info?.operation?.operation ?? 'unknown';
    const fieldName = info?.fieldName ?? context.getHandler().name;
    const shouldLog = this.shouldLog(context);

    const startedAt = Date.now();

    if (shouldLog) {
      this.logger.log(
        `[AOP] GraphQL ${operation.toUpperCase()} "${fieldName}" started`,
      );
    }

    return next.handle().pipe(
      tap(() => {
        if (shouldLog) {
          const elapsed = Date.now() - startedAt;
          this.logger.log(
            `[AOP] GraphQL ${operation.toUpperCase()} "${fieldName}" completed in ${elapsed}ms`,
          );
        }
      }),
      catchError((error: Error) => {
        if (shouldLog) {
          const elapsed = Date.now() - startedAt;
          this.logger.error(
            `[AOP] GraphQL ${operation.toUpperCase()} "${fieldName}" failed after ${elapsed}ms`,
            error.stack,
          );
        }

        return throwError(() => error);
      }),
    );
  }

  private shouldLog(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const classRef = context.getClass();
    const metadata = this.reflector.getAllAndOverride<{ enabled?: boolean }>(
      LOG_METADATA_KEY,
      [handler, classRef],
    );

    return metadata?.enabled !== false;
  }
}
