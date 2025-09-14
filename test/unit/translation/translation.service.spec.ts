import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { TranslationService } from '../../../src/modules/translation/services/translation.service';
import { Translation, TranslationDocument } from '../../../src/modules/translation/schemas/translation.schema';
import { Model } from 'mongoose';

// Mock i18next
jest.mock('i18next', () => ({
  init: jest.fn(),
  t: jest.fn(),
  changeLanguage: jest.fn(),
  language: 'en',
  languages: ['en', 'pt'],
  hasResourceBundle: jest.fn(),
  getResourceBundle: jest.fn(),
  addResourceBundle: jest.fn(),
  removeResourceBundle: jest.fn(),
  reloadResources: jest.fn(),
}));

describe('TranslationService', () => {
  let service: TranslationService;
  let translationModel: Model<TranslationDocument>;

  const mockTranslationModel = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    aggregate: jest.fn(),
    countDocuments: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TranslationService,
        {
          provide: getModelToken(Translation.name),
          useValue: mockTranslationModel,
        },
      ],
    }).compile();

    service = module.get<TranslationService>(TranslationService);
    translationModel = module.get<Model<TranslationDocument>>(getModelToken(Translation.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('translate', () => {
    it('should translate a key with language', () => {
      const mockTranslation = 'Hello World';
      const i18next = require('i18next');
      i18next.t.mockReturnValue(mockTranslation);

      const result = service.translate('hello.world', 'en');

      expect(i18next.t).toHaveBeenCalledWith('hello.world', { lng: 'en' });
      expect(result).toBe(mockTranslation);
    });

    it('should translate a key with interpolation', () => {
      const mockTranslation = 'Hello John';
      const i18next = require('i18next');
      i18next.t.mockReturnValue(mockTranslation);

      const result = service.translate('hello.user', 'en', { name: 'John' });

      expect(i18next.t).toHaveBeenCalledWith('hello.user', { lng: 'en', name: 'John' });
      expect(result).toBe(mockTranslation);
    });
  });

  describe('translateMultiple', () => {
    it('should translate multiple keys', async () => {
      const keys = ['hello.world', 'goodbye.world'];
      const language = 'en';
      const i18next = require('i18next');
      i18next.t
        .mockReturnValueOnce('Hello World')
        .mockReturnValueOnce('Goodbye World');

      const result = await service.translateMultiple(keys, language);

      expect(result).toEqual({
        'hello.world': 'Hello World',
        'goodbye.world': 'Goodbye World',
      });
    });
  });

  describe('getUserLanguage', () => {
    it('should return user language', async () => {
      const userId = 'user-id';
      const mockPreference = { primaryLanguage: 'pt' };

      mockTranslationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPreference),
      });

      const result = await service.getUserLanguage(userId);

      expect(result).toBe('pt');
    });

    it('should return default language when user preference not found', async () => {
      const userId = 'user-id';

      mockTranslationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.getUserLanguage(userId);

      expect(result).toBe('en'); // Default language
    });
  });

  describe('createOrUpdateTranslation', () => {
    it('should create a new translation', async () => {
      const translationData = {
        key: 'hello.world',
        language: 'en',
        namespace: 'translation',
        value: 'Hello World',
      };

      const savedTranslation = { ...translationData, _id: 'translation-id', createdAt: new Date() };
      mockTranslationModel.create.mockResolvedValue(savedTranslation);

      const result = await service.createOrUpdateTranslation(translationData);

      expect(mockTranslationModel.create).toHaveBeenCalledWith(translationData);
      expect(result).toEqual(savedTranslation);
    });

    it('should handle errors when creating translation', async () => {
      const translationData = {
        key: 'hello.world',
        language: 'en',
        namespace: 'translation',
        value: 'Hello World',
      };

      const error = new Error('Database error');
      mockTranslationModel.create.mockRejectedValue(error);

      await expect(service.createOrUpdateTranslation(translationData)).rejects.toThrow('Database error');
    });
  });

  describe('getTranslation', () => {
    it('should return a translation by key and language', async () => {
      const key = 'hello.world';
      const language = 'en';
      const mockTranslation = { _id: '1', key, language, value: 'Hello World' };

      mockTranslationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockTranslation),
      });

      const result = await service.getTranslation(key, language);

      expect(mockTranslationModel.findOne).toHaveBeenCalledWith({ key, language });
      expect(result).toEqual(mockTranslation);
    });

    it('should return null when translation not found', async () => {
      const key = 'non-existent';
      const language = 'en';

      mockTranslationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.getTranslation(key, language);

      expect(result).toBeNull();
    });
  });

  describe('getTranslationsByLanguage', () => {
    it('should return translations for a specific language', async () => {
      const language = 'en';
      const mockTranslations = [
        { _id: '1', key: 'hello.world', language: 'en', value: 'Hello World' },
        { _id: '2', key: 'goodbye.world', language: 'en', value: 'Goodbye World' },
      ];

      mockTranslationModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockTranslations),
      });

      const result = await service.getTranslationsByLanguage(language);

      expect(mockTranslationModel.find).toHaveBeenCalledWith({ language });
      expect(result).toEqual(mockTranslations);
    });
  });

  describe('searchTranslations', () => {
    it('should search translations by key or value', async () => {
      const query = 'hello';
      const mockTranslations = [
        { _id: '1', key: 'hello.world', value: 'Hello World' },
        { _id: '2', key: 'hello.user', value: 'Hello User' },
      ];

      mockTranslationModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockTranslations),
      });

      const result = await service.searchTranslations(query);

      expect(mockTranslationModel.find).toHaveBeenCalledWith({
        $or: [
          { key: { $regex: query, $options: 'i' } },
          { value: { $regex: query, $options: 'i' } },
        ],
      });
      expect(result).toEqual(mockTranslations);
    });
  });

  describe('getTranslationStats', () => {
    it('should return translation statistics', async () => {
      const mockStats = {
        totalTranslations: 100,
        languagesCount: 5,
        completionRate: 0.85,
        mostTranslatedLanguage: 'en',
        leastTranslatedLanguage: 'fr',
        averageTranslationsPerLanguage: 20,
        recentActivity: {
          lastWeek: 15,
          lastMonth: 45,
        },
      };

      mockTranslationModel.aggregate.mockResolvedValue([mockStats]);

      const result = await service.getTranslationStats();

      expect(result).toEqual(mockStats);
    });
  });
});


