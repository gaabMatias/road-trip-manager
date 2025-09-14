import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBody, ApiParam } from '@nestjs/swagger';

import { TranslationService } from '../services/translation.service';
import { LanguageService } from '../services/language.service';
import { TranslationGuard } from '../guards/translation.guard';
import { CreateTranslationDto, UpdateTranslationDto, TranslationResponseDto } from '../dto/translation.dto';
import { CreateLanguageDto, UpdateLanguageDto, LanguageResponseDto } from '../dto/language.dto';
import { SetUserLanguageDto, UserLanguagePreferenceResponseDto } from '../dto/user-language-preference.dto';

@ApiTags('Translation')
@Controller('translation')
@UseGuards(TranslationGuard)
export class TranslationController {
  constructor(
    private readonly translationService: TranslationService,
    private readonly languageService: LanguageService,
  ) {}

  @Get('languages')
  @ApiOperation({ summary: 'Get all active languages' })
  @ApiResponse({ status: 200, description: 'List of active languages', type: [LanguageResponseDto] })
  async getLanguages(): Promise<LanguageResponseDto[]> {
    const languages = await this.languageService.getActiveLanguages();
    return languages.map(lang => ({
      id: (lang as any)._id.toString(),
      code: lang.code,
      name: lang.name,
      nativeName: lang.nativeName,
      region: lang.region,
      isRTL: lang.isRTL,
      currency: lang.currency,
      dateFormat: lang.dateFormat,
      timeFormat: lang.timeFormat,
      numberFormat: lang.numberFormat,
      flag: lang.flag,
      isDefault: lang.isDefault,
      completionPercentage: lang.completionPercentage,
      supportedRegions: lang.supportedRegions,
      description: lang.description,
      createdAt: (lang as any).createdAt,
      updatedAt: (lang as any).updatedAt,
    }));
  }

  @Get('languages/:code')
  @ApiOperation({ summary: 'Get language by code' })
  @ApiParam({ name: 'code', description: 'Language code (e.g., en, pt, es)' })
  @ApiResponse({ status: 200, description: 'Language details', type: LanguageResponseDto })
  async getLanguage(@Param('code') code: string): Promise<LanguageResponseDto | null> {
    const language = await this.languageService.getLanguageByCode(code);
    if (!language) {
      return null;
    }

    return {
      id: (language as any)._id.toString(),
      code: language.code,
      name: language.name,
      nativeName: language.nativeName,
      region: language.region,
      isRTL: language.isRTL,
      currency: language.currency,
      dateFormat: language.dateFormat,
      timeFormat: language.timeFormat,
      numberFormat: language.numberFormat,
      flag: language.flag,
      isDefault: language.isDefault,
      completionPercentage: language.completionPercentage,
      supportedRegions: language.supportedRegions,
      description: language.description,
      createdAt: (language as any).createdAt,
      updatedAt: (language as any).updatedAt,
    };
  }

  @Post('languages')
  @ApiOperation({ summary: 'Create a new language' })
  @ApiBody({ type: CreateLanguageDto })
  @ApiResponse({ status: 201, description: 'Language created successfully', type: LanguageResponseDto })
  async createLanguage(@Body() createLanguageDto: CreateLanguageDto): Promise<LanguageResponseDto> {
    const language = await this.languageService.createLanguage(createLanguageDto);
    return {
      id: (language as any)._id.toString(),
      code: language.code,
      name: language.name,
      nativeName: language.nativeName,
      region: language.region,
      isRTL: language.isRTL,
      currency: language.currency,
      dateFormat: language.dateFormat,
      timeFormat: language.timeFormat,
      numberFormat: language.numberFormat,
      flag: language.flag,
      isDefault: language.isDefault,
      completionPercentage: language.completionPercentage,
      supportedRegions: language.supportedRegions,
      description: language.description,
      createdAt: (language as any).createdAt,
      updatedAt: (language as any).updatedAt,
    };
  }

  @Put('languages/:code')
  @ApiOperation({ summary: 'Update language' })
  @ApiParam({ name: 'code', description: 'Language code' })
  @ApiBody({ type: UpdateLanguageDto })
  @ApiResponse({ status: 200, description: 'Language updated successfully', type: LanguageResponseDto })
  async updateLanguage(
    @Param('code') code: string,
    @Body() updateLanguageDto: UpdateLanguageDto,
  ): Promise<LanguageResponseDto> {
    const language = await this.languageService.updateLanguage(code, updateLanguageDto);
    return {
      id: (language as any)._id.toString(),
      code: language!.code,
      name: language!.name,
      nativeName: language!.nativeName,
      region: language!.region,
      isRTL: language!.isRTL,
      currency: language!.currency,
      dateFormat: language!.dateFormat,
      timeFormat: language!.timeFormat,
      numberFormat: language!.numberFormat,
      flag: language!.flag,
      isDefault: language!.isDefault,
      completionPercentage: language!.completionPercentage,
      supportedRegions: language!.supportedRegions,
      description: language!.description,
      createdAt: (language as any).createdAt,
      updatedAt: (language as any).updatedAt,
    };
  }

  @Delete('languages/:code')
  @ApiOperation({ summary: 'Delete language' })
  @ApiParam({ name: 'code', description: 'Language code' })
  @ApiResponse({ status: 200, description: 'Language deleted successfully' })
  async deleteLanguage(@Param('code') code: string): Promise<{ success: boolean }> {
    const success = await this.languageService.deleteLanguage(code);
    return { success };
  }

  @Get('translate')
  @ApiOperation({ summary: 'Translate a key' })
  @ApiQuery({ name: 'key', description: 'Translation key' })
  @ApiQuery({ name: 'language', description: 'Target language code' })
  @ApiQuery({ name: 'namespace', required: false, description: 'Translation namespace' })
  @ApiQuery({ name: 'variables', required: false, description: 'Variables to interpolate' })
  @ApiResponse({ status: 200, description: 'Translation result' })
  async translate(
    @Query('key') key: string,
    @Query('language') language: string,
    @Query('namespace') namespace?: string,
    @Query('variables') variables?: string,
  ) {
    const parsedVariables = variables ? JSON.parse(variables) : {};
    return this.translationService.translate(key, language, {
      namespace,
      variables: parsedVariables,
    });
  }

  @Post('translate')
  @ApiOperation({ summary: 'Translate multiple keys' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        keys: { type: 'array', items: { type: 'string' } },
        language: { type: 'string' },
        namespace: { type: 'string' },
        variables: { type: 'object' },
      },
      required: ['keys', 'language'],
    },
  })
  @ApiResponse({ status: 200, description: 'Translation results' })
  async translateMultiple(@Body() body: {
    keys: string[];
    language: string;
    namespace?: string;
    variables?: Record<string, any>;
  }) {
    return this.translationService.translateMultiple(body.keys, body.language, {
      namespace: body.namespace,
      variables: body.variables,
    });
  }

  @Get('translations')
  @ApiOperation({ summary: 'Get translations by language' })
  @ApiQuery({ name: 'language', description: 'Language code' })
  @ApiQuery({ name: 'namespace', required: false, description: 'Namespace filter' })
  @ApiResponse({ status: 200, description: 'List of translations', type: [TranslationResponseDto] })
  async getTranslations(
    @Query('language') language: string,
    @Query('namespace') namespace?: string,
  ): Promise<TranslationResponseDto[]> {
    const translations = await this.translationService.getTranslationsByLanguage(language, namespace);
    return translations.map(translation => ({
      id: (translation as any)._id.toString(),
      key: translation.key,
      namespace: translation.namespace,
      language: translation.language,
      value: translation.value,
      description: translation.description,
      status: translation.status,
      variables: translation.variables,
      context: translation.context,
      category: translation.category,
      version: translation.version,
      isPlural: translation.isPlural,
      pluralForms: translation.pluralForms,
      isHtml: translation.isHtml,
      tags: translation.tags,
      usageCount: translation.usageCount,
      lastUsedAt: translation.lastUsedAt,
      createdAt: (translation as any).createdAt,
      updatedAt: (translation as any).updatedAt,
    }));
  }

  @Post('translations')
  @ApiOperation({ summary: 'Create or update translation' })
  @ApiBody({ type: CreateTranslationDto })
  @ApiResponse({ status: 201, description: 'Translation created/updated successfully', type: TranslationResponseDto })
  async createTranslation(@Body() createTranslationDto: CreateTranslationDto): Promise<TranslationResponseDto> {
    const translation = await this.translationService.createOrUpdateTranslation(
      createTranslationDto.key,
      createTranslationDto.namespace,
      createTranslationDto.language,
      createTranslationDto.value,
      {
        description: createTranslationDto.description,
        variables: createTranslationDto.variables,
        context: createTranslationDto.context,
        category: createTranslationDto.category,
        isPlural: createTranslationDto.isPlural,
        pluralForms: createTranslationDto.pluralForms,
        isHtml: createTranslationDto.isHtml,
        tags: createTranslationDto.tags,
        createdBy: createTranslationDto.createdBy,
      },
    );

    return {
      id: (translation as any)._id.toString(),
      key: translation.key,
      namespace: translation.namespace,
      language: translation.language,
      value: translation.value,
      description: translation.description,
      status: translation.status,
      variables: translation.variables,
      context: translation.context,
      category: translation.category,
      version: translation.version,
      isPlural: translation.isPlural,
      pluralForms: translation.pluralForms,
      isHtml: translation.isHtml,
      tags: translation.tags,
      usageCount: translation.usageCount,
      lastUsedAt: translation.lastUsedAt,
      createdAt: (translation as any).createdAt,
      updatedAt: (translation as any).updatedAt,
    };
  }

  @Put('translations/:id')
  @ApiOperation({ summary: 'Update translation' })
  @ApiParam({ name: 'id', description: 'Translation ID' })
  @ApiBody({ type: UpdateTranslationDto })
  @ApiResponse({ status: 200, description: 'Translation updated successfully', type: TranslationResponseDto })
  async updateTranslation(
    @Param('id') id: string,
    @Body() updateTranslationDto: UpdateTranslationDto,
  ): Promise<TranslationResponseDto> {
    // This would be implemented to update an existing translation
    throw new Error('Not implemented yet');
  }

  @Get('search')
  @ApiOperation({ summary: 'Search translations' })
  @ApiQuery({ name: 'q', description: 'Search query' })
  @ApiQuery({ name: 'language', required: false, description: 'Language filter' })
  @ApiQuery({ name: 'namespace', required: false, description: 'Namespace filter' })
  @ApiQuery({ name: 'limit', required: false, description: 'Result limit' })
  @ApiResponse({ status: 200, description: 'Search results', type: [TranslationResponseDto] })
  async searchTranslations(
    @Query('q') query: string,
    @Query('language') language?: string,
    @Query('namespace') namespace?: string,
    @Query('limit') limit?: string,
  ): Promise<TranslationResponseDto[]> {
    const translations = await this.translationService.searchTranslations(
      query,
      language,
      namespace,
      limit ? parseInt(limit) : 50,
    );

    return translations.map(translation => ({
      id: (translation as any)._id.toString(),
      key: translation.key,
      namespace: translation.namespace,
      language: translation.language,
      value: translation.value,
      description: translation.description,
      status: translation.status,
      variables: translation.variables,
      context: translation.context,
      category: translation.category,
      version: translation.version,
      isPlural: translation.isPlural,
      pluralForms: translation.pluralForms,
      isHtml: translation.isHtml,
      tags: translation.tags,
      usageCount: translation.usageCount,
      lastUsedAt: translation.lastUsedAt,
      createdAt: (translation as any).createdAt,
      updatedAt: (translation as any).updatedAt,
    }));
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get translation statistics' })
  @ApiResponse({ status: 200, description: 'Translation statistics' })
  async getStats() {
    return this.translationService.getTranslationStats();
  }

  @Post('user-language')
  @ApiOperation({ summary: 'Set user language preference' })
  @ApiBody({ type: SetUserLanguageDto })
  @ApiResponse({ status: 201, description: 'User language preference set successfully', type: UserLanguagePreferenceResponseDto })
  async setUserLanguage(@Body() setUserLanguageDto: SetUserLanguageDto): Promise<UserLanguagePreferenceResponseDto> {
    const preference = await this.translationService.setUserLanguage(
      setUserLanguageDto.userId,
      setUserLanguageDto.language,
      setUserLanguageDto.region,
      setUserLanguageDto.preferences,
    );

    return {
      id: (preference as any)._id.toString(),
      userId: preference.userId.toString(),
      primaryLanguage: preference.primaryLanguage,
      secondaryLanguages: preference.secondaryLanguages,
      region: preference.region,
      timezone: preference.timezone,
      preferences: preference.preferences,
      autoDetectLanguage: preference.autoDetectLanguage,
      fallbackToDefault: preference.fallbackToDefault,
      lastUsedAt: preference.lastUsedAt,
      usageCount: preference.usageCount,
      createdAt: (preference as any).createdAt,
      updatedAt: (preference as any).updatedAt,
    };
  }

  @Get('user-language/:userId')
  @ApiOperation({ summary: 'Get user language preference' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User language preference', type: UserLanguagePreferenceResponseDto })
  async getUserLanguage(@Param('userId') userId: string): Promise<{ language: string }> {
    const language = await this.translationService.getUserLanguage(userId);
    return { language };
  }

  @Post('reload')
  @ApiOperation({ summary: 'Reload translations from database' })
  @ApiResponse({ status: 200, description: 'Translations reloaded successfully' })
  async reloadTranslations(): Promise<{ success: boolean; message: string }> {
    await this.translationService.reloadTranslations();
    return { success: true, message: 'Translations reloaded successfully' };
  }
}
