import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * 上传文件类型
 */
export type UploadFileType = 'avatar' | 'service' | 'review';

/**
 * 上传配置选项
 */
export interface MulterConfigOptions {
  fileType: UploadFileType;
  maxSize?: number; // 单位：MB
}

/**
 * 允许的文件类型
 */
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * 获取文件存储路径
 */
function getUploadPath(fileType: UploadFileType): string {
  const basePath = process.env.UPLOAD_BASE_PATH || './uploads';
  const paths: Record<UploadFileType, string> = {
    avatar: `${basePath}/avatars`,
    service: `${basePath}/services`,
    review: `${basePath}/reviews`,
  };
  return paths[fileType] || `${basePath}/others`;
}

/**
 * 创建 Multer 存储配置
 */
export function createMulterStorage(fileType: UploadFileType) {
  return diskStorage({
    destination: getUploadPath(fileType),
    filename: (req, file, callback) => {
      const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
      callback(null, uniqueName);
    },
  });
}

/**
 * 创建 Multer 文件过滤器
 */
export function createMulterFileFilter() {
  return (req: any, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) => {
    const ext = extname(file.originalname).toLowerCase();

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype) || !ALLOWED_EXTENSIONS.includes(ext)) {
      return callback(
        new HttpException(
          `不支持的文件类型: ${file.mimetype}。只允许: jpg, jpeg, png, webp`,
          HttpStatus.BAD_REQUEST,
        ),
        false,
      );
    }

    callback(null, true);
  };
}

/**
 * 创建完整的 Multer 配置
 */
export function createMulterConfig(options: MulterConfigOptions) {
  const maxSize = (options.maxSize || 5) * 1024 * 1024; // 默认5MB

  return {
    storage: createMulterStorage(options.fileType),
    fileFilter: createMulterFileFilter(),
    limits: {
      fileSize: maxSize,
    },
  };
}

/**
 * 各上传场景的配置
 */
export const MulterConfigs = {
  avatar: createMulterConfig({ fileType: 'avatar', maxSize: 2 }),
  service: createMulterConfig({ fileType: 'service', maxSize: 5 }),
  review: createMulterConfig({ fileType: 'review', maxSize: 5 }),
};

/**
 * 获取文件访问URL
 */
export function getFileUrl(filename: string, fileType: UploadFileType): string {
  const baseUrl = process.env.API_BASE_URL || '';
  const paths: Record<UploadFileType, string> = {
    avatar: 'avatars',
    service: 'services',
    review: 'reviews',
  };
  return `${baseUrl}/uploads/${paths[fileType]}/${filename}`;
}

/**
 * 生成文件存储路径
 */
export function getFilePath(filename: string, fileType: UploadFileType): string {
  const basePath = process.env.UPLOAD_BASE_PATH || './uploads';
  const paths: Record<UploadFileType, string> = {
    avatar: `${basePath}/avatars`,
    service: `${basePath}/services`,
    review: `${basePath}/reviews`,
  };
  return `${paths[fileType]}/${filename}`;
}
