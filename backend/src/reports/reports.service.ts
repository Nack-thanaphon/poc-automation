import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getReports() {
    const totalJobs = await this.prisma.pocJob.count();
    
    // Daily Jobs (jobs created today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dailyJobs = await this.prisma.pocJob.count({
      where: {
        createdAt: {
          gte: today,
        },
      },
    });

    // Count by status (profile)
    const statusCounts = await this.prisma.pocJob.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    });

    return {
      total: totalJobs,
      daily: dailyJobs,
      profile: statusCounts.map(s => ({
        status: s.status,
        count: s._count.id,
      })),
    };
  }
}
