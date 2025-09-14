# Translation Module

A comprehensive internationalization (i18n) system for the Road Trip Manager application, providing multi-language support with automatic translation, language detection, and user preference management.

## Features

- **Multi-language Support**: Support for 10+ languages including English, Portuguese, Spanish, French, German, Italian, Arabic, Chinese, Japanese, and Korean
- **Automatic Language Detection**: Detects user language from headers, query parameters, or user preferences
- **Dynamic Translation**: Real-time translation of messages, errors, and content
- **User Language Preferences**: Per-user language settings with region-specific formatting
- **Translation Management**: CRUD operations for translations and languages
- **Pluralization Support**: Handle plural forms for different languages
- **Context-aware Translation**: Support for formal/informal contexts
- **HTML Content Support**: Safe translation of HTML content
- **Caching**: Built-in caching for improved performance
- **Statistics**: Translation usage and completion statistics

## Architecture

### Core Services

- **TranslationService**: Main service for translation operations
- **LanguageService**: Manages supported languages and formatting
- **TranslationMiddleware**: Automatically detects and sets user language
- **TranslationInterceptor**: Translates response messages automatically

### Data Models

- **Translation**: Stores individual translations with metadata
- **Language**: Manages supported languages and their properties
- **UserLanguagePreference**: Stores user-specific language preferences

### Middleware & Interceptors

- **TranslationMiddleware**: Language detection and request enhancement
- **TranslationInterceptor**: Automatic response translation
- **TranslationGuard**: Access control for translation endpoints

## Usage

### Basic Translation

```typescript
import { TranslationService } from './modules/translation/services/translation.service';

@Injectable()
export class MyService {
  constructor(private readonly translationService: TranslationService) {}

  async getMessage(language: string) {
    const translation = await this.translationService.translate(
      'welcome.message',
      language,
      {
        namespace: 'common',
        variables: { name: 'John' },
      },
    );
    
    return translation.text; // "Welcome, John!" or "Bem-vindo, John!"
  }
}
```

### Using Decorators

```typescript
import { Translate, CurrentLanguage } from './modules/translation/decorators/translate.decorator';

@Controller('users')
export class UsersController {
  @Get(':id')
  async getUser(
    @Param('id') id: string,
    @CurrentLanguage() language: string,
    @Translate() translate: any,
  ) {
    const user = await this.userService.findById(id);
    
    const message = await translate.translate('user.found', {
      variables: { name: user.name },
    });

    return {
      success: true,
      message: message.text,
      user,
    };
  }
}
```

### Automatic Response Translation

```typescript
// The TranslationInterceptor automatically translates response messages
@Get('profile')
async getProfile() {
  return {
    success: true,
    message: 'profile.loaded.successfully', // Will be translated automatically
    data: { /* profile data */ },
  };
}
```

## API Endpoints

### Languages
- `GET /translation/languages` - Get all active languages
- `GET /translation/languages/:code` - Get language by code
- `POST /translation/languages` - Create new language
- `PUT /translation/languages/:code` - Update language
- `DELETE /translation/languages/:code` - Delete language

### Translations
- `GET /translation/translate` - Translate a single key
- `POST /translation/translate` - Translate multiple keys
- `GET /translation/translations` - Get translations by language
- `POST /translation/translations` - Create/update translation
- `PUT /translation/translations/:id` - Update translation
- `GET /translation/search` - Search translations

### User Preferences
- `POST /translation/user-language` - Set user language preference
- `GET /translation/user-language/:userId` - Get user language preference

### Management
- `GET /translation/stats` - Get translation statistics
- `POST /translation/reload` - Reload translations from database

## Configuration

Environment variables:

```env
# Translation configuration
TRANSLATION_ENABLED=true
TRANSLATION_DEFAULT_LANGUAGE=en
TRANSLATION_FALLBACK_LANGUAGE=en
TRANSLATION_AUTO_DETECT=true
TRANSLATION_CACHE_ENABLED=true
TRANSLATION_CACHE_TTL=3600
```

## Language Detection Priority

1. **Query Parameter**: `?lang=pt`
2. **Header**: `X-Language: pt`
3. **Accept-Language**: `Accept-Language: pt-BR,pt;q=0.9,en;q=0.8`
4. **User Preference**: Saved user language setting
5. **Default**: English (`en`)

## Translation Keys

### Namespace Structure
- `common` - Common messages and labels
- `messages` - Success and info messages
- `errors` - Error messages
- `validation` - Validation error messages
- `ui` - User interface text
- `business` - Business-specific messages

### Key Naming Convention
```
{category}.{action}.{context}
```

Examples:
- `user.created.successfully`
- `validation.email.required`
- `error.database.connection.failed`
- `ui.button.save`
- `business.trip.planning.started`

## Pluralization

```typescript
// Translation with plural forms
const translation = await this.translationService.translate(
  'items.count',
  'en',
  {
    count: 5,
    variables: { count: 5 },
  },
);

// English: "5 items"
// Portuguese: "5 itens"
// Arabic: "5 عناصر"
```

## Context-aware Translation

```typescript
// Formal context
const formal = await this.translationService.translate(
  'greeting',
  'pt',
  { context: 'formal' },
);

// Informal context
const informal = await this.translationService.translate(
  'greeting',
  'pt',
  { context: 'informal' },
);
```

## HTML Content Translation

```typescript
// Safe HTML translation
const htmlMessage = await this.translationService.translate(
  'message.with.html',
  'en',
  {
    variables: {
      link: '<a href="/help">Help Center</a>',
      strong: '<strong>Important</strong>',
    },
  },
);
```

## User Language Preferences

```typescript
// Set user language preference
await this.translationService.setUserLanguage(
  userId,
  'pt-BR',
  'BR',
  {
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    currency: 'BRL',
    temperatureUnit: 'celsius',
    distanceUnit: 'metric',
  },
);
```

## Supported Languages

| Code | Name | Native Name | Region | RTL | Currency |
|------|------|-------------|--------|-----|----------|
| en | English | English | US | No | USD |
| pt | Portuguese | Português | BR | No | BRL |
| es | Spanish | Español | ES | No | EUR |
| fr | French | Français | FR | No | EUR |
| de | German | Deutsch | DE | No | EUR |
| it | Italian | Italiano | IT | No | EUR |
| ar | Arabic | العربية | SA | Yes | SAR |
| zh | Chinese | 中文 | CN | No | CNY |
| ja | Japanese | 日本語 | JP | No | JPY |
| ko | Korean | 한국어 | KR | No | KRW |

## Formatting Support

Each language includes:
- **Date Format**: `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY/MM/DD`
- **Time Format**: `12h`, `24h`
- **Number Format**: `en-US`, `pt-BR`, `es-ES`
- **Currency**: `USD`, `BRL`, `EUR`, etc.
- **RTL Support**: Right-to-left text direction

## Caching

- **Translation Cache**: Cached translations for improved performance
- **Language Cache**: Cached language information
- **User Preferences Cache**: Cached user language preferences
- **TTL**: Configurable cache expiration (default: 1 hour)

## Statistics

Track translation usage:
- Total translations count
- Language completion percentage
- Most used translations
- Translation frequency
- Missing translations

## Best Practices

1. **Use Descriptive Keys**: Choose clear, hierarchical key names
2. **Namespace Organization**: Group related translations in namespaces
3. **Variable Interpolation**: Use variables for dynamic content
4. **Context Awareness**: Use contexts for formal/informal variations
5. **Pluralization**: Handle plural forms correctly
6. **HTML Safety**: Be careful with HTML content in translations
7. **Fallback Strategy**: Always provide fallback translations
8. **Performance**: Use caching for frequently accessed translations

## Troubleshooting

### Common Issues

1. **Missing Translations**: Check if translation exists in database
2. **Language Not Detected**: Verify language code format
3. **Variables Not Interpolated**: Check variable names and syntax
4. **Plural Forms Not Working**: Verify plural rules for language
5. **HTML Not Rendered**: Check `isHtml` flag in translation

### Debug Mode

Enable debug logging:

```env
LOG_LEVEL=debug
```

### Health Check

Check translation system status:

```bash
curl http://localhost:3000/translation/stats
```

## Future Enhancements

- [ ] Machine translation integration
- [ ] Translation workflow management
- [ ] Collaborative translation tools
- [ ] Translation quality metrics
- [ ] A/B testing for translations
- [ ] Real-time translation updates
- [ ] Translation versioning
- [ ] Advanced pluralization rules
- [ ] Gender-aware translations
- [ ] Translation memory
