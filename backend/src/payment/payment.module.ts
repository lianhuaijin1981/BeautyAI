import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { WechatPayProvider } from './wechat-pay.provider';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PaymentController],
  providers: [PaymentService, WechatPayProvider],
  exports: [PaymentService, WechatPayProvider],
})
export class PaymentModule {}
