import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export enum BriefingPeriod {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export class QueryChurnRiskDto {
  @ApiPropertyOptional({ description: '风险等级(low/medium/high/critical)' })
  @IsOptional()
  @IsString()
  riskLevel?: string;

  @ApiPropertyOptional({ description: '跟进状态' })
  @IsOptional()
  @IsString()
  followUpStatus?: string;

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  pageSize?: number;
}

export class BriefingQueryDto {
  @ApiPropertyOptional({ description: '简报周期', enum: BriefingPeriod, default: BriefingPeriod.DAILY })
  @IsOptional()
  @IsEnum(BriefingPeriod)
  period?: BriefingPeriod;
}

export class AssignChurnRiskDto {
  @ApiProperty({ description: '指派跟进人ID' })
  @IsString()
  @IsNotEmpty()
  assignedTo: string;
}

export class ChatMessageDto {
  @ApiProperty({ description: '会话ID（为空则新建会话）' })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ description: '用户提问内容' })
  @IsString()
  @IsNotEmpty()
  question: string;
}

export class PushDecisionDto {
  @ApiPropertyOptional({ description: '推送备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class TrackDecisionDto {
  @ApiPropertyOptional({ description: '执行状态' })
  @IsOptional()
  @IsString()
  executionStatus?: string;

  @ApiPropertyOptional({ description: '执行反馈/效果数据' })
  @IsOptional()
  effectiveness?: any;
}
