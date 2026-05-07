import { ApiProperty } from '@nestjs/swagger';
import { SystemSetting } from '@prisma/client';

export class SettingResponseDto implements SystemSetting {
  @ApiProperty({ description: 'ID' })
  id: string;

  @ApiProperty({ description: '设置键' })
  key: string;

  @ApiProperty({ description: '设置值' })
  value: any;

  @ApiProperty({ description: '设置分组' })
  group: string;

  @ApiProperty({ description: '设置描述', required: false })
  desc: string | null;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;
}

export class SettingListResponseDto {
  @ApiProperty({ description: '设置列表（按分组组织）' })
  settings: Record<string, SettingResponseDto[]>;

  @ApiProperty({ description: '总设置数' })
  total: number;
}

export class BatchUpdateResponseDto {
  @ApiProperty({ description: '更新数量' })
  count: number;

  @ApiProperty({ description: '失败的键', type: [String], required: false })
  failed?: string[];
}
