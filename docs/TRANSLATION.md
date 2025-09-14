# Translation Module

Comprehensive internationalization (i18n) system providing multi-language support with automatic translation and user preference management.

## Features

- **Multi-language Support**: 10+ languages (EN, PT, ES, FR, DE, IT, AR, ZH, JA, KO)
- **Auto-detection**: From headers, query params, or user preferences
- **Dynamic Translation**: Real-time translation of messages and errors
- **User Preferences**: Per-user language settings with region formatting
- **Translation Management**: CRUD operations for translations
- **Caching**: Built-in caching for performance

## Quick Usage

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
      { variables: { name: 'John' } }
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
// TranslationInterceptor automatically translates response messages
@Get('profile')
async getProfile() {
  return {
    success: true,
    message: 'profile.loaded.successfully', // Translated automatically
    data: { /* profile data */ },
  };
}
```

## API Endpoints

### Languages
- `GET /translation/languages` - Get all active languages
- `GET /translation/languages/:code` - Get language by code
- `POST /translation/languages` - Create new language

### Translations
- `GET /translation/translate?key=welcome&language=pt` - Translate single key
- `POST /translation/translate` - Translate multiple keys
- `GET /translation/translations` - Get translations by language
- `POST /translation/translations` - Create/update translation

### User Preferences
- `POST /translation/user-language` - Set user language preference
- `GET /translation/user-language/:userId` - Get user language preference

## Configuration

```env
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

## Pluralization

```typescript
const translation = await this.translationService.translate(
  'items.count',
  'en',
  { count: 5, variables: { count: 5 } }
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
  { context: 'formal' }
);

// Informal context
const informal = await this.translationService.translate(
  'greeting',
  'pt',
  { context: 'informal' }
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
  }
);
```

## Caching

- **Translation Cache**: Cached translations for improved performance
- **Language Cache**: Cached language information
- **User Preferences Cache**: Cached user language preferences
- **TTL**: Configurable cache expiration (default: 1 hour)

## Best Practices

1. **Use Descriptive Keys**: Choose clear, hierarchical key names
2. **Namespace Organization**: Group related translations in namespaces
3. **Variable Interpolation**: Use variables for dynamic content
4. **Context Awareness**: Use contexts for formal/informal variations
5. **Pluralization**: Handle plural forms correctly
6. **Fallback Strategy**: Always provide fallback translations
7. **Performance**: Use caching for frequently accessed translations

## Troubleshooting

### Common Issues
1. **Missing Translations**: Check if translation exists in database
2. **Language Not Detected**: Verify language code format
3. **Variables Not Interpolated**: Check variable names and syntax
4. **Plural Forms Not Working**: Verify plural rules for language

### Debug Mode
```env
LOG_LEVEL=debug
```

### Health Check
```bash
curl http://localhost:3000/translation/stats
```

## Examples

### API Request with Language
```bash
# Using query parameter
curl "http://localhost:3000/api/users/profile?lang=pt"

# Using header
curl -H "X-Language: pt" "http://localhost:3000/api/users/profile"

# Using Accept-Language
curl -H "Accept-Language: pt-BR,pt;q=0.9,en;q=0.8" "http://localhost:3000/api/users/profile"
```

### Translation API
```bash
# Translate single key
curl "http://localhost:3000/api/translation/translate?key=welcome.message&language=pt"

# Translate with variables
curl -X POST "http://localhost:3000/api/translation/translate" \
  -H "Content-Type: application/json" \
  -d '{"keys":["welcome.message"],"language":"pt","variables":{"name":"João"}}'
```
