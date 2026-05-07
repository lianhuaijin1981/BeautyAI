import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Headers,
  UseGuards,
  Query,
  RawBody,
  Logger,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { QueryPaymentDto } from './dto/query-payment.dto';
import { RefundDto } from './dto/refund.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('微信支付')
@Controller('payment')
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);

  constructor(private readonly paymentService: PaymentService) {}

  /**
   * 创建微信支付订单
   * POST /payment/create
   */
  @Post('create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS, Role.RECEPTIONIST)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '创建微信支付订单',
    description: '根据业务订单创建微信支付订单，返回前端调起支付所需的参数（appId, timeStamp, nonceStr, package, signType, paySign）',
  })
  async createPayment(@Body() dto: CreatePaymentDto) {
    return this.paymentService.createPayment(dto.orderId);
  }

  /**
   * 微信支付回调通知（无认证，微信服务器直接调用）
   * POST /payment/notify
   */
  @Post('notify')
  @Public()
  @ApiOperation({
    summary: '微信支付回调通知',
    description: '微信支付结果异步通知接口，由微信服务器调用，无需认证。验证签名后更新订单状态。',
  })
  async handleNotify(
    @RawBody() rawBody: string,
    @Headers() headers: Record<string, string>,
  ) {
    this.logger.log('收到微信支付回调通知');
    return this.paymentService.handleNotify(rawBody, headers);
  }

  /**
   * 查询支付状态
   * GET /payment/query/:outTradeNo
   */
  @Get('query/:outTradeNo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS, Role.RECEPTIONIST)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '查询支付状态',
    description: '根据商户订单号查询微信支付状态',
  })
  async queryPayment(@Param('outTradeNo') outTradeNo: string) {
    return this.paymentService.queryPayment(outTradeNo);
  }

  /**
   * 退款
   * POST /payment/refund
   */
  @Post('refund')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '申请退款',
    description: '对已支付或已完成的订单申请退款，支持部分退款和全额退款',
  })
  async refund(@Body() dto: RefundDto) {
    return this.paymentService.refund(dto.orderId, dto.amount);
  }

  /**
   * 获取支付记录列表
   * GET /payment/records
   */
  @Get('records')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '支付记录列表',
    description: '查询所有支付记录，支持按订单ID筛选',
  })
  async getPaymentRecords(
    @Query('orderId') orderId?: string,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
  ) {
    return this.paymentService.getPaymentRecords(
      orderId,
      parseInt(page, 10),
      parseInt(pageSize, 10),
    );
  }
}
