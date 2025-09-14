import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { TranslationService } from './services/translation.service';
import { LanguageService } from './services/language.service';
import { TranslationController } from './controllers/translation.controller';
import { TranslationMiddleware } from './middleware/translation.middleware';
import { TranslationInterceptor } from './interceptors/translation.interceptor';
import { TranslationGuard } from './guards/translation.guard';

// Schemas
import { Translation, TranslationSchema } from './schemas/translation.schema';
import { Language, LanguageSchema } from './schemas/language.schema';
import { UserLanguagePreference, UserLanguagePreferenceSchema } from './schemas/user-language-preference.schema';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Translation.name, schema: TranslationSchema },
      { name: Language.name, schema: LanguageSchema },
      { name: UserLanguagePreference.name, schema: UserLanguagePreferenceSchema },
    ]),
  ],
  providers: [
    TranslationService,
    LanguageService,
    TranslationMiddleware,
    TranslationInterceptor,
    TranslationGuard,
  ],
  controllers: [TranslationController],
  exports: [
    TranslationService,
    LanguageService,
    TranslationMiddleware,
    TranslationInterceptor,
    TranslationGuard,
  ],
})
export class TranslationModule {}
