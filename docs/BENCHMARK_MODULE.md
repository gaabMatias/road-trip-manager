# Benchmark Module

O módulo de Benchmark fornece um sistema abrangente de monitoramento de performance para toda a aplicação, rastreando automaticamente métricas de tempo de resposta, consumo de memória e uso de CPU em todas as rotas e métodos.

## 🚀 Funcionalidades

### Middleware Global
- **PerformanceBenchmarkMiddleware**: Aplicado automaticamente a todas as rotas
- Rastreia tempo de requisição, consumo de memória e uso de CPU
- Registra métricas de HTTP requests, memory usage e CPU usage
- Logs automáticos com diferentes níveis baseados em thresholds

### Interceptors
- **PerformanceInterceptor**: Monitora performance de métodos automaticamente
- **DecoratorPerformanceInterceptor**: Usa decorators para controle granular

### Decorators
- `@Performance()`: Benchmark customizado
- `@TrackHttpRequest()`: Para endpoints HTTP
- `@TrackDatabaseQuery()`: Para operações de banco
- `@TrackExternalApi()`: Para chamadas de APIs externas
- `@TrackCacheOperation()`: Para operações de cache
- `@TrackMemoryUsage()`: Para operações intensivas em memória

## 📊 Métricas Coletadas

### Métricas de HTTP Request
- **Tempo de resposta**: Duração total da requisição
- **Status code**: Código de resposta HTTP
- **Consumo de memória**: Diferença de heap usado durante a requisição
- **Tempo de CPU**: Tempo de CPU utilizado durante a requisição
- **Metadados**: User-Agent, IP, Content-Type, etc.

### Métricas de Métodos
- **Tempo de execução**: Duração do método
- **Consumo de memória**: Memória utilizada pelo método
- **Tamanho dos dados**: Tamanho dos dados de resposta
- **Status de erro**: Captura e rastreia erros

### Métricas de Sistema
- **Memory Usage**: Heap usado, heap total, RSS, external, arrayBuffers
- **CPU Usage**: Tempo de usuário e sistema
- **Process Metrics**: PID, versão Node.js, plataforma
- **Event Loop**: Lag e utilização
- **GC Metrics**: Tempo e contagem de garbage collection

## 🎯 Como Usar

### 1. Middleware Automático

O middleware é aplicado automaticamente a todas as rotas. Não é necessário configuração adicional.

### 2. Decorators em Controllers

```typescript
import { Controller, Get } from '@nestjs/common';
import { TrackHttpRequest, TrackDatabaseQuery } from '../benchmark/decorators/performance.decorator';

@Controller('users')
export class UsersController {
  
  @Get()
  @TrackHttpRequest({
    name: 'get_users',
    description: 'Get all users endpoint',
    thresholds: { warning: 500, error: 2000 }
  })
  async findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @TrackHttpRequest({
    name: 'get_user_by_id',
    thresholds: { warning: 200, error: 1000 }
  })
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}
```

### 3. Decorators em Services

```typescript
import { Injectable } from '@nestjs/common';
import { TrackDatabaseQuery, TrackExternalApi } from '../benchmark/decorators/performance.decorator';

@Injectable()
export class UsersService {
  
  @TrackDatabaseQuery({
    name: 'find_all_users',
    description: 'Database query to find all users',
    thresholds: { warning: 100, error: 500 }
  })
  async findAll() {
    return this.userModel.find();
  }

  @TrackExternalApi({
    name: 'validate_user_external',
    description: 'External API call to validate user',
    thresholds: { warning: 2000, error: 10000 }
  })
  async validateUserExternal(userId: string) {
    return this.httpService.get(`/api/users/${userId}/validate`);
  }
}
```

### 4. Benchmark Manual

```typescript
import { BenchmarkService } from '../benchmark/services/benchmark.service';

@Injectable()
export class MyService {
  constructor(private readonly benchmarkService: BenchmarkService) {}

  async complexOperation() {
    const result = await this.benchmarkService.benchmark(
      async () => {
        // Sua operação complexa aqui
        return await this.performComplexOperation();
      },
      {
        name: 'complex_operation',
        type: MetricType.CUSTOM,
        description: 'Complex business logic operation',
        metadata: { operationType: 'business_logic' }
      }
    );

    return result.result;
  }
}
```

## 📈 Logs e Monitoramento

### Níveis de Log

O sistema utiliza diferentes níveis de log baseados em thresholds:

- **ERROR**: Status code >= 500, duração > 5s, ou erro na operação
- **WARN**: Status code >= 400, duração > 1s, ou memória > 10MB
- **DEBUG**: Duração < 10ms (operações muito rápidas)
- **LOG**: Operações normais

### Formato dos Logs

```
[req_1234567890_abc123] GET /api/users - 200 | Duration: 45.23ms | Memory: 2.15MB | CPU: 12.34ms
[req_1234567890_def456] UsersService.findAll - success | Duration: 156.78ms | Memory: 1.23MB
```

### Métricas no Banco

Todas as métricas são armazenadas no MongoDB com os seguintes campos:

```typescript
{
  name: string;           // Nome da métrica
  type: MetricType;       // Tipo (HTTP_REQUEST, MEMORY_USAGE, etc.)
  value: number;          // Valor da métrica
  unit: string;           // Unidade (ms, bytes, etc.)
  status: MetricStatus;   // SUCCESS, ERROR, WARNING, TIMEOUT
  userId?: string;        // ID do usuário (se disponível)
  sessionId?: string;     // ID da sessão
  requestId?: string;     // ID da requisição
  metadata?: object;      // Metadados adicionais
  createdAt: Date;        // Timestamp
}
```

## 🔧 Configuração

### Variáveis de Ambiente

```env
# Benchmark Configuration
BENCHMARK_ENABLED=true
BENCHMARK_SNAPSHOT_INTERVAL=60000  # 1 minute
BENCHMARK_METRICS_RETENTION_DAYS=30
BENCHMARK_PROMETHEUS_ENABLED=true
BENCHMARK_PROMETHEUS_PORT=9090
```

### Thresholds Personalizados

```typescript
@TrackHttpRequest({
  name: 'slow_endpoint',
  thresholds: {
    warning: 2000,  // 2 segundos
    error: 10000    // 10 segundos
  }
})
```

## 📊 Endpoints de Monitoramento

### Prometheus Metrics
- **URL**: `http://localhost:9090/metrics`
- **Métricas**: Todas as métricas coletadas em formato Prometheus

### API Endpoints
- **GET** `/benchmark/metrics`: Lista métricas recentes
- **GET** `/benchmark/snapshots`: Snapshots de performance
- **GET** `/benchmark/stats`: Estatísticas de performance

## 🎯 Casos de Uso

### 1. Monitoramento de Performance
- Identificar endpoints lentos
- Detectar vazamentos de memória
- Monitorar uso de CPU

### 2. Alertas e Thresholds
- Configurar alertas baseados em thresholds
- Monitorar degradação de performance
- Detectar anomalias

### 3. Otimização
- Identificar gargalos de performance
- Comparar performance antes/depois de otimizações
- Ajustar thresholds baseado em dados reais

### 4. Debugging
- Rastrear performance de operações específicas
- Correlacionar erros com métricas de performance
- Analisar impacto de mudanças no código

## 🚨 Considerações de Performance

- O middleware adiciona overhead mínimo (~1-2ms por requisição)
- Métricas são gravadas de forma assíncrona
- Logs são otimizados para não impactar performance
- Snapshots são coletados em intervalos configuráveis

## 🔍 Troubleshooting

### Logs não aparecem
- Verificar se `BENCHMARK_ENABLED=true`
- Confirmar configuração de logs do Winston

### Métricas não são salvas
- Verificar conexão com MongoDB
- Confirmar se o BenchmarkService está injetado corretamente

### Performance degradada
- Verificar se há muitos decorators aplicados
- Considerar desabilitar logs em produção
- Ajustar intervalos de snapshot