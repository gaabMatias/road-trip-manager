import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { TranslationRequest } from '../middleware/translation.middleware';

export interface TranslateOptions {
  namespace?: string;
  variables?: Record<string, any>;
  count?: number;
  context?: string;
  fallbackLanguage?: string;
  returnKey?: boolean;
}

/**
 * Decorator to get the translation function
 */
export const Translate = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<TranslationRequest>();
    const language = request.language || 'en';
    const translationService = request.translationService;

    if (!translationService) {
      throw new Error('TranslationService not available in request context');
    }

    return {
      translate: async (key: string, options: TranslateOptions = {}) => {
        return translationService.translate(key, language, options);
      },
      translateMultiple: async (keys: string[], options: TranslateOptions = {}) => {
        return translationService.translateMultiple(keys, language, options);
      },
      language,
    };
  },
);

/**
 * Decorator to get the current language
 */
export const CurrentLanguage = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<TranslationRequest>();
    return request.language || 'en';
  },
);

/**
 * Decorator to get the language service
 */
export const LanguageService = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<TranslationRequest>();
    return request.languageService;
  },
);
