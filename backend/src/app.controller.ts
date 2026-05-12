import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      service: 'poc-automation-api',
      timestamp: new Date().toISOString(),
    };
  }
}
