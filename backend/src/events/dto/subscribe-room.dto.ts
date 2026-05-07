import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RoomType } from '../socket-event.enum';

/**
 * 订阅房间 DTO
 */
export class SubscribeRoomDto {
  @ApiProperty({ description: '房间类型', enum: ['ADMIN', 'BEAUTICIAN', 'CLIENT', 'BROADCAST'] })
  @IsEnum(['ADMIN', 'BEAUTICIAN', 'CLIENT', 'BROADCAST'] as const)
  @IsNotEmpty()
  roomType: RoomType;

  @ApiProperty({ description: '目标ID（如美容师ID或客户ID），BROADCAST类型可不传', required: false })
  @IsString()
  @IsOptional()
  targetId?: string;
}

/**
 * 取消订阅房间 DTO
 */
export class UnsubscribeRoomDto {
  @ApiProperty({ description: '房间类型', enum: ['ADMIN', 'BEAUTICIAN', 'CLIENT', 'BROADCAST'] })
  @IsEnum(['ADMIN', 'BEAUTICIAN', 'CLIENT', 'BROADCAST'] as const)
  @IsNotEmpty()
  roomType: RoomType;

  @ApiProperty({ description: '目标ID（如美容师ID或客户ID），BROADCAST类型可不传', required: false })
  @IsString()
  @IsOptional()
  targetId?: string;
}
