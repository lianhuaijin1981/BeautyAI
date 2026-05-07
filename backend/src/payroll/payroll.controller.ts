import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { PayrollService } from './payroll.service';
import { CreatePayrollDto } from './dto/create-payroll.dto';
import { UpdatePayrollDto } from './dto/update-payroll.dto';
import { QueryPayrollDto, CalculatePayrollDto } from './dto/query-payroll.dto';
import {
  PayrollResponseDto,
  PayrollListResponseDto,
  PayrollHistoryResponseDto,
  PayrollCalculateResultDto,
} from './dto/payroll.response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('工资管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('payroll')
export class PayrollController {
  constructor(private readonly payrollService: PayrollService) {}

  @Get()
  @ApiOperation({ summary: '工资列表（按 beauticianId, period, status 筛选）' })
  async findAll(@Query() query: QueryPayrollDto): Promise<PayrollListResponseDto> {
    return this.payrollService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '工资详情' })
  @ApiParam({ name: 'id', description: '工资记录ID' })
  async findOne(@Param('id') id: string): Promise<PayrollResponseDto> {
    return this.payrollService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '创建工资记录' })
  async create(@Body() dto: CreatePayrollDto): Promise<PayrollResponseDto> {
    return this.payrollService.create(dto);
  }

  @Post('calculate')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '自动算薪（baseSalary + performancePay + commission - deductions）' })
  async calculate(@Body() dto: CalculatePayrollDto): Promise<PayrollCalculateResultDto> {
    return this.payrollService.calculate(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '编辑工资明细' })
  async update(@Param('id') id: string, @Body() dto: UpdatePayrollDto): Promise<PayrollResponseDto> {
    return this.payrollService.update(id, dto);
  }

  @Post(':id/confirm')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '确认工资' })
  @ApiParam({ name: 'id', description: '工资记录ID' })
  async confirm(@Param('id') id: string): Promise<PayrollResponseDto> {
    return this.payrollService.confirm(id);
  }

  @Post(':id/pay')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '发放工资' })
  @ApiParam({ name: 'id', description: '工资记录ID' })
  async pay(@Param('id') id: string): Promise<PayrollResponseDto> {
    return this.payrollService.pay(id);
  }

  @Get('beautician/:beauticianId/history')
  @ApiOperation({ summary: '工资历史' })
  @ApiParam({ name: 'beauticianId', description: '美容师ID' })
  async getHistory(@Param('beauticianId') beauticianId: string): Promise<PayrollHistoryResponseDto> {
    return this.payrollService.getHistory(beauticianId);
  }
}
