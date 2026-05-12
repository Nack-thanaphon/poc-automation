import { Test, TestingModule } from '@nestjs/testing';
import { JobsService } from './jobs.service';
import { getQueueToken } from '@nestjs/bullmq';
import { PrismaService } from '../prisma/prisma.service';

describe('JobsService', () => {
  let service: JobsService;

  const mockQueue = {
    add: jest.fn().mockResolvedValue({ id: '1' }),
  };

  const mockPrisma = {
    pocJob: {
      create: jest.fn().mockResolvedValue({ id: 1, status: 'CREATED' }),
      findUnique: jest.fn().mockResolvedValue({ id: 1, jobTypeId: 2, createdBy: 1 }),
      update: jest.fn().mockResolvedValue({ id: 1, status: 'QUEUED' }),
    },
    pocLog: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        {
          provide: getQueueToken('poc-jobs'),
          useValue: mockQueue,
        },
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<JobsService>(JobsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a job and log', async () => {
    const result = await service.createJob({ jobTypeId: 2, createdBy: 1 });
    expect(result.id).toBe(1);
    expect(mockPrisma.pocJob.create).toHaveBeenCalled();
    expect(mockPrisma.pocLog.create).toHaveBeenCalled();
  });

  it('should enqueue a job', async () => {
    const result = await service.enqueueJob(1);
    expect(result.success).toBe(true);
    expect(result.jobId).toBe(1);
    expect(result.bullJobId).toBe('1');
    expect(mockPrisma.pocJob.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'QUEUED' },
    });
    expect(mockQueue.add).toHaveBeenCalledWith('process-fda', { jobId: 1, jobTypeId: 2 });
  });
});
