import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Language, LanguageDocument, LanguageStatus } from '../schemas/language.schema';

export interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
  region?: string;
  isRTL: boolean;
  currency?: string;
  dateFormat?: string;
  timeFormat?: string;
  numberFormat?: string;
  flag?: string;
}

@Injectable()
export class LanguageService {
  private readonly logger = new Logger(LanguageService.name);

  constructor(
    @InjectModel(Language.name)
    private readonly languageModel: Model<LanguageDocument>,
  ) {
    this.initializeDefaultLanguages();
  }

  /**
   * Initialize default languages
   */
  private async initializeDefaultLanguages(): Promise<void> {
    try {
      const defaultLanguages: LanguageInfo[] = [
        {
          code: 'en',
          name: 'English',
          nativeName: 'English',
          region: 'US',
          isRTL: false,
          currency: 'USD',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          numberFormat: 'en-US',
          flag: '🇺🇸',
        },
        {
          code: 'pt',
          name: 'Portuguese',
          nativeName: 'Português',
          region: 'BR',
          isRTL: false,
          currency: 'BRL',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          numberFormat: 'pt-BR',
          flag: '🇧🇷',
        },
        {
          code: 'es',
          name: 'Spanish',
          nativeName: 'Español',
          region: 'ES',
          isRTL: false,
          currency: 'EUR',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          numberFormat: 'es-ES',
          flag: '🇪🇸',
        },
        {
          code: 'fr',
          name: 'French',
          nativeName: 'Français',
          region: 'FR',
          isRTL: false,
          currency: 'EUR',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          numberFormat: 'fr-FR',
          flag: '🇫🇷',
        },
        {
          code: 'de',
          name: 'German',
          nativeName: 'Deutsch',
          region: 'DE',
          isRTL: false,
          currency: 'EUR',
          dateFormat: 'DD.MM.YYYY',
          timeFormat: '24h',
          numberFormat: 'de-DE',
          flag: '🇩🇪',
        },
        {
          code: 'it',
          name: 'Italian',
          nativeName: 'Italiano',
          region: 'IT',
          isRTL: false,
          currency: 'EUR',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          numberFormat: 'it-IT',
          flag: '🇮🇹',
        },
        {
          code: 'ar',
          name: 'Arabic',
          nativeName: 'العربية',
          region: 'SA',
          isRTL: true,
          currency: 'SAR',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          numberFormat: 'ar-SA',
          flag: '🇸🇦',
        },
        {
          code: 'zh',
          name: 'Chinese',
          nativeName: '中文',
          region: 'CN',
          isRTL: false,
          currency: 'CNY',
          dateFormat: 'YYYY/MM/DD',
          timeFormat: '24h',
          numberFormat: 'zh-CN',
          flag: '🇨🇳',
        },
        {
          code: 'ja',
          name: 'Japanese',
          nativeName: '日本語',
          region: 'JP',
          isRTL: false,
          currency: 'JPY',
          dateFormat: 'YYYY/MM/DD',
          timeFormat: '24h',
          numberFormat: 'ja-JP',
          flag: '🇯🇵',
        },
        {
          code: 'ko',
          name: 'Korean',
          nativeName: '한국어',
          region: 'KR',
          isRTL: false,
          currency: 'KRW',
          dateFormat: 'YYYY/MM/DD',
          timeFormat: '24h',
          numberFormat: 'ko-KR',
          flag: '🇰🇷',
        },
      ];

      for (const langInfo of defaultLanguages) {
        await this.languageModel.findOneAndUpdate(
          { code: langInfo.code },
          {
            ...langInfo,
            status: LanguageStatus.ACTIVE,
            isDefault: langInfo.code === 'en',
            supportedRegions: [langInfo.region],
            completionPercentage: langInfo.code === 'en' ? 100 : 0,
            lastUpdated: new Date(),
            version: '1.0.0',
          },
          { upsert: true, new: true },
        );
      }

      this.logger.log('Default languages initialized');
    } catch (error) {
      this.logger.error('Failed to initialize default languages', error);
    }
  }

  /**
   * Get all active languages
   */
  async getActiveLanguages(): Promise<LanguageDocument[]> {
    return this.languageModel
      .find({ status: LanguageStatus.ACTIVE })
      .sort({ isDefault: -1, name: 1 })
      .lean();
  }

  /**
   * Get language by code
   */
  async getLanguageByCode(code: string): Promise<LanguageDocument | null> {
    return this.languageModel.findOne({ code, status: LanguageStatus.ACTIVE }).lean();
  }

  /**
   * Check if language exists
   */
  async languageExists(code: string): Promise<boolean> {
    const language = await this.languageModel.findOne({ code, status: LanguageStatus.ACTIVE });
    return !!language;
  }

  /**
   * Get default language
   */
  async getDefaultLanguage(): Promise<LanguageDocument | null> {
    return this.languageModel.findOne({ isDefault: true, status: LanguageStatus.ACTIVE }).lean();
  }

  /**
   * Create a new language
   */
  async createLanguage(languageData: {
    code: string;
    name: string;
    nativeName: string;
    region?: string;
    isRTL?: boolean;
    currency?: string;
    dateFormat?: string;
    timeFormat?: string;
    numberFormat?: string;
    flag?: string;
    description?: string;
  }): Promise<LanguageDocument> {
    try {
      // Check if language already exists
      const existingLanguage = await this.languageModel.findOne({ code: languageData.code });
      if (existingLanguage) {
        throw new Error(`Language with code '${languageData.code}' already exists`);
      }

      const language = new this.languageModel({
        ...languageData,
        status: LanguageStatus.ACTIVE,
        isDefault: false,
        supportedRegions: languageData.region ? [languageData.region] : [],
        completionPercentage: 0,
        lastUpdated: new Date(),
        version: '1.0.0',
      });

      return await language.save();
    } catch (error) {
      this.logger.error(`Failed to create language: ${languageData.code}`, error);
      throw error;
    }
  }

  /**
   * Update language
   */
  async updateLanguage(
    code: string,
    updateData: Partial<LanguageInfo>,
  ): Promise<LanguageDocument | null> {
    try {
      const language = await this.languageModel.findOneAndUpdate(
        { code, status: LanguageStatus.ACTIVE },
        {
          ...updateData,
          lastUpdated: new Date(),
        },
        { new: true },
      );

      if (!language) {
        throw new NotFoundException(`Language with code '${code}' not found`);
      }

      return language;
    } catch (error) {
      this.logger.error(`Failed to update language: ${code}`, error);
      throw error;
    }
  }

  /**
   * Delete language (soft delete)
   */
  async deleteLanguage(code: string): Promise<boolean> {
    try {
      const result = await this.languageModel.updateOne(
        { code, status: LanguageStatus.ACTIVE },
        { status: LanguageStatus.DEPRECATED },
      );

      return result.modifiedCount > 0;
    } catch (error) {
      this.logger.error(`Failed to delete language: ${code}`, error);
      throw error;
    }
  }

  /**
   * Get languages by region
   */
  async getLanguagesByRegion(region: string): Promise<LanguageDocument[]> {
    return this.languageModel
      .find({
        supportedRegions: region,
        status: LanguageStatus.ACTIVE,
      })
      .sort({ name: 1 })
      .lean();
  }

  /**
   * Get RTL languages
   */
  async getRTLLanguages(): Promise<LanguageDocument[]> {
    return this.languageModel
      .find({
        isRTL: true,
        status: LanguageStatus.ACTIVE,
      })
      .sort({ name: 1 })
      .lean();
  }

  /**
   * Get language statistics
   */
  async getLanguageStatistics(): Promise<{
    totalLanguages: number;
    activeLanguages: number;
    rtlLanguages: number;
    defaultLanguage: string;
    mostUsedLanguages: Array<{ code: string; name: string; usageCount: number }>;
  }> {
    const [
      totalLanguages,
      activeLanguages,
      rtlLanguages,
      defaultLanguage,
    ] = await Promise.all([
      this.languageModel.countDocuments(),
      this.languageModel.countDocuments({ status: LanguageStatus.ACTIVE }),
      this.languageModel.countDocuments({ isRTL: true, status: LanguageStatus.ACTIVE }),
      this.languageModel.findOne({ isDefault: true }).select('code'),
    ]);

    return {
      totalLanguages,
      activeLanguages,
      rtlLanguages,
      defaultLanguage: defaultLanguage?.code || 'en',
      mostUsedLanguages: [], // This would be populated from usage statistics
    };
  }

  /**
   * Detect language from user agent or accept-language header
   */
  detectLanguageFromHeader(acceptLanguage: string): string {
    if (!acceptLanguage) {
      return 'en';
    }

    // Parse Accept-Language header
    const languages = acceptLanguage
      .split(',')
      .map(lang => {
        const [code, qValue] = lang.trim().split(';q=');
        return {
          code: code.split('-')[0], // Get language code without region
          quality: qValue ? parseFloat(qValue) : 1.0,
        };
      })
      .sort((a, b) => b.quality - a.quality);

    // Return the highest quality language that we support
    for (const lang of languages) {
      if (this.isLanguageSupported(lang.code)) {
        return lang.code;
      }
    }

    return 'en'; // Default fallback
  }

  /**
   * Check if language is supported
   */
  private isLanguageSupported(code: string): boolean {
    const supportedLanguages = ['en', 'pt', 'es', 'fr', 'de', 'it', 'ar', 'zh', 'ja', 'ko'];
    return supportedLanguages.includes(code);
  }

  /**
   * Get language info for formatting
   */
  async getLanguageFormattingInfo(code: string): Promise<{
    dateFormat: string;
    timeFormat: string;
    numberFormat: string;
    currency: string;
    isRTL: boolean;
  } | null> {
    const language = await this.getLanguageByCode(code);
    if (!language) {
      return null;
    }

    return {
      dateFormat: language.dateFormat || 'MM/DD/YYYY',
      timeFormat: language.timeFormat || '24h',
      numberFormat: language.numberFormat || 'en-US',
      currency: language.currency || 'USD',
      isRTL: language.isRTL || false,
    };
  }
}
