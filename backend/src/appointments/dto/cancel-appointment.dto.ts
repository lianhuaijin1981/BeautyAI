import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CancelAppointmentDto {
  @ApiProperty({ description: '取消原因' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
