import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class VerifyAppointmentDto {
  @ApiProperty({ description: '核销码（6位数字）' })
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  verifyCode: string;
}
