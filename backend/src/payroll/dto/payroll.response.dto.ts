import { ApiProperty } from '@nestjs/swagger';
import { Payroll, PayrollStatus } from '@prisma/client';

export class PayrollResponseDto implements Payroll {
  @ApiProperty({ description: 'ID' })
  id: string;

  @ApiProperty({ description: '美容师ID' })
  beauticianId: string;

  @ApiProperty({ description: '工资周期' })
  period: string;

  @ApiProperty({ description: '基本工资' })
  baseSalary: any;

  @ApiProperty({ description: '绩效工资', default: 0 })
  performancePay: any;

  @ApiProperty({ description: '提成', default: 0 })
  commission: any;

  @ApiProperty({ description: '奖金', default: 0 })
  bonus: any;

  @ApiProperty({ description: '扣款', default: 0 })
  deductions: any;

  @ApiProperty({ description: '实发工资' })
  totalSalary: any;

  @ApiProperty({ description: '状态', enum: PayrollStatus })
  status: PayrollStatus;

  @ApiProperty({ description: '发放时间', required: false })
  paidAt: Date | null;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;
}

export class PayrollListResponseDto {
  @ApiProperty({ description: '数据列表', type: [PayrollResponseDto] })
  list: PayrollResponseDto[];

  @ApiProperty({ description: '总数' })
  total: number;

  @ApiProperty({ description: '页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  pageSize: number;
}

export class PayrollHistoryResponseDto {
  @ApiProperty({ description: '工资历史列表', type: [PayrollResponseDto] })
  history: PayrollResponseDto[];

  @ApiProperty({ description: '美容师ID' })
  beauticianId: string;

  @ApiProperty({ description: '平均工资' })
  avgTotalSalary: number;

  @ApiProperty({ description: '最高工资' })
  maxTotalSalary: number;

  @ApiProperty({ description: '最低工资' })
  minTotalSalary: number;
}

export class PayrollCalculateResultDto {
  @ApiProperty({ description: '计算数量' })
  count: number;

  @ApiProperty({ description: '工资记录列表', type: [PayrollResponseDto] })
  records: PayrollResponseDto[];
}
