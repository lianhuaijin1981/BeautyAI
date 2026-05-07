import {
  Controller,
  Post,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { MulterConfigs } from './multer.config';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

/**
 * UploadController
 * 文件上传接口：
 * - POST /upload/avatar    - 上传头像
 * - POST /upload/service   - 上传服务图片
 * - POST /upload/review    - 上传评价图片
 * - DELETE /upload/:filename - 删除文件
 */
@ApiTags('文件上传')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  /**
   * 上传头像
   * POST /upload/avatar
   * Content-Type: multipart/form-data
   * Field: file
   */
  @Post('avatar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS, Role.RECEPTIONIST, Role.BEAUTICIAN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '上传头像',
    description: '上传用户/员工/客户头像，支持 jpg, jpeg, png, webp，最大2MB',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: '头像图片文件',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', MulterConfigs.avatar))
  async uploadAvatar(@UploadedFile() file: Express.Multer.File) {
    const result = await this.uploadService.uploadAvatar(file);
    return {
      success: true,
      data: result,
    };
  }

  /**
   * 上传服务项目图片
   * POST /upload/service
   * Content-Type: multipart/form-data
   * Field: file
   */
  @Post('service')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '上传服务项目图片',
    description: '上传服务/项目展示图片，支持 jpg, jpeg, png, webp，最大5MB',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: '服务项目图片文件',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', MulterConfigs.service))
  async uploadServiceImage(@UploadedFile() file: Express.Multer.File) {
    const result = await this.uploadService.uploadServiceImage(file);
    return {
      success: true,
      data: result,
    };
  }

  /**
   * 上传评价图片
   * POST /upload/review
   * Content-Type: multipart/form-data
   * Field: file
   */
  @Post('review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS, Role.RECEPTIONIST)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '上传评价图片',
    description: '上传客户评价/晒单图片，支持 jpg, jpeg, png, webp，最大5MB',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: '评价图片文件',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', MulterConfigs.review))
  async uploadReviewImage(@UploadedFile() file: Express.Multer.File) {
    const result = await this.uploadService.uploadReviewImage(file);
    return {
      success: true,
      data: result,
    };
  }

  /**
   * 删除文件
   * DELETE /upload/:filename
   */
  @Delete(':filename')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '删除文件',
    description: '根据文件名删除已上传的文件',
  })
  async deleteFile(
    @Param('filename') filename: string,
    @Body('fileType') fileType?: 'avatar' | 'service' | 'review',
  ) {
    return this.uploadService.deleteFile(filename, fileType);
  }
}
