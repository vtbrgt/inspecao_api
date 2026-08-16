import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

interface ErrorResponseBody {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

/**
 * Garante que toda resposta de erro da API, validação de DTO, 404, conflito
 * de regra de negócio, ou qualquer exceção não tratada saia no mesmo
 * formato JSON.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionsFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = isHttpException ? exception.getResponse() : null;

    const message = this.extractMessage(exception, isHttpException, payload);

    if (!isHttpException) {
      this.logger.error(exception instanceof Error ? exception.stack : exception);
    }

    const body: ErrorResponseBody = {
      statusCode: status,
      error: isHttpException ? exception.name : 'InternalServerError',
      message,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    };

    response.status(status).json(body);
  }

  private extractMessage(
    exception: unknown,
    isHttpException: boolean,
    payload: string | object | null,
  ): string | string[] {
    if (payload && typeof payload === 'object' && 'message' in payload) {
      return (payload as { message: string | string[] }).message;
    }
    if (isHttpException && exception instanceof HttpException) {
      return exception.message;
    }
    return 'Erro interno do servidor.';
  }
}
