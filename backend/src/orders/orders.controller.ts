import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { RefundOrderDto } from './dto/refund-order.dto';
import {
  OrderDetailResponseDto,
  OrderResponseDto,
  OrderSummaryDto,
} from './dto/order-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('订单管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({
    summary: '订单列表（支持按 status, clientId, date range 筛选，分页）',
  })
  @ApiResponse({ status: 200, description: '成功', type: OrderResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findAll(@Query() query: QueryOrderDto) {
    return this.ordersService.findAll(query);
  }

  @Get('summary')
  @ApiOperation({ summary: '订单汇总统计（今日/本周/本月金额）' })
  @ApiResponse({ status: 200, description: '成功', type: OrderSummaryDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async getSummary() {
    return this.ordersService.getSummary();
  }

  @Get(':id')
  @ApiOperation({ summary: '订单详情（含 order items）' })
  @ApiResponse({ status: 200, description: '成功', type: OrderDetailResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建订单（从预约生成）' })
  @ApiResponse({ status: 201, description: '创建成功', type: OrderResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async create(@Body() dto: CreateOrderDto) {
    return this.ordersService.create(dto);
  }

  @Patch(':id/pay')
  @ApiOperation({ summary: '标记支付' })
  @ApiResponse({ status: 200, description: '支付成功', type: OrderResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async pay(@Param('id') id: string) {
    return this.ordersService.pay(id);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: '完成订单' })
  @ApiResponse({ status: 200, description: '完成成功', type: OrderResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async complete(@Param('id') id: string) {
    return this.ordersService.complete(id);
  }

  @Patch(':id/refund')
  @ApiOperation({ summary: '退款' })
  @ApiResponse({ status: 200, description: '退款成功', type: OrderResponseDto })
  @Roles('ADMIN', 'BOSS')
  async refund(
    @Param('id') id: string,
    @Body() dto: RefundOrderDto,
  ) {
    return this.ordersService.refund(id, dto.reason);
  }
}
