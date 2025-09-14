import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { LanguageService } from '../../../src/modules/translation/services/language.service';
import { Language, LanguageDocument } from '../../../src/modules/translation/schemas/language.schema';
import { Model } from 'mongoose';
import { LanguageStatus } from '../../../src/modules/translation/schemas/language.schema';

describe('LanguageService', () => {
  let service: LanguageService;
  let languageModel: Model<LanguageDocument>;

  const mockLanguageModel = {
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
        LanguageService,
        {
          provide: getModelToken(Language.name),
          useValue: mockLanguageModel,
        },
      ],
    }).compile();

    service = module.get<LanguageService>(LanguageService);
    languageModel = module.get<Model<LanguageDocument>>(getModelToken(Language.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createLanguage', () => {
    it('should create a new language', async () => {
      const languageData = {
        code: 'pt',
        name: 'Portuguese',
        nativeName: 'Português',
        region: 'BR',
        status: LanguageStatus.ACTIVE,
        isDefault: false,
        isRTL: false,
        currency: 'BRL',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: 'HH:mm',
        numberFormat: '#,##0.00',
      };

      const savedLanguage = { ...languageData, _id: 'language-id', createdAt: new Date() };
      mockLanguageModel.create.mockResolvedValue(savedLanguage);

      const result = await service.createLanguage(languageData);

      expect(mockLanguageModel.create).toHaveBeenCalledWith(languageData);
      expect(result).toEqual(savedLanguage);
    });

    it('should handle errors when creating language', async () => {
      const languageData = {
        code: 'pt',
        name: 'Portuguese',
        nativeName: 'Português',
        region: 'BR',
        status: LanguageStatus.ACTIVE,
        isDefault: false,
        isRTL: false,
      };

      const error = new Error('Database error');
      mockLanguageModel.create.mockRejectedValue(error);

      await expect(service.createLanguage(languageData)).rejects.toThrow('Database error');
    });
  });

  describe('getActiveLanguages', () => {
    it('should return only active languages', async () => {
      const mockLanguages = [
        { _id: '1', code: 'en', name: 'English', status: LanguageStatus.ACTIVE },
        { _id: '2', code: 'pt', name: 'Portuguese', status: LanguageStatus.ACTIVE },
      ];

      mockLanguageModel.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockLanguages),
        }),
      });

      const result = await service.getActiveLanguages();

      expect(mockLanguageModel.find).toHaveBeenCalledWith({ status: LanguageStatus.ACTIVE });
      expect(result).toEqual(mockLanguages);
    });
  });

  describe('getLanguageByCode', () => {
    it('should return language by code', async () => {
      const code = 'en';
      const mockLanguage = { _id: '1', code: 'en', name: 'English', nativeName: 'English' };

      mockLanguageModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockLanguage),
      });

      const result = await service.getLanguageByCode(code);

      expect(mockLanguageModel.findOne).toHaveBeenCalledWith({ code });
      expect(result).toEqual(mockLanguage);
    });

    it('should return null when language not found', async () => {
      const code = 'non-existent';

      mockLanguageModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.getLanguageByCode(code);

      expect(result).toBeNull();
    });
  });

  describe('updateLanguage', () => {
    it('should update an existing language', async () => {
      const code = 'en';
      const updateData = { name: 'Updated English', nativeName: 'Updated English' };
      const updatedLanguage = { _id: '1', code: 'en', ...updateData };

      mockLanguageModel.findOneAndUpdate.mockResolvedValue(updatedLanguage);

      const result = await service.updateLanguage(code, updateData);

      expect(mockLanguageModel.findOneAndUpdate).toHaveBeenCalledWith(
        { code },
        updateData,
        { new: true }
      );
      expect(result).toEqual(updatedLanguage);
    });

    it('should return null when language not found', async () => {
      const code = 'non-existent';
      const updateData = { name: 'Updated English' };

      mockLanguageModel.findOneAndUpdate.mockResolvedValue(null);

      const result = await service.updateLanguage(code, updateData);

      expect(result).toBeNull();
    });
  });

  describe('deleteLanguage', () => {
    it('should delete a language', async () => {
      const code = 'en';
      const deletedLanguage = { _id: '1', code: 'en', name: 'English' };

      mockLanguageModel.findOneAndDelete.mockResolvedValue(deletedLanguage);

      const result = await service.deleteLanguage(code);

      expect(mockLanguageModel.findOneAndDelete).toHaveBeenCalledWith({ code });
      expect(result).toBe(true);
    });

    it('should return false when language not found', async () => {
      const code = 'non-existent';

      mockLanguageModel.findOneAndDelete.mockResolvedValue(null);

      const result = await service.deleteLanguage(code);

      expect(result).toBe(false);
    });
  });

  describe('getDefaultLanguage', () => {
    it('should return the default language', async () => {
      const mockLanguage = { _id: '1', code: 'en', name: 'English', isDefault: true };

      mockLanguageModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockLanguage),
      });

      const result = await service.getDefaultLanguage();

      expect(mockLanguageModel.findOne).toHaveBeenCalledWith({ isDefault: true });
      expect(result).toEqual(mockLanguage);
    });

    it('should return null when no default language found', async () => {
      mockLanguageModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.getDefaultLanguage();

      expect(result).toBeNull();
    });
  });

  describe('getLanguagesByRegion', () => {
    it('should return languages by region', async () => {
      const region = 'BR';
      const mockLanguages = [
        { _id: '1', code: 'pt', name: 'Portuguese', region: 'BR' },
        { _id: '2', code: 'pt-BR', name: 'Portuguese (Brazil)', region: 'BR' },
      ];

      mockLanguageModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockLanguages),
      });

      const result = await service.getLanguagesByRegion(region);

      expect(mockLanguageModel.find).toHaveBeenCalledWith({ region });
      expect(result).toEqual(mockLanguages);
    });
  });

  describe('getRTLLanguages', () => {
    it('should return RTL languages', async () => {
      const mockLanguages = [
        { _id: '1', code: 'ar', name: 'Arabic', isRTL: true },
        { _id: '2', code: 'he', name: 'Hebrew', isRTL: true },
      ];

      mockLanguageModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockLanguages),
      });

      const result = await service.getRTLLanguages();

      expect(mockLanguageModel.find).toHaveBeenCalledWith({ isRTL: true });
      expect(result).toEqual(mockLanguages);
    });
  });

  describe('getLanguageStatistics', () => {
    it('should return language statistics', async () => {
      const mockStats = {
        totalLanguages: 10,
        activeLanguages: 8,
        inactiveLanguages: 2,
        rtlLanguages: 3,
        languagesByRegion: {
          'US': 2,
          'BR': 1,
          'FR': 1,
        },
        mostUsedLanguage: 'en',
        leastUsedLanguage: 'fr',
      };

      mockLanguageModel.aggregate.mockResolvedValue([mockStats]);

      const result = await service.getLanguageStatistics();

      expect(result).toEqual(mockStats);
    });
  });
});


