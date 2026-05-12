import { Test, TestingModule } from '@nestjs/testing';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

describe('JobsController', () => {
  let controller: JobsController;
  let service: JobsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobsController],
      providers: [
        {
          provide: JobsService,
          useValue: {
            createJob: jest.fn().mockResolvedValue({ id: 1, status: 'CREATED' }),
            enqueueJob: jest.fn().mockResolvedValue({ success: true, jobId: 1, bullJobId: '1' }),
          },
        },
      ],
    }).compile();

    controller = module.get<JobsController>(JobsController);
    service = module.get<JobsService>(JobsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call createJob', async () => {
    const result = await controller.createJob({ jobTypeId: 1 });
    expect(result).toEqual({ id: 1, status: 'CREATED' });
    expect(service.createJob).toHaveBeenCalledWith({ jobTypeId: 1 });
  });

  it('should call enqueueJob', async () => {
    const result = await controller.enqueueJob(1);
    expect(result).toEqual({ success: true, jobId: 1, bullJobId: '1' });
    expect(service.enqueueJob).toHaveBeenCalledWith(1);
  });
});
