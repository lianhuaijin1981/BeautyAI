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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { QueryCustomerDto } from './dto/query-customer.dto';
import {
  CustomerDetailResponseDto,
  CustomerResponseDto,
} from './dto/customer-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('客户管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({ summary: '客户列表（搜索、标签筛选、分页）' })
  @ApiResponse({ status: 200, description: '成功', type: CustomerResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findAll(@Query() query: QueryCustomerDto) {
    return this.customersService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '客户详情（含关联的预约、订单）' })
  @ApiResponse({ status: 200, description: '成功', type: CustomerDetailResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建客户' })
  @ApiResponse({ status: 201, description: '创建成功', type: CustomerResponseDto })
  @Roles('ADMIN', 'BOSS')
  async create(@Body() dto: CreateCustomerDto) {
    return this.customersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新客户' })
  @ApiResponse({ status: 200, description: '更新成功', type: CustomerResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async update(@Param('id') id: string, @Body() dto: UpdateCustomerDto) {
    return this.customersService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除客户' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @Roles('ADMIN', 'BOSS')
  async remove(@Param('id') id: string) {
    return this.customersService.remove(id);
  }

  @Get(':id/appointments')
  @ApiOperation({ summary: '客户预约历史' })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async getAppointments(
    @Param('id') id: string,
    @Query() query: QueryCustomerDto,
  ) {
    return this.customersService.getAppointments(id, query);
  }

  @Get(':id/orders')
  @ApiOperation({ summary: '客户消费记录' })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async getOrders(
    @Param('id') id: string,
    @Query() query: QueryCustomerDto,
  ) {
    return this.customersService.getOrders(id, query);
  }

  @Patch(':id/tags')
  @ApiOperation({ summary: '更新客户标签' })
  @ApiResponse({ status: 200, description: '更新成功', type: CustomerResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async updateTags(@Param('id') id: string, @Body('tags') tags: string[]) {
    return this.customersService.updateTags(id, tags);
  }
}
