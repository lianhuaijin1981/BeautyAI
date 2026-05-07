import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class QueryCustomerDto extends PaginationDto {
  @ApiPropertyOptional({ description: '搜索关键词（姓名）' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '按标签筛选', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  tags?: string[];

  @ApiPropertyOptional({ description: '按肤质筛选' })
  @IsOptional()
  @IsString()
  skinType?: string;

  @ApiPropertyOptional({ description: '按会员等级筛选' })
  @IsOptional()
  @Type(() => Number)
  memberLevel?: number;
}
