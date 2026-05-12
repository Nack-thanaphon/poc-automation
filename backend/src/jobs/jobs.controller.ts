import { Controller, Post, Body, Param, ParseIntPipe } from '@nestjs/common';
import { JobsService } from './jobs.service';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  async createJob(@Body() body: { jobTypeId?: number; note?: string; createdBy?: number }) {
    return this.jobsService.createJob(body);
  }

  @Post(':id/enqueue')
  async enqueueJob(@Param('id', ParseIntPipe) id: number) {
    return this.jobsService.enqueueJob(id);
  }
}
