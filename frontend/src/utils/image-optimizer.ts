/**
 * Image Optimizer - BeautyAI Frontend
 *
 * Client-side image optimization utilities:
 * - Image compression via canvas
 * - Thumbnail generation
 * - WebP conversion
 * - File size estimation
 * - Dimension reading
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface CompressOptions {
  /** Target max width in pixels */
  maxWidth?: number;
  /** Target max height in pixels */
  maxHeight?: number;
  /** JPEG/WebP quality (0-1). Default: 0.85 */
  quality?: number;
  /** Output format. Default: 'image/webp' */
  mimeType?: string;
  /** Whether to preserve original aspect ratio. Default: true */
  preserveAspectRatio?: boolean;
}

export interface OptimizedImage {
  /** Optimized image as data URL */
  dataUrl: string;
  /** Optimized image as Blob */
  blob: Blob;
  /** Original file size in bytes */
  originalSize: number;
  /** Optimized file size in bytes */
  optimizedSize: number;
  /** Compression ratio (0-1) */
  compressionRatio: number;
  /** Width of the optimized image */
  width: number;
  /** Height of the optimized image */
  height: number;
  /** MIME type of the output */
  mimeType: string;
}

export interface ImageDimensions {
  width: number;
  height: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const DEFAULT_QUALITY = 0.85;
const DEFAULT_MAX_WIDTH = 1920;
const DEFAULT_MAX_HEIGHT = 1920;

// ─── Helper Functions ────────────────────────────────────────────────────────

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas to Blob conversion failed'));
      },
      mimeType,
      quality,
    );
  });
}

function calculateDimensions(
  srcWidth: number,
  srcHeight: number,
  maxWidth: number,
  maxHeight: number,
  preserveAspectRatio: boolean,
): { width: number; height: number } {
  if (!preserveAspectRatio) {
    return { width: maxWidth, height: maxHeight };
  }

  let { width, height } = { width: srcWidth, height: srcHeight };
  const ratio = Math.min(maxWidth / srcWidth, maxHeight / srcHeight);

  if (ratio < 1) {
    width = Math.round(srcWidth * ratio);
    height = Math.round(srcHeight * ratio);
  }

  return { width, height };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export class ImageOptimizer {
  /**
   * Compress an image file using canvas-based resizing.
   *
   * @param file - The image file to compress
   * @param options - Compression options
   * @returns Optimized image with metadata
   */
  static async compress(file: File, options: CompressOptions = {}): Promise<OptimizedImage> {
    const {
      maxWidth = DEFAULT_MAX_WIDTH,
      maxHeight = DEFAULT_MAX_HEIGHT,
      quality = DEFAULT_QUALITY,
      mimeType = 'image/webp',
      preserveAspectRatio = true,
    } = options;

    // Read and load the image
    const dataUrl = await readFileAsDataURL(file);
    const img = await loadImage(dataUrl);

    // Calculate target dimensions
    const { width, height } = calculateDimensions(
      img.naturalWidth,
      img.naturalHeight,
      maxWidth,
      maxHeight,
      preserveAspectRatio,
    );

    // Create canvas and draw resized image
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context');
    }

    // Use better quality scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    // Convert to blob
    const blob = await canvasToBlob(canvas, mimeType, quality);
    const optimizedDataUrl = await readFileAsDataURL(new File([blob], file.name, { type: mimeType }));

    return {
      dataUrl: optimizedDataUrl,
      blob,
      originalSize: file.size,
      optimizedSize: blob.size,
      compressionRatio: 1 - blob.size / file.size,
      width,
      height,
      mimeType,
    };
  }

  /**
   * Generate a thumbnail from an image file.
   *
   * @param file - Source image file
   * @param size - Max thumbnail dimension (width or height)
   * @param quality - Output quality (0-1)
   * @returns Optimized thumbnail
   */
  static async generateThumbnail(
    file: File,
    size = 300,
    quality = 0.8,
  ): Promise<OptimizedImage> {
    return ImageOptimizer.compress(file, {
      maxWidth: size,
      maxHeight: size,
      quality,
      mimeType: 'image/webp',
    });
  }

  /**
   * Convert an image to WebP format.
   *
   * @param file - Source image file
   * @param quality - WebP quality (0-1)
   * @returns WebP-converted image
   */
  static async convertToWebP(file: File, quality = 0.9): Promise<OptimizedImage> {
    return ImageOptimizer.compress(file, {
      maxWidth: 99999,
      maxHeight: 99999,
      quality,
      mimeType: 'image/webp',
      preserveAspectRatio: true,
    });
  }

  /**
   * Get the dimensions of an image file without loading it into the DOM.
   *
   * @param file - Image file
   * @returns Width and height
   */
  static async getDimensions(file: File): Promise<ImageDimensions> {
    const dataUrl = await readFileAsDataURL(file);
    const img = await loadImage(dataUrl);
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
  }

  /**
   * Resize an image to exact dimensions (may crop).
   *
   * @param file - Source image file
   * @param targetWidth - Target width
   * @param targetHeight - Target height
   * @param quality - Output quality
   * @returns Resized image
   */
  static async resize(
    file: File,
    targetWidth: number,
    targetHeight: number,
    quality = 0.85,
  ): Promise<OptimizedImage> {
    const dataUrl = await readFileAsDataURL(file);
    const img = await loadImage(dataUrl);

    // Calculate crop to maintain center focus
    const srcRatio = img.naturalWidth / img.naturalHeight;
    const targetRatio = targetWidth / targetHeight;

    let sx = 0,
      sy = 0,
      sw = img.naturalWidth,
      sh = img.naturalHeight;

    if (srcRatio > targetRatio) {
      // Source is wider - crop width
      sw = Math.round(sh * targetRatio);
      sx = Math.round((img.naturalWidth - sw) / 2);
    } else if (srcRatio < targetRatio) {
      // Source is taller - crop height
      sh = Math.round(sw / targetRatio);
      sy = Math.round((img.naturalHeight - sh) / 2);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

    const blob = await canvasToBlob(canvas, 'image/webp', quality);

    return {
      dataUrl: await readFileAsDataURL(new File([blob], file.name, { type: 'image/webp' })),
      blob,
      originalSize: file.size,
      optimizedSize: blob.size,
      compressionRatio: 1 - blob.size / file.size,
      width: targetWidth,
      height: targetHeight,
      mimeType: 'image/webp',
    };
  }

  /**
   * Estimate the compressed file size before processing.
   *
   * @param originalSize - Original file size in bytes
   * @param targetWidth - Target width
   * @param targetHeight - Target height
   * @param originalWidth - Original width
   * @param originalHeight - Original height
   * @param quality - Target quality (0-1)
   * @returns Estimated size in bytes
   */
  static estimateSize(
    originalSize: number,
    targetWidth: number,
    targetHeight: number,
    originalWidth: number,
    originalHeight: number,
    quality = 0.85,
  ): number {
    const pixelRatio = (targetWidth * targetHeight) / (originalWidth * originalHeight);
    const qualityFactor = quality * 0.5 + 0.25; // Rough estimate for WebP
    return Math.round(originalSize * Math.min(pixelRatio, 1) * qualityFactor);
  }

  /**
   * Format a file size in human-readable form.
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
  }

  /**
   * Check if the browser supports WebP.
   */
  static supportsWebP(): boolean {
    const canvas = document.createElement('canvas');
    if (canvas.getContext && canvas.getContext('2d')) {
      return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }
    return false;
  }

  /**
   * Create an object URL from a Blob for immediate display.
   */
  static createObjectURL(blob: Blob): string {
    return URL.createObjectURL(blob);
  }

  /**
   * Revoke an object URL to free memory.
   */
  static revokeObjectURL(url: string): void {
    URL.revokeObjectURL(url);
  }
}

// ─── Standalone Convenience Functions ────────────────────────────────────────

/**
 * Quick compress helper — one-liner for most use cases.
 *
 * @example
 * const optimized = await compressImage(file, { maxWidth: 800, quality: 0.8 });
 * uploadToServer(optimized.blob);
 */
export async function compressImage(
  file: File,
  options?: CompressOptions,
): Promise<OptimizedImage> {
  return ImageOptimizer.compress(file, options);
}

/**
 * Quick thumbnail helper.
 */
export async function createThumbnail(
  file: File,
  size?: number,
  quality?: number,
): Promise<OptimizedImage> {
  return ImageOptimizer.generateThumbnail(file, size, quality);
}

/**
 * Quick WebP conversion helper.
 */
export async function toWebP(file: File, quality?: number): Promise<OptimizedImage> {
  return ImageOptimizer.convertToWebP(file, quality);
}

// ─── Default Export ──────────────────────────────────────────────────────────

export default ImageOptimizer;
