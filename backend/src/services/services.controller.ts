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
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryServiceDto } from './dto/query-service.dto';
import {
  ServiceCategoryResponseDto,
  ServiceResponseDto,
} from './dto/service-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('服务项目管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  @ApiOperation({ summary: '项目列表（支持按 category 筛选）' })
  @ApiResponse({ status: 200, description: '成功', type: ServiceResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async findAll(@Query() query: QueryServiceDto) {
    return this.servicesService.findAll(query);
  }

  @Get('categories')
  @ApiOperation({ summary: '获取所有分类' })
  @ApiResponse({ status: 200, description: '成功', type: ServiceCategoryResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async getCategories() {
    return this.servicesService.getCategories();
  }

  @Get(':id')
  @ApiOperation({ summary: '项目详情' })
  @ApiResponse({ status: 200, description: '成功', type: ServiceResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async findOne(@Param('id') id: string) {
    return this.servicesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建项目' })
  @ApiResponse({ status: 201, description: '创建成功', type: ServiceResponseDto })
  @Roles('ADMIN', 'BOSS')
  async create(@Body() dto: CreateServiceDto) {
    return this.servicesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新项目' })
  @ApiResponse({ status: 200, description: '更新成功', type: ServiceResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async update(@Param('id') id: string, @Body() dto: UpdateServiceDto) {
    return this.servicesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除项目（软删除）' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @Roles('ADMIN', 'BOSS')
  async remove(@Param('id') id: string) {
    return this.servicesService.remove(id);
  }
}
