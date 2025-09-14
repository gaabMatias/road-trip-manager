import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TranslationService } from '../services/translation.service';
import { LanguageService } from '../services/language.service';

export interface TranslationRequest extends Request {
  language?: string;
  userLanguage?: string;
  translationService?: TranslationService;
  languageService?: LanguageService;
}

@Injectable()
export class TranslationMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TranslationMiddleware.name);

  constructor(
    private readonly translationService: TranslationService,
    private readonly languageService: LanguageService,
  ) {}

  use(req: TranslationRequest, res: Response, next: NextFunction): void {
    // Extract language from various sources
    const language = this.extractLanguage(req);
    
    // Set language in request
    req.language = language;
    req.userLanguage = language;
    req.translationService = this.translationService;
    req.languageService = this.languageService;

    // Set language in response headers
    res.setHeader('Content-Language', language);

    // Add translation helper to response
    (res as any).translate = async (key: string, options: any = {}) => {
      return this.translationService.translate(key, language, options);
    };

    next();
  }

  private extractLanguage(req: TranslationRequest): string {
    // Priority order:
    // 1. Query parameter: ?lang=en
    // 2. Header: X-Language
    // 3. Accept-Language header
    // 4. User's saved preference (if authenticated)
    // 5. Default language

    // 1. Query parameter
    if (req.query.lang && typeof req.query.lang === 'string') {
      return this.validateLanguage(req.query.lang);
    }

    // 2. X-Language header
    const xLanguage = req.get('X-Language');
    if (xLanguage) {
      return this.validateLanguage(xLanguage);
    }

    // 3. Accept-Language header
    const acceptLanguage = req.get('Accept-Language');
    if (acceptLanguage) {
      const detectedLanguage = this.languageService.detectLanguageFromHeader(acceptLanguage);
      return this.validateLanguage(detectedLanguage);
    }

    // 4. User's saved preference (would need authentication context)
    // This would be implemented when authentication is available
    // const userId = req.user?.id;
    // if (userId) {
    //   const userLanguage = await this.translationService.getUserLanguage(userId);
    //   if (userLanguage) {
    //     return this.validateLanguage(userLanguage);
    //   }
    // }

    // 5. Default language
    return 'en';
  }

  private validateLanguage(language: string): string {
    // Validate and normalize language code
    const normalizedLanguage = language.toLowerCase().split('-')[0]; // Get language part only
    
    // Check if language is supported
    const supportedLanguages = ['en', 'pt', 'es', 'fr', 'de', 'it', 'ar', 'zh', 'ja', 'ko'];
    
    if (supportedLanguages.includes(normalizedLanguage)) {
      return normalizedLanguage;
    }

    // Return default if not supported
    return 'en';
  }
}
