import {
  Controller,
  Get,
  Query,
  Res,
  UseGuards,
  ParseEnumPipe,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ExportService } from './export.service';
import {
  ExportCustomerQueryDto,
  ExportOrderQueryDto,
  ExportPayrollQueryDto,
  ExportAnalyticsQueryDto,
} from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('数据导出')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('export')
export class ExportController {
  private readonly logger = new Logger(ExportController.name);

  constructor(private readonly exportService: ExportService) {}

  private sendFile(
    res: Response,
    buffer: Buffer,
    filename: string,
    format: 'csv' | 'excel',
  ) {
    const contentType =
      format === 'csv'
        ? 'text/csv; charset=utf-8'
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length.toString());
    res.send(buffer);
  }

  @Get('customers')
  @Roles(Role.BOSS, Role.ADMIN)
  @ApiOperation({ summary: '导出客户数据', description: '支持 CSV 和 Excel 格式导出客户列表' })
  @ApiQuery({ name: 'format', enum: ['csv', 'excel'], required: false, description: '导出格式' })
  @ApiQuery({ name: 'keyword', required: false, description: '搜索关键词' })
  @ApiQuery({ name: 'skinType', required: false, description: '肤质筛选' })
  @ApiQuery({ name: 'memberLevel', required: false, description: '会员等级' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiResponse({ status: 200, description: '文件下载成功' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async exportCustomers(
    @Query() query: ExportCustomerQueryDto,
    @Res() res: Response,
  ) {
    this.logger.log(`Exporting customers: ${JSON.stringify(query)}`);
    const { buffer, filename } = await this.exportService.exportCustomers(query);
    this.sendFile(res, buffer, filename, query.format || 'excel');
  }

  @Get('orders')
  @Roles(Role.BOSS, Role.ADMIN)
  @ApiOperation({ summary: '导出订单数据', description: '支持 CSV 和 Excel 格式导出订单列表' })
  @ApiQuery({ name: 'format', enum: ['csv', 'excel'], required: false })
  @ApiQuery({ name: 'status', required: false, description: '订单状态' })
  @ApiQuery({ name: 'clientId', required: false, description: '客户ID' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiResponse({ status: 200, description: '文件下载成功' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async exportOrders(
    @Query() query: ExportOrderQueryDto,
    @Res() res: Response,
  ) {
    this.logger.log(`Exporting orders: ${JSON.stringify(query)}`);
    const { buffer, filename } = await this.exportService.exportOrders(query);
    this.sendFile(res, buffer, filename, query.format || 'excel');
  }

  @Get('payroll')
  @Roles(Role.BOSS, Role.ADMIN)
  @ApiOperation({ summary: '导出工资数据', description: '按月份导出员工工资表' })
  @ApiQuery({ name: 'period', required: true, description: '工资月份 (YYYY-MM)', example: '2024-01' })
  @ApiQuery({ name: 'format', enum: ['csv', 'excel'], required: false })
  @ApiQuery({ name: 'beauticianId', required: false, description: '美容师ID' })
  @ApiResponse({ status: 200, description: '文件下载成功' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async exportPayroll(
    @Query() query: ExportPayrollQueryDto,
    @Res() res: Response,
  ) {
    this.logger.log(`Exporting payroll: ${JSON.stringify(query)}`);
    const { buffer, filename } = await this.exportService.exportPayroll(query);
    this.sendFile(res, buffer, filename, query.format || 'excel');
  }

  @Get('analytics')
  @Roles(Role.BOSS, Role.ADMIN)
  @ApiOperation({ summary: '导出分析报表', description: '导出各类业务分析数据' })
  @ApiQuery({ name: 'type', required: true, enum: ['revenue', 'customers', 'services', 'appointments', 'employees'] })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiQuery({ name: 'format', enum: ['csv', 'excel'], required: false })
  @ApiResponse({ status: 200, description: '文件下载成功' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async exportAnalytics(
    @Query() query: ExportAnalyticsQueryDto,
    @Res() res: Response,
  ) {
    this.logger.log(`Exporting analytics: ${JSON.stringify(query)}`);
    const { buffer, filename } = await this.exportService.exportAnalytics(query);
    this.sendFile(res, buffer, filename, query.format || 'excel');
  }
}
