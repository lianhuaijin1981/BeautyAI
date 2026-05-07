import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SocketEvent } from '../socket-event.enum';

/**
 * 向房间推送事件 DTO
 */
export class EmitToRoomDto {
  @ApiProperty({ description: '房间名称', example: 'room:admin' })
  @IsString()
  @IsNotEmpty()
  room: string;

  @ApiProperty({ description: '事件名称', enum: SocketEvent, example: 'appointment:new' })
  @IsString()
  @IsNotEmpty()
  event: string;

  @ApiProperty({ description: '事件数据', required: false })
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}

/**
 * 向指定用户推送事件 DTO
 */
export class EmitToUserDto {
  @ApiProperty({ description: '用户ID', example: 'user_123' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: '事件名称', enum: SocketEvent, example: 'appointment:confirmed' })
  @IsString()
  @IsNotEmpty()
  event: string;

  @ApiProperty({ description: '事件数据', required: false })
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}

/**
 * 系统公告 DTO
 */
export class BroadcastMessageDto {
  @ApiProperty({ description: '消息标题', example: '系统维护通知' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: '消息内容', example: '系统将于今晚23:00进行维护' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ description: '消息类型', example: 'info', enum: ['info', 'warning', 'success', 'error'] })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiProperty({ description: '额外数据', required: false })
  @IsObject()
  @IsOptional()
  extra?: Record<string, any>;
}
