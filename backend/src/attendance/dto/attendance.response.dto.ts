import { ApiProperty } from '@nestjs/swagger';
import { Attendance, AttendanceStatus } from '@prisma/client';

export class LocationResponseDto {
  @ApiProperty({ description: '纬度' })
  lat: number;

  @ApiProperty({ description: '经度' })
  lng: number;

  @ApiProperty({ description: '地址名称', required: false })
  address?: string;
}

export class AttendanceResponseDto implements Attendance {
  @ApiProperty({ description: 'ID' })
  id: string;

  @ApiProperty({ description: '美容师ID' })
  beauticianId: string;

  @ApiProperty({ description: '考勤日期' })
  date: Date;

  @ApiProperty({ description: '上班打卡时间', required: false })
  checkIn: Date | null;

  @ApiProperty({ description: '上班打卡位置', required: false })
  checkInLocation: any;

  @ApiProperty({ description: '下班打卡时间', required: false })
  checkOut: Date | null;

  @ApiProperty({ description: '下班打卡位置', required: false })
  checkOutLocation: any;

  @ApiProperty({ description: '考勤状态', enum: AttendanceStatus })
  status: AttendanceStatus;

  @ApiProperty({ description: '工时(小时)', required: false })
  workHours: any;

  @ApiProperty({ description: '异常申请记录' })
  exceptionRequests: any[];

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;
}

export class AttendanceSummaryResponseDto {
  @ApiProperty({ description: '总天数' })
  totalDays: number;

  @ApiProperty({ description: '正常天数' })
  normalDays: number;

  @ApiProperty({ description: '迟到天数' })
  lateDays: number;

  @ApiProperty({ description: '早退天数' })
  earlyLeaveDays: number;

  @ApiProperty({ description: '缺勤天数' })
  absentDays: number;

  @ApiProperty({ description: '请假天数' })
  leaveDays: number;

  @ApiProperty({ description: '加班天数' })
  overtimeDays: number;

  @ApiProperty({ description: '总工时' })
  totalWorkHours: number;

  @ApiProperty({ description: '平均工时' })
  avgWorkHours: number;
}

export class AttendanceListResponseDto {
  @ApiProperty({ description: '数据列表', type: [AttendanceResponseDto] })
  list: AttendanceResponseDto[];

  @ApiProperty({ description: '总数' })
  total: number;

  @ApiProperty({ description: '页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  pageSize: number;
}

export class ExceptionRequestDto {
  @ApiProperty({ description: '申请类型(LEAVE/MAKEUP/OVERTIME)' })
  type: string;

  @ApiProperty({ description: '申请原因' })
  reason: string;

  @ApiProperty({ description: '开始时间' })
  startTime: string;

  @ApiProperty({ description: '结束时间' })
  endTime: string;
}

export class ExceptionRequestResponseDto {
  @ApiProperty({ description: '申请ID' })
  id: string;

  @ApiProperty({ description: '考勤ID' })
  attendanceId: string;

  @ApiProperty({ description: '申请类型' })
  type: string;

  @ApiProperty({ description: '申请原因' })
  reason: string;

  @ApiProperty({ description: '开始时间' })
  startTime: string;

  @ApiProperty({ description: '结束时间' })
  endTime: string;

  @ApiProperty({ description: '申请状态' })
  status: string;

  @ApiProperty({ description: '审批人ID', required: false })
  approverId?: string;

  @ApiProperty({ description: '审批备注', required: false })
  remark?: string;

  @ApiProperty({ description: '申请时间' })
  createdAt: Date;
}
