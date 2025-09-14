import { Injectable, Logger } from '@nestjs/common';
import { TranslationService } from '../services/translation.service';
import { LanguageService } from '../services/language.service';
import { Translate, CurrentLanguage } from '../decorators/translate.decorator';

/**
 * Example service showing how to use the translation system
 */
@Injectable()
export class TranslationUsageExample {
  private readonly logger = new Logger(TranslationUsageExample.name);

  constructor(
    private readonly translationService: TranslationService,
    private readonly languageService: LanguageService,
  ) {}

  /**
   * Example of using translation service directly
   */
  async createUser(userData: any, language: string = 'en'): Promise<any> {
    try {
      // Create user logic here
      const user = { id: '123', ...userData };

      // Translate success message
      const successMessage = await this.translationService.translate(
        'user.created.successfully',
        language,
        {
          namespace: 'messages',
          variables: { name: user.name },
        },
      );

      return {
        success: true,
        message: successMessage.text,
        user,
      };
    } catch (error) {
      // Translate error message
      const errorMessage = await this.translationService.translate(
        'user.creation.failed',
        language,
        {
          namespace: 'errors',
          variables: { error: (error as Error).message },
        },
      );

      return {
        success: false,
        error: errorMessage.text,
      };
    }
  }

  /**
   * Example of using translation decorators in controller
   */
  async getUserProfile(
    userId: string,
    @CurrentLanguage() language: string,
    @Translate() translate: any,
  ): Promise<any> {
    try {
      // Get user profile logic here
      const profile = { id: userId, name: 'John Doe', email: 'john@example.com' };

      // Translate messages using decorator
      const welcomeMessage = await translate.translate('profile.welcome', {
        namespace: 'messages',
        variables: { name: profile.name },
      });

      const lastLoginMessage = await translate.translate('profile.last.login', {
        namespace: 'messages',
        variables: { date: '2024-01-15' },
      });

      return {
        success: true,
        message: welcomeMessage.text,
        profile: {
          ...profile,
          lastLoginMessage: lastLoginMessage.text,
        },
      };
    } catch (error) {
      const errorMessage = await translate.translate('profile.load.failed', {
        namespace: 'errors',
      });

      return {
        success: false,
        error: errorMessage.text,
      };
    }
  }

  /**
   * Example of translating validation errors
   */
  async validateUserData(userData: any, language: string = 'en'): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    const errors: string[] = [];

    // Validate name
    if (!userData.name) {
      const error = await this.translationService.translate(
        'validation.name.required',
        language,
        { namespace: 'validation' },
      );
      errors.push(error.text);
    }

    // Validate email
    if (!userData.email || !this.isValidEmail(userData.email)) {
      const error = await this.translationService.translate(
        'validation.email.invalid',
        language,
        { namespace: 'validation' },
      );
      errors.push(error.text);
    }

    // Validate password
    if (!userData.password || userData.password.length < 8) {
      const error = await this.translationService.translate(
        'validation.password.too.short',
        language,
        {
          namespace: 'validation',
          variables: { minLength: 8 },
        },
      );
      errors.push(error.text);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Example of translating plural forms
   */
  async getItemCount(count: number, language: string = 'en'): Promise<string> {
    const translation = await this.translationService.translate(
      'items.count',
      language,
      {
        namespace: 'messages',
        count,
        variables: { count },
      },
    );

    return translation.text;
  }

  /**
   * Example of translating with context
   */
  async getContextualMessage(context: string, language: string = 'en'): Promise<string> {
    const translation = await this.translationService.translate(
      'message.greeting',
      language,
      {
        namespace: 'messages',
        context, // 'formal', 'informal', 'casual'
        variables: { time: this.getTimeOfDay() },
      },
    );

    return translation.text;
  }

  /**
   * Example of translating HTML content
   */
  async getHtmlMessage(language: string = 'en'): Promise<string> {
    const translation = await this.translationService.translate(
      'message.html.content',
      language,
      {
        namespace: 'messages',
        variables: {
          link: '<a href="/help">Help Center</a>',
          strong: '<strong>Important</strong>',
        },
      },
    );

    return translation.text;
  }

  /**
   * Example of batch translation
   */
  async getBatchMessages(language: string = 'en'): Promise<Record<string, string>> {
    const keys = [
      'welcome.title',
      'welcome.subtitle',
      'welcome.description',
      'welcome.button.text',
    ];

    const translations = await this.translationService.translateMultiple(keys, language, {
      namespace: 'welcome',
      variables: { appName: 'Road Trip Manager' },
    });

    const result: Record<string, string> = {};
    for (const [key, translation] of Object.entries(translations)) {
      result[key] = translation.text;
    }

    return result;
  }

  /**
   * Example of setting user language preference
   */
  async setUserLanguagePreference(
    userId: string,
    language: string,
    region: string,
  ): Promise<any> {
    try {
      const preference = await this.translationService.setUserLanguage(
        userId,
        language,
        region,
        {
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          currency: 'BRL',
          temperatureUnit: 'celsius',
          distanceUnit: 'metric',
        },
      );

      const successMessage = await this.translationService.translate(
        'language.preference.updated',
        language,
        {
          namespace: 'messages',
          variables: { language: language.toUpperCase() },
        },
      );

      return {
        success: true,
        message: successMessage.text,
        preference,
      };
    } catch (error) {
      const errorMessage = await this.translationService.translate(
        'language.preference.update.failed',
        language,
        {
          namespace: 'errors',
        },
      );

      return {
        success: false,
        error: errorMessage.text,
      };
    }
  }

  /**
   * Example of getting language-specific formatting
   */
  async formatUserData(userData: any, language: string = 'en'): Promise<any> {
    const formattingInfo = await this.languageService.getLanguageFormattingInfo(language);

    if (!formattingInfo) {
      return userData;
    }

    return {
      ...userData,
      formattedDate: this.formatDate(userData.createdAt, formattingInfo.dateFormat),
      formattedCurrency: this.formatCurrency(userData.balance, formattingInfo.currency),
      formattedNumber: this.formatNumber(userData.score, formattingInfo.numberFormat),
      isRTL: formattingInfo.isRTL,
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private getTimeOfDay(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  }

  private formatDate(date: Date, format: string): string {
    // Simple date formatting implementation
    const d = new Date(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();

    switch (format) {
      case 'DD/MM/YYYY':
        return `${day}/${month}/${year}`;
      case 'MM/DD/YYYY':
        return `${month}/${day}/${year}`;
      case 'YYYY/MM/DD':
        return `${year}/${month}/${day}`;
      default:
        return d.toLocaleDateString();
    }
  }

  private formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  }

  private formatNumber(number: number, format: string): string {
    return new Intl.NumberFormat(format).format(number);
  }
}
