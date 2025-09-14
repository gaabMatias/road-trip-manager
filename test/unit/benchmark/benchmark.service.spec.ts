import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { BenchmarkService } from '../../../src/modules/benchmark/services/benchmark.service';
import { BenchmarkMetric, BenchmarkMetricDocument } from '../../../src/modules/benchmark/schemas/benchmark-metric.schema';
import { PerformanceSnapshot, PerformanceSnapshotDocument } from '../../../src/modules/benchmark/schemas/performance-snapshot.schema';
import { Model } from 'mongoose';
import { MetricType, MetricStatus } from '../../../src/modules/benchmark/schemas/benchmark-metric.schema';
import { MetricsService } from '../../../src/modules/benchmark/services/metrics.service';
import { PerformanceService } from '../../../src/modules/benchmark/services/performance.service';

describe('BenchmarkService', () => {
  let service: BenchmarkService;
  let benchmarkModel: Model<BenchmarkMetricDocument>;
  let performanceSnapshotModel: Model<PerformanceSnapshotDocument>;

  const mockBenchmarkModel = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    aggregate: jest.fn(),
    countDocuments: jest.fn(),
  };

  const mockPerformanceSnapshotModel = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    aggregate: jest.fn(),
    countDocuments: jest.fn(),
  };

  const mockMetricsService = {
    recordMetric: jest.fn(),
    getMetrics: jest.fn(),
    incrementCounter: jest.fn(),
    setGauge: jest.fn(),
    observeHistogram: jest.fn(),
    observeSummary: jest.fn(),
  };

  const mockPerformanceService = {
    getMemoryUsage: jest.fn(),
    getCpuUsage: jest.fn(),
    getProcessMetrics: jest.fn(),
    getEventLoopMetrics: jest.fn(),
    getGcMetrics: jest.fn(),
    getSystemMetrics: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BenchmarkService,
        {
          provide: getModelToken(BenchmarkMetric.name),
          useValue: mockBenchmarkModel,
        },
        {
          provide: getModelToken(PerformanceSnapshot.name),
          useValue: mockPerformanceSnapshotModel,
        },
        {
          provide: MetricsService,
          useValue: mockMetricsService,
        },
        {
          provide: PerformanceService,
          useValue: mockPerformanceService,
        },
      ],
    }).compile();

    service = module.get<BenchmarkService>(BenchmarkService);
    benchmarkModel = module.get<Model<BenchmarkMetricDocument>>(getModelToken(BenchmarkMetric.name));
    performanceSnapshotModel = module.get<Model<PerformanceSnapshotDocument>>(getModelToken(PerformanceSnapshot.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('benchmark', () => {
    it('should benchmark a function execution successfully', async () => {
      const mockFunction = jest.fn().mockResolvedValue('result');
      const benchmarkOptions = {
        name: 'test-function',
        type: MetricType.CUSTOM,
        description: 'Test function benchmark',
      };

      const result = await service.benchmark(mockFunction, benchmarkOptions);

      expect(result.benchmark.success).toBe(true);
      expect(result.benchmark.duration).toBeGreaterThan(0);
      expect(result.result).toBe('result');
      expect(mockFunction).toHaveBeenCalled();
    });

    it('should handle function errors', async () => {
      const mockFunction = jest.fn().mockRejectedValue(new Error('Function error'));
      const benchmarkOptions = {
        name: 'test-function',
        type: MetricType.CUSTOM,
        description: 'Test function benchmark',
      };

      const result = await service.benchmark(mockFunction, benchmarkOptions);

      expect(result.benchmark.success).toBe(false);
      expect(result.benchmark.error).toBeInstanceOf(Error);
      expect(result.benchmark.error?.message).toBe('Function error');
      expect(result.benchmark.duration).toBeGreaterThan(0);
    });
  });

  describe('recordMetric', () => {
    it('should record a metric successfully', async () => {
      const metricData = {
        name: 'test-metric',
        type: MetricType.HTTP_REQUEST,
        value: 150,
        unit: 'ms',
        status: MetricStatus.SUCCESS,
        metadata: { endpoint: '/test' },
      };

      const savedMetric = { ...metricData, _id: 'metric-id', createdAt: new Date() };
      mockBenchmarkModel.create.mockResolvedValue(savedMetric);

      const result = await service.recordMetric(metricData);

      expect(mockBenchmarkModel.create).toHaveBeenCalledWith(metricData);
      expect(result).toEqual(savedMetric);
    });

    it('should handle errors when recording metric', async () => {
      const metricData = {
        name: 'test-metric',
        type: MetricType.HTTP_REQUEST,
        value: 150,
        unit: 'ms',
        status: MetricStatus.SUCCESS,
        metadata: { endpoint: '/test' },
      };

      const error = new Error('Database error');
      mockBenchmarkModel.create.mockRejectedValue(error);

      await expect(service.recordMetric(metricData)).rejects.toThrow('Database error');
    });
  });

  describe('takePerformanceSnapshot', () => {
    it('should take a performance snapshot', async () => {
      const mockSnapshot = {
        _id: 'snapshot-id',
        timestamp: new Date(),
        uptime: 3600,
        memoryUsage: { rss: 50 * 1024 * 1024, heapTotal: 20 * 1024 * 1024, heapUsed: 15 * 1024 * 1024, external: 5 * 1024 * 1024, arrayBuffers: 2 * 1024 * 1024 },
        memoryUsagePercentage: 75,
        cpuUsage: { user: 1000000, system: 500000 },
        cpuUsagePercentage: 25,
        processMetrics: { pid: 1234, ppid: 1, uid: 1000, gid: 1000, cwd: '/test', execPath: '/usr/bin/node', version: 'v18.0.0', platform: 'linux' as NodeJS.Platform, arch: 'x64' as NodeJS.Architecture, uptime: 3600, memoryUsage: process.memoryUsage(), cpuUsage: process.cpuUsage() },
        eventLoopMetrics: { lag: 5, utilization: 0.1 },
        gcMetrics: { totalGcTime: 100, totalGcCount: 10, majorGcTime: 50, majorGcCount: 2, minorGcTime: 50, minorGcCount: 8, gcEvents: [] },
        systemMetrics: { loadAverage: [0.5, 0.6, 0.7], freeMemory: 8 * 1024 * 1024 * 1024, totalMemory: 16 * 1024 * 1024 * 1024, cpuCount: 2, uptime: 3600, platform: 'linux' as NodeJS.Platform, arch: 'x64', hostname: 'test-host' },
      };

      // Mock the performance service methods
      mockPerformanceService.getMemoryUsage.mockReturnValue({ rss: 50 * 1024 * 1024, heapTotal: 20 * 1024 * 1024, heapUsed: 15 * 1024 * 1024, external: 5 * 1024 * 1024, arrayBuffers: 2 * 1024 * 1024 });
      mockPerformanceService.getCpuUsage.mockReturnValue({ user: 1000000, system: 500000 });
      mockPerformanceService.getProcessMetrics.mockReturnValue(mockSnapshot.processMetrics);
      mockPerformanceService.getEventLoopMetrics.mockResolvedValue({ lag: 5, utilization: 0.1 });
      mockPerformanceService.getGcMetrics.mockReturnValue(mockSnapshot.gcMetrics);
      mockPerformanceService.getSystemMetrics.mockReturnValue(mockSnapshot.systemMetrics);

      mockPerformanceSnapshotModel.create.mockResolvedValue(mockSnapshot);

      const result = await service.takePerformanceSnapshot();

      expect(result).toEqual(mockSnapshot);
      expect(mockPerformanceService.getMemoryUsage).toHaveBeenCalled();
      expect(mockPerformanceService.getCpuUsage).toHaveBeenCalled();
      expect(mockPerformanceService.getProcessMetrics).toHaveBeenCalled();
      expect(mockPerformanceService.getEventLoopMetrics).toHaveBeenCalled();
      expect(mockPerformanceService.getGcMetrics).toHaveBeenCalled();
      expect(mockPerformanceService.getSystemMetrics).toHaveBeenCalled();
    });

    it('should handle errors when taking snapshot', async () => {
      const error = new Error('Performance service error');
      mockPerformanceService.getMemoryUsage.mockImplementation(() => {
        throw error;
      });

      await expect(service.takePerformanceSnapshot()).rejects.toThrow('Performance service error');
    });
  });
});