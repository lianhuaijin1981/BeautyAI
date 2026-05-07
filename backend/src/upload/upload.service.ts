import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { existsSync, unlinkSync, mkdirSync } from 'fs';
import { join } from 'path';
import { UploadFileType, getFileUrl, getFilePath } from './multer.config';

/**
 * 上传结果
 */
export interface UploadResult {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  path: string;
  fileType: UploadFileType;
}

/**
 * UploadService
 * 文件上传服务，支持：
 * - 头像上传 (avatars/)
 * - 服务项目图片上传 (services/)
 * - 评价图片上传 (reviews/)
 * - 文件删除
 *
 * 开发环境使用本地存储，生产环境可通过环境变量切换为 OSS
 */
@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly uploadBasePath: string;
  private readonly apiBaseUrl: string;
  private readonly storageMode: 'local' | 'oss';

  constructor(private readonly configService: ConfigService) {
    this.uploadBasePath = this.configService.get<string>('UPLOAD_BASE_PATH') || './uploads';
    this.apiBaseUrl = this.configService.get<string>('API_BASE_URL') || '';
    this.storageMode = this.configService.get<string>('STORAGE_MODE') === 'oss' ? 'oss' : 'local';

    // 确保上传目录存在
    this.ensureDirectories();

    if (this.storageMode === 'local') {
      this.logger.log(`文件上传使用本地存储，路径: ${this.uploadBasePath}`);
    } else {
      this.logger.log('文件上传使用 OSS 存储');
    }
  }

  /**
   * 上传头像
   * @param file - Multer 上传的文件
   */
  async uploadAvatar(file: Express.Multer.File): Promise<UploadResult> {
    this.validateFile(file, { maxSize: 2 * 1024 * 1024 });
    return this.processUpload(file, 'avatar');
  }

  /**
   * 上传服务项目图片
   * @param file - Multer 上传的文件
   */
  async uploadServiceImage(file: Express.Multer.File): Promise<UploadResult> {
    this.validateFile(file, { maxSize: 5 * 1024 * 1024 });
    return this.processUpload(file, 'service');
  }

  /**
   * 上传评价图片
   * @param file - Multer 上传的文件
   */
  async uploadReviewImage(file: Express.Multer.File): Promise<UploadResult> {
    this.validateFile(file, { maxSize: 5 * 1024 * 1024 });
    return this.processUpload(file, 'review');
  }

  /**
   * 删除文件
   * @param filename - 文件名
   * @param fileType - 文件类型
   */
  async deleteFile(filename: string, fileType?: UploadFileType): Promise<{ success: boolean; message: string }> {
    if (!filename) {
      throw new BadRequestException('文件名不能为空');
    }

    // 如果没有提供 fileType，尝试从文件名前缀推断
    const inferredType = fileType || this.inferFileType(filename);

    const filePath = getFilePath(filename, inferredType);

    if (existsSync(filePath)) {
      try {
        unlinkSync(filePath);
        this.logger.log(`删除文件成功: ${filePath}`);
        return { success: true, message: '文件删除成功' };
      } catch (error) {
        this.logger.error(`删除文件失败: ${filePath}`, error.message);
        throw new BadRequestException(`删除文件失败: ${error.message}`);
      }
    }

    // 尝试在其他目录查找
    const types: UploadFileType[] = ['avatar', 'service', 'review'];
    for (const t of types) {
      const altPath = getFilePath(filename, t);
      if (existsSync(altPath)) {
        try {
          unlinkSync(altPath);
          this.logger.log(`删除文件成功: ${altPath}`);
          return { success: true, message: '文件删除成功' };
        } catch (error) {
          this.logger.error(`删除文件失败: ${altPath}`, error.message);
        }
      }
    }

    this.logger.warn(`文件不存在: ${filename}`);
    return { success: false, message: '文件不存在' };
  }

  /**
   * 批量删除文件
   */
  async deleteFiles(filenames: string[]): Promise<{ success: string[]; failed: string[] }> {
    const success: string[] = [];
    const failed: string[] = [];

    for (const filename of filenames) {
      try {
        const result = await this.deleteFile(filename);
        if (result.success) {
          success.push(filename);
        } else {
          failed.push(filename);
        }
      } catch {
        failed.push(filename);
      }
    }

    return { success, failed };
  }

  /**
   * 获取文件信息
   */
  async getFileInfo(filename: string, fileType: UploadFileType): Promise<UploadResult | null> {
    const filePath = getFilePath(filename, fileType);

    if (!existsSync(filePath)) {
      return null;
    }

    return {
      filename,
      originalName: filename,
      mimeType: this.inferMimeType(filename),
      size: 0, // 可以通过 fs.stat 获取
      url: getFileUrl(filename, fileType),
      path: filePath,
      fileType,
    };
  }

  // ==================== 私有方法 ====================

  private validateFile(
    file: Express.Multer.File,
    options: { maxSize: number },
  ): void {
    if (!file) {
      throw new BadRequestException('未找到上传的文件');
    }

    if (file.size > options.maxSize) {
      throw new BadRequestException(
        `文件大小超过限制: ${file.size} 字节，最大允许: ${options.maxSize} 字节`,
      );
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `不支持的文件类型: ${file.mimetype}，只允许: jpg, jpeg, png, webp`,
      );
    }
  }

  private async processUpload(
    file: Express.Multer.File,
    fileType: UploadFileType,
  ): Promise<UploadResult> {
    const filename = file.filename;

    if (this.storageMode === 'oss') {
      // 生产环境 OSS 上传逻辑（预留）
      // const ossUrl = await this.uploadToOss(file);
      this.logger.log('OSS 模式尚未实现，使用本地存储作为回退');
    }

    const result: UploadResult = {
      filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: getFileUrl(filename, fileType),
      path: file.path,
      fileType,
    };

    this.logger.log(`文件上传成功: ${filename} (${file.size} bytes)`);

    return result;
  }

  private ensureDirectories(): void {
    const dirs = ['avatars', 'services', 'reviews'];
    for (const dir of dirs) {
      const fullPath = join(this.uploadBasePath, dir);
      if (!existsSync(fullPath)) {
        try {
          mkdirSync(fullPath, { recursive: true });
        } catch (error) {
          this.logger.error(`创建目录失败: ${fullPath}`, error.message);
        }
      }
    }
  }

  private inferFileType(_filename: string): UploadFileType {
    // 可以根据文件名前缀或数据库记录推断
    // 默认返回 avatar
    return 'avatar';
  }

  private inferMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeMap: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
    };
    return mimeMap[ext || ''] || 'application/octet-stream';
  }
}
