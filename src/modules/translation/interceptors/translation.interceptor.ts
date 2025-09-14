import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslationService } from '../services/translation.service';
import { TranslationRequest } from '../middleware/translation.middleware';

export interface TranslatableResponse {
  message?: string;
  messages?: string[];
  error?: string;
  errors?: string[];
  [key: string]: any;
}

@Injectable()
export class TranslationInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TranslationInterceptor.name);

  constructor(private readonly translationService: TranslationService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<TranslationRequest>();
    const language = request.language || 'en';

    return next.handle().pipe(
      map(async (data: any) => {
        if (!data || typeof data !== 'object') {
          return data;
        }

        // Translate response messages
        return await this.translateResponse(data, language);
      }),
    );
  }

  private async translateResponse(data: TranslatableResponse, language: string): Promise<any> {
    try {
      const translatedData = { ...data };

      // Translate single message
      if (translatedData.message && typeof translatedData.message === 'string') {
        const translation = await this.translationService.translate(
          translatedData.message,
          language,
          { namespace: 'messages' },
        );
        translatedData.message = translation.text;
      }

      // Translate messages array
      if (translatedData.messages && Array.isArray(translatedData.messages)) {
        const translatedMessages = await Promise.all(
          translatedData.messages.map(async (message: string) => {
            if (typeof message === 'string') {
              const translation = await this.translationService.translate(
                message,
                language,
                { namespace: 'messages' },
              );
              return translation.text;
            }
            return message;
          }),
        );
        translatedData.messages = translatedMessages;
      }

      // Translate single error
      if (translatedData.error && typeof translatedData.error === 'string') {
        const translation = await this.translationService.translate(
          translatedData.error,
          language,
          { namespace: 'errors' },
        );
        translatedData.error = translation.text;
      }

      // Translate errors array
      if (translatedData.errors && Array.isArray(translatedData.errors)) {
        const translatedErrors = await Promise.all(
          translatedData.errors.map(async (error: string) => {
            if (typeof error === 'string') {
              const translation = await this.translationService.translate(
                error,
                language,
                { namespace: 'errors' },
              );
              return translation.text;
            }
            return error;
          }),
        );
        translatedData.errors = translatedErrors;
      }

      // Recursively translate nested objects
      for (const key in translatedData) {
        if (translatedData[key] && typeof translatedData[key] === 'object') {
          translatedData[key] = await this.translateResponse(translatedData[key], language);
        }
      }

      return translatedData;
    } catch (error) {
      this.logger.error('Failed to translate response', error);
      return data; // Return original data if translation fails
    }
  }
}
