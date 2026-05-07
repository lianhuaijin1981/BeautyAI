import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { QueryAppointmentDto } from './dto/query-appointment.dto';
import { CancelAppointmentDto } from './dto/cancel-appointment.dto';
import { VerifyAppointmentDto } from './dto/verify-appointment.dto';
import {
  AppointmentDetailResponseDto,
  AppointmentResponseDto,
  AvailableSlotDto,
} from './dto/appointment-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('预约管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  @ApiOperation({
    summary: '预约列表（支持按 status, clientId, beauticianId, date range 筛选，分页）',
  })
  @ApiResponse({ status: 200, description: '成功', type: AppointmentResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findAll(@Query() query: QueryAppointmentDto) {
    return this.appointmentsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '预约详情' })
  @ApiResponse({ status: 200, description: '成功', type: AppointmentDetailResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT', 'BEAUTICIAN')
  async findOne(@Param('id') id: string) {
    return this.appointmentsService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: '创建预约（检查时间冲突 → 生成 verifyCode → 创建记录）',
  })
  @ApiResponse({ status: 201, description: '创建成功', type: AppointmentResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async create(@Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(dto);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: '美容师确认预约' })
  @ApiResponse({ status: 200, description: '确认成功', type: AppointmentResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'BEAUTICIAN')
  async confirm(@Param('id') id: string) {
    return this.appointmentsService.confirm(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: '取消预约（需验证提前时间，记录原因）' })
  @ApiResponse({ status: 200, description: '取消成功', type: AppointmentResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT', 'BEAUTICIAN')
  async cancel(
    @Param('id') id: string,
    @Body() dto: CancelAppointmentDto,
  ) {
    return this.appointmentsService.cancel(id, dto.reason);
  }

  @Patch(':id/verify')
  @ApiOperation({ summary: '到店核销（输入 verifyCode 验证）' })
  @ApiResponse({ status: 200, description: '核销成功', type: AppointmentResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'BEAUTICIAN')
  async verify(
    @Param('id') id: string,
    @Body() dto: VerifyAppointmentDto,
  ) {
    return this.appointmentsService.verify(id, dto.verifyCode);
  }

  @Get('beautician/:beauticianId/available-slots')
  @ApiOperation({ summary: '查询可预约时段' })
  @ApiResponse({ status: 200, description: '成功', type: AvailableSlotDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async getAvailableSlots(
    @Param('beauticianId') beauticianId: string,
    @Query('date') date: string,
  ) {
    return this.appointmentsService.getAvailableSlots(beauticianId, date);
  }

  @Patch(':id')
  @ApiOperation({ summary: '修改预约（提前24小时限制）' })
  @ApiResponse({ status: 200, description: '更新成功', type: AppointmentResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
  ) {
    return this.appointmentsService.update(id, dto);
  }
}
