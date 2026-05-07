import { ApiProperty } from '@nestjs/swagger';
import { Performance } from '@prisma/client';

export class PerformanceResponseDto implements Performance {
  @ApiProperty({ description: 'ID' })
  id: string;

  @ApiProperty({ description: '美容师ID' })
  beauticianId: string;

  @ApiProperty({ description: '考核周期' })
  period: string;

  @ApiProperty({ description: '服务次数', default: 0 })
  serviceCount: number;

  @ApiProperty({ description: '业绩金额', default: 0 })
  revenue: any;

  @ApiProperty({ description: '平均评分', default: 5 })
  avgRating: any;

  @ApiProperty({ description: '绩效得分', default: 100 })
  score: number;

  @ApiProperty({ description: '绩效等级', default: 'A' })
  level: string;

  @ApiProperty({ description: '详细数据JSON', required: false })
  details: any;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;
}

export class PerformanceListResponseDto {
  @ApiProperty({ description: '数据列表', type: [PerformanceResponseDto] })
  list: PerformanceResponseDto[];

  @ApiProperty({ description: '总数' })
  total: number;

  @ApiProperty({ description: '页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  pageSize: number;
}

export class PerformanceRankingItemDto {
  @ApiProperty({ description: '排名' })
  rank: number;

  @ApiProperty({ description: '美容师ID' })
  beauticianId: string;

  @ApiProperty({ description: '美容师姓名' })
  beauticianName: string;

  @ApiProperty({ description: '考核周期' })
  period: string;

  @ApiProperty({ description: '绩效得分' })
  score: number;

  @ApiProperty({ description: '绩效等级' })
  level: string;

  @ApiProperty({ description: '服务次数' })
  serviceCount: number;

  @ApiProperty({ description: '业绩金额' })
  revenue: number;

  @ApiProperty({ description: '平均评分' })
  avgRating: number;
}

export class PerformanceRankingResponseDto {
  @ApiProperty({ description: '排名列表', type: [PerformanceRankingItemDto] })
  rankings: PerformanceRankingItemDto[];

  @ApiProperty({ description: '考核周期' })
  period: string;

  @ApiProperty({ description: '统计时间' })
  generatedAt: Date;
}

export class PerformanceHistoryResponseDto {
  @ApiProperty({ description: '历史绩效列表', type: [PerformanceResponseDto] })
  history: PerformanceResponseDto[];

  @ApiProperty({ description: '美容师ID' })
  beauticianId: string;

  @ApiProperty({ description: '平均得分' })
  avgScore: number;

  @ApiProperty({ description: '最佳等级' })
  bestLevel: string;
}
