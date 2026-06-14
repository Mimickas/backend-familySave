import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();

        // Déterminer le code et le message
        let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Erreur interne du serveur';

        if (exception instanceof HttpException) {
            statusCode = exception.getStatus();
            const res = exception.getResponse();
            // res peut être une string ou un objet { message, error... }
            if (typeof res === 'string') {
                message = res;
            } else if (typeof res === 'object' && res !== null) {
                const m = (res as any).message;
                // Si validation : message est un tableau, on prend le 1er
                message = Array.isArray(m) ? m[0] : m || message;
            }
        }

        response.status(statusCode).json({
            success: false,
            statusCode,
            message,
            data: null,
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
}