import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('System Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'System health telemetry check' })
  @ApiResponse({ status: 200, description: 'Service is fully operational' })
  check() {
    return { status: 'ok', timestamp: new Date() };
  }
}
