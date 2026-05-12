import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(
    @InjectQueue('poc-jobs') private readonly pocJobsQueue: Queue,
    private prisma: PrismaService,
  ) {}

  // Create Job to database
  async createJob(data: { jobTypeId?: number; note?: string; createdBy?: number }) {
    const job = await this.prisma.pocJob.create({
      data: {
        jobTypeId: data.jobTypeId,
        note: data.note,
        status: 'CREATED',
        createdBy: data.createdBy,
      },
    });

    // Also create an initial log
    await this.prisma.pocLog.create({
      data: {
        jobId: job.id,
        userId: data.createdBy,
        logsType: 'INFO',
        action: 'Job Created',
        createdBy: data.createdBy,
      },
    });

    this.logger.log(`Created job in DB: ${job.id}`);
    return job;
  }

  // API Job Picker (Create Queue in Bull)
  async enqueueJob(jobId: number) {
    // Find job to ensure it exists
    const job = await this.prisma.pocJob.findUnique({ where: { id: jobId } });
    if (!job) {
      throw new Error(`Job ${jobId} not found`);
    }

    // Update status
    await this.prisma.pocJob.update({
      where: { id: jobId },
      data: { status: 'QUEUED' },
    });

    // Enqueue
    const bullJob = await this.pocJobsQueue.add('process-fda', {
      jobId: job.id,
      jobTypeId: job.jobTypeId,
    });

    await this.prisma.pocLog.create({
      data: {
        jobId: job.id,
        userId: job.createdBy,
        logsType: 'INFO',
        action: `Job Enqueued in BullMQ (Bull ID: ${bullJob.id})`,
        createdBy: job.createdBy,
      },
    });

    this.logger.log(`Enqueued job ${job.id} to BullMQ`);
    return { success: true, jobId: job.id, bullJobId: bullJob.id };
  }
}
