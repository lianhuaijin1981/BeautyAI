import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { QueryAttendanceDto, AttendanceSummaryQueryDto, BatchAttendanceDto } from './dto/query-attendance.dto';
import {
  AttendanceResponseDto,
  AttendanceListResponseDto,
  AttendanceSummaryResponseDto,
  ExceptionRequestDto,
  ExceptionRequestResponseDto,
} from './dto/attendance.response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('考勤管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  @ApiOperation({ summary: '考勤记录列表（按 beauticianId, date range 筛选）' })
  async findAll(@Query() query: QueryAttendanceDto): Promise<AttendanceListResponseDto> {
    return this.attendanceService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '考勤详情' })
  @ApiParam({ name: 'id', description: '考勤记录ID' })
  async findOne(@Param('id') id: string): Promise<AttendanceResponseDto> {
    return this.attendanceService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '创建考勤记录' })
  async create(@Body() dto: CreateAttendanceDto): Promise<AttendanceResponseDto> {
    return this.attendanceService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '更新考勤记录' })
  async update(@Param('id') id: string, @Body() dto: UpdateAttendanceDto): Promise<AttendanceResponseDto> {
    return this.attendanceService.update(id, dto);
  }

  @Post('check-in')
  @ApiOperation({ summary: '上班打卡（记录时间+定位）' })
  async checkIn(
    @Body('beauticianId') beauticianId: string,
    @Body('location') location?: any,
  ): Promise<AttendanceResponseDto> {
    return this.attendanceService.checkIn(beauticianId, location);
  }

  @Post('check-out')
  @ApiOperation({ summary: '下班打卡' })
  async checkOut(
    @Body('beauticianId') beauticianId: string,
    @Body('location') location?: any,
  ): Promise<AttendanceResponseDto> {
    return this.attendanceService.checkOut(beauticianId, location);
  }

  @Get('beautician/:beauticianId/summary')
  @ApiOperation({ summary: '考勤统计' })
  @ApiParam({ name: 'beauticianId', description: '美容师ID' })
  async getSummary(
    @Param('beauticianId') beauticianId: string,
    @Query() query: AttendanceSummaryQueryDto,
  ): Promise<AttendanceSummaryResponseDto> {
    return this.attendanceService.getSummary(beauticianId, query);
  }

  @Post('exception-request')
  @ApiOperation({ summary: '提交异常申请（请假/补卡/加班）' })
  async submitExceptionRequest(
    @Body('attendanceId') attendanceId: string,
    @Body() request: ExceptionRequestDto,
  ): Promise<AttendanceResponseDto> {
    return this.attendanceService.submitExceptionRequest(attendanceId, request);
  }

  @Patch('exception-request/:id/approve')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '审批异常申请' })
  async approveExceptionRequest(
    @Param('id') requestId: string,
    @Body('attendanceId') attendanceId: string,
    @Body('approved') approved: boolean,
    @Body('approverId') approverId?: string,
    @Body('remark') remark?: string,
  ): Promise<AttendanceResponseDto> {
    return this.attendanceService.approveExceptionRequest(attendanceId, requestId, approved, approverId, remark);
  }

  @Post('batch')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '批量生成考勤记录' })
  async batchCreate(@Body() dto: BatchAttendanceDto): Promise<{ count: number }> {
    return this.attendanceService.batchCreate(dto);
  }
}
