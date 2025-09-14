import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as i18next from 'i18next';

import { Translation, TranslationDocument, TranslationStatus } from '../schemas/translation.schema';
import { Language, LanguageDocument } from '../schemas/language.schema';
import { UserLanguagePreference, UserLanguagePreferenceDocument } from '../schemas/user-language-preference.schema';
import { LanguageService } from './language.service';

export interface TranslationOptions {
  namespace?: string;
  variables?: Record<string, any>;
  count?: number;
  context?: string;
  fallbackLanguage?: string;
  returnKey?: boolean;
}

export interface TranslationResult {
  text: string;
  language: string;
  namespace: string;
  key: string;
  found: boolean;
  fallbackUsed: boolean;
}

@Injectable()
export class TranslationService {
  private readonly logger = new Logger(TranslationService.name);
  private i18nInstance!: i18next.i18n;
  private readonly defaultLanguage = 'en';
  private readonly fallbackLanguage = 'en';

  constructor(
    @InjectModel(Translation.name)
    private readonly translationModel: Model<TranslationDocument>,
    @InjectModel(Language.name)
    private readonly languageModel: Model<LanguageDocument>,
    @InjectModel(UserLanguagePreference.name)
    private readonly userLanguagePreferenceModel: Model<UserLanguagePreferenceDocument>,
    private readonly languageService: LanguageService,
  ) {
    this.initializeI18n();
  }

  /**
   * Initialize i18next instance
   */
  private async initializeI18n(): Promise<void> {
    this.i18nInstance = i18next.createInstance({
      lng: this.defaultLanguage,
      fallbackLng: this.fallbackLanguage,
      debug: process.env.NODE_ENV === 'development',
      interpolation: {
        escapeValue: false,
      },
      resources: {},
    });

    // Load translations from database
    await this.loadTranslationsFromDatabase();
  }

  /**
   * Load translations from database
   */
  private async loadTranslationsFromDatabase(): Promise<void> {
    try {
      const translations = await this.translationModel
        .find({ status: TranslationStatus.ACTIVE })
        .lean();

      const resources: Record<string, Record<string, any>> = {};

      translations.forEach((translation) => {
        if (!resources[translation.language]) {
          resources[translation.language] = {};
        }
        if (!resources[translation.language][translation.namespace]) {
          resources[translation.language][translation.namespace] = {};
        }

        if (translation.isPlural && translation.pluralForms) {
          resources[translation.language][translation.namespace][translation.key] = translation.pluralForms;
        } else {
          resources[translation.language][translation.namespace][translation.key] = translation.value;
        }
      });

      this.i18nInstance.addResourceBundle('en', 'common', resources.en?.common || {}, true, true);
      this.i18nInstance.addResourceBundle('pt', 'common', resources.pt?.common || {}, true, true);
      this.i18nInstance.addResourceBundle('es', 'common', resources.es?.common || {}, true, true);

      this.logger.log(`Loaded ${translations.length} translations from database`);
    } catch (error) {
      this.logger.error('Failed to load translations from database', error);
    }
  }

  /**
   * Translate a key
   */
  async translate(
    key: string,
    language: string,
    options: TranslationOptions = {},
  ): Promise<TranslationResult> {
    const {
      namespace = 'common',
      variables = {},
      count,
      context,
      fallbackLanguage = this.fallbackLanguage,
      returnKey = false,
    } = options;

    try {
      // Set language
      this.i18nInstance.changeLanguage(language);

      // Prepare translation options
      const translationOptions: i18next.TOptions = {
        ...variables,
        ns: namespace,
        lng: language,
        fallbackLng: fallbackLanguage,
        returnObjects: false,
        returnDetails: true,
        interpolation: {
          escapeValue: false,
        },
      };

      if (count !== undefined) {
        translationOptions.count = count;
      }

      if (context) {
        translationOptions.context = context;
      }

      // Get translation
      const result = this.i18nInstance.t(key, translationOptions);

      // Check if translation was found
      const found = result !== key;
      const fallbackUsed = !found && language !== fallbackLanguage;

      // Update usage statistics
      if (found) {
        await this.updateTranslationUsage(key, namespace, language);
      }

      return {
        text: found ? result : (returnKey ? key : `[${key}]`),
        language: found ? language : fallbackLanguage,
        namespace,
        key,
        found,
        fallbackUsed,
      };
    } catch (error) {
      this.logger.error(`Translation error for key: ${key}`, error);
      return {
        text: returnKey ? key : `[${key}]`,
        language: fallbackLanguage,
        namespace,
        key,
        found: false,
        fallbackUsed: true,
      };
    }
  }

  /**
   * Translate multiple keys
   */
  async translateMultiple(
    keys: string[],
    language: string,
    options: TranslationOptions = {},
  ): Promise<Record<string, TranslationResult>> {
    const results: Record<string, TranslationResult> = {};

    for (const key of keys) {
      results[key] = await this.translate(key, language, options);
    }

    return results;
  }

  /**
   * Get user's preferred language
   */
  async getUserLanguage(userId: string): Promise<string> {
    try {
      const preference = await this.userLanguagePreferenceModel
        .findOne({ userId })
        .lean();

      if (preference) {
        return preference.primaryLanguage;
      }

      return this.defaultLanguage;
    } catch (error) {
      this.logger.error(`Failed to get user language for user: ${userId}`, error);
      return this.defaultLanguage;
    }
  }

  /**
   * Set user's language preference
   */
  async setUserLanguage(
    userId: string,
    language: string,
    region: string,
    preferences: any = {},
  ): Promise<UserLanguagePreferenceDocument> {
    try {
      // Verify language exists
      const languageExists = await this.languageService.languageExists(language);
      if (!languageExists) {
        throw new NotFoundException(`Language '${language}' not found`);
      }

      const userPreference = await this.userLanguagePreferenceModel
        .findOneAndUpdate(
          { userId },
          {
            userId,
            primaryLanguage: language,
            region,
            preferences,
            lastUsedAt: new Date(),
            $inc: { usageCount: 1 },
          },
          { upsert: true, new: true },
        );

      return userPreference;
    } catch (error) {
      this.logger.error(`Failed to set user language for user: ${userId}`, error);
      throw error;
    }
  }

  /**
   * Create or update translation
   */
  async createOrUpdateTranslation(
    key: string,
    namespace: string,
    language: string,
    value: string,
    options: {
      description?: string;
      variables?: Record<string, any>;
      context?: string;
      category?: string;
      isPlural?: boolean;
      pluralForms?: Record<string, string>;
      isHtml?: boolean;
      tags?: string[];
      createdBy?: string;
    } = {},
  ): Promise<TranslationDocument> {
    try {
      const translation = await this.translationModel
        .findOneAndUpdate(
          { key, namespace, language },
          {
            key,
            namespace,
            language,
            value,
            description: options.description,
            variables: options.variables,
            context: options.context,
            category: options.category,
            isPlural: options.isPlural || false,
            pluralForms: options.pluralForms,
            isHtml: options.isHtml || false,
            tags: options.tags || [],
            createdBy: options.createdBy,
            status: TranslationStatus.ACTIVE,
            lastUsedAt: new Date(),
          },
          { upsert: true, new: true },
        );

      // Reload translations
      await this.loadTranslationsFromDatabase();

      return translation;
    } catch (error) {
      this.logger.error(`Failed to create/update translation: ${key}`, error);
      throw error;
    }
  }

  /**
   * Get translation by key
   */
  async getTranslation(
    key: string,
    namespace: string,
    language: string,
  ): Promise<TranslationDocument | null> {
    return this.translationModel
      .findOne({ key, namespace, language, status: TranslationStatus.ACTIVE })
      .lean();
  }

  /**
   * Get all translations for a language
   */
  async getTranslationsByLanguage(
    language: string,
    namespace?: string,
  ): Promise<TranslationDocument[]> {
    const query: any = { language, status: TranslationStatus.ACTIVE };
    if (namespace) {
      query.namespace = namespace;
    }

    return this.translationModel.find(query).lean();
  }

  /**
   * Search translations
   */
  async searchTranslations(
    query: string,
    language?: string,
    namespace?: string,
    limit: number = 50,
  ): Promise<TranslationDocument[]> {
    const searchQuery: any = {
      $or: [
        { key: { $regex: query, $options: 'i' } },
        { value: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ],
      status: TranslationStatus.ACTIVE,
    };

    if (language) {
      searchQuery.language = language;
    }

    if (namespace) {
      searchQuery.namespace = namespace;
    }

    return this.translationModel
      .find(searchQuery)
      .limit(limit)
      .sort({ usageCount: -1, lastUsedAt: -1 })
      .lean();
  }

  /**
   * Update translation usage statistics
   */
  private async updateTranslationUsage(
    key: string,
    namespace: string,
    language: string,
  ): Promise<void> {
    try {
      await this.translationModel.updateOne(
        { key, namespace, language },
        {
          $inc: { usageCount: 1 },
          $set: { lastUsedAt: new Date() },
        },
      );
    } catch (error) {
      this.logger.error(`Failed to update translation usage: ${key}`, error);
    }
  }

  /**
   * Get translation statistics
   */
  async getTranslationStats(): Promise<{
    totalTranslations: number;
    languages: number;
    namespaces: number;
    completionByLanguage: Record<string, number>;
    mostUsedTranslations: Array<{ key: string; usageCount: number }>;
  }> {
    const [
      totalTranslations,
      languages,
      namespaces,
      completionStats,
      mostUsed,
    ] = await Promise.all([
      this.translationModel.countDocuments({ status: TranslationStatus.ACTIVE }),
      this.translationModel.distinct('language'),
      this.translationModel.distinct('namespace'),
      this.getCompletionStats(),
      this.translationModel
        .find({ status: TranslationStatus.ACTIVE })
        .sort({ usageCount: -1 })
        .limit(10)
        .select('key usageCount')
        .lean(),
    ]);

    return {
      totalTranslations,
      languages: languages.length,
      namespaces: namespaces.length,
      completionByLanguage: completionStats,
      mostUsedTranslations: mostUsed.map(t => ({
        key: t.key,
        usageCount: t.usageCount,
      })),
    };
  }

  /**
   * Get completion statistics by language
   */
  private async getCompletionStats(): Promise<Record<string, number>> {
    const stats: Record<string, number> = {};

    const languages = await this.translationModel.distinct('language');
    
    for (const language of languages) {
      const totalKeys = await this.translationModel.countDocuments({
        language: 'en', // Use English as reference
        status: TranslationStatus.ACTIVE,
      });

      const translatedKeys = await this.translationModel.countDocuments({
        language,
        status: TranslationStatus.ACTIVE,
      });

      stats[language] = totalKeys > 0 ? (translatedKeys / totalKeys) * 100 : 0;
    }

    return stats;
  }

  /**
   * Reload translations from database
   */
  async reloadTranslations(): Promise<void> {
    await this.loadTranslationsFromDatabase();
    this.logger.log('Translations reloaded from database');
  }
}
