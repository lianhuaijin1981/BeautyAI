import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class QueryBeauticianDto extends PaginationDto {
  @ApiPropertyOptional({ description: '按专长筛选' })
  @IsOptional()
  @IsString()
  specialty?: string;

  @ApiPropertyOptional({ description: '按状态筛选' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: '搜索关键词（姓名）' })
  @IsOptional()
  @IsString()
  keyword?: string;
}
