import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { QueryCouponDto } from './dto/query-coupon.dto';
import { UseCouponDto } from './dto/use-coupon.dto';
import {
  ClientCouponResponseDto,
  CouponResponseDto,
} from './dto/coupon-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('优惠券管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Get()
  @ApiOperation({ summary: '优惠券列表（支持按 isActive 筛选）' })
  @ApiResponse({ status: 200, description: '成功', type: CouponResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async findAll(@Query() query: QueryCouponDto) {
    return this.couponsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '优惠券详情' })
  @ApiResponse({ status: 200, description: '成功', type: CouponResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findOne(@Param('id') id: string) {
    return this.couponsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建优惠券' })
  @ApiResponse({ status: 201, description: '创建成功', type: CouponResponseDto })
  @Roles('ADMIN', 'BOSS')
  async create(@Body() dto: CreateCouponDto) {
    return this.couponsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新优惠券' })
  @ApiResponse({ status: 200, description: '更新成功', type: CouponResponseDto })
  @Roles('ADMIN', 'BOSS')
  async update(@Param('id') id: string, @Body() dto: UpdateCouponDto) {
    return this.couponsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除优惠券' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @Roles('ADMIN', 'BOSS')
  async remove(@Param('id') id: string) {
    return this.couponsService.remove(id);
  }

  // ========== 客户操作 ==========

  @Post(':id/claim')
  @ApiOperation({ summary: '客户领取优惠券' })
  @ApiResponse({ status: 200, description: '领取成功', type: ClientCouponResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async claim(
    @Param('id') couponId: string,
    @Body('clientId') clientId: string,
  ) {
    return this.couponsService.claim(clientId, couponId);
  }

  @Get('my')
  @ApiOperation({ summary: '获取我的优惠券（需要 CLIENT 角色）' })
  @ApiResponse({ status: 200, description: '成功' })
  @Roles('CLIENT')
  async getMyCoupons(@Request() req: any) {
    const clientId = req.user.clientId;
    return this.couponsService.getMyCoupons(clientId);
  }

  @Post('use')
  @ApiOperation({ summary: '使用优惠券' })
  @ApiResponse({ status: 200, description: '验证成功' })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async use(@Body() dto: UseCouponDto) {
    return this.couponsService.use(dto.clientCouponId, dto.orderAmount);
  }
}
