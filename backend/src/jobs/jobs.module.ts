import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'poc-jobs',
    }),
    BullBoardModule.forFeature({
      name: 'poc-jobs',
      adapter: BullMQAdapter,
    }),
  ],
  providers: [JobsService, PrismaService],
  controllers: [JobsController],
  exports: [JobsService],
})
export class JobsModule {}
