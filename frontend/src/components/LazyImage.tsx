/**
 * LazyImage Component - BeautyAI Frontend
 *
 * Performance-optimized image component with:
 * - Intersection Observer lazy loading
 * - Skeleton placeholder while loading
 * - Error fallback with retry
 * - Optional blur-up placeholder effect
 * - Responsive srcSet support
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ImageOff, RefreshCw } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LazyImageProps {
  /** Image source URL */
  src: string;
  /** Alt text for accessibility */
  alt: string;
  /** CSS class names */
  className?: string;
  /** Image width attribute */
  width?: number;
  /** Image height attribute */
  height?: number;
  /** Placeholder color while loading (tailwind class) */
  placeholderColor?: string;
  /** Callback when image loads */
  onLoad?: () => void;
  /** Callback on error */
  onError?: () => void;
  /** Whether to use blur-up effect */
  blurUp?: boolean;
  /** Low-quality image placeholder for blur-up */
  placeholderSrc?: string;
  /** Root margin for intersection observer */
  rootMargin?: string;
  /** Object-fit style */
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  /** Sizes attribute for responsive images */
  sizes?: string;
  /** SrcSet for responsive images */
  srcSet?: string;
  /** Loading priority (use 'eager' for above-the-fold images) */
  priority?: 'lazy' | 'eager';
  /** Whether the image is decorative (aria-hidden) */
  decorative?: boolean;
}

type ImageState = 'loading' | 'loaded' | 'error';

// ─── Component ───────────────────────────────────────────────────────────────

export default function LazyImage({
  src,
  alt,
  className = '',
  width,
  height,
  onLoad,
  onError,
  blurUp = false,
  placeholderSrc,
  rootMargin = '200px',
  objectFit = 'cover',
  sizes,
  srcSet,
  priority = 'lazy',
  decorative = false,
}: LazyImageProps) {
  const [imageState, setImageState] = useState<ImageState>('loading');
  const [isInViewport, setIsInViewport] = useState(priority === 'eager');
  const [retryCount, setRetryCount] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // ─── Intersection Observer for lazy loading ────────────────────────────────

  useEffect(() => {
    if (priority === 'eager') {
      setIsInViewport(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsInViewport(true);
          observer.disconnect();
        }
      },
      {
        rootMargin,
        threshold: 0,
      },
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [priority, rootMargin]);

  // ─── Image Load / Error Handlers ───────────────────────────────────────────

  const handleLoad = useCallback(() => {
    setImageState('loaded');
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback(() => {
    setImageState('error');
    onError?.();
  }, [onError]);

  const handleRetry = useCallback(() => {
    if (retryCount >= 3) return;
    setImageState('loading');
    setRetryCount((c) => c + 1);
    // Force re-render by appending a cache-busting query param
    if (imgRef.current) {
      const separator = src.includes('?') ? '&' : '?';
      imgRef.current.src = `${src}${separator}_retry=${retryCount + 1}`;
    }
  }, [retryCount, src]);

  // ─── Preload logic when in viewport ────────────────────────────────────────

  useEffect(() => {
    if (!isInViewport || !src) return;

    // Use Image object to preload and detect state
    const img = new Image();
    img.onload = handleLoad;
    img.onerror = handleError;

    if (srcSet) {
      img.srcset = srcSet;
    }
    img.src = src;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [isInViewport, src, srcSet, handleLoad, handleError]);

  // ─── Render ────────────────────────────────────────────────────────────────

  const showSkeleton = imageState === 'loading';
  const showError = imageState === 'error';
  const showImage = imageState === 'loaded' && isInViewport;

  const objectFitClass = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    none: 'object-none',
    'scale-down': 'object-scale-down',
  }[objectFit];

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ width: width ? `${width}px` : undefined, height: height ? `${height}px` : undefined }}
    >
      {/* Skeleton placeholder */}
      {showSkeleton && (
        <Skeleton className="absolute inset-0 w-full h-full rounded-lg" />
      )}

      {/* Error fallback */}
      {showError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 rounded-lg">
          <ImageOff className="w-8 h-8 text-gray-400 mb-2" />
          <span className="text-sm text-gray-500 mb-2">图片加载失败</span>
          {retryCount < 3 && (
            <button
              onClick={handleRetry}
              className="flex items-center gap-1 text-xs text-pink-500 hover:text-pink-600 transition-colors px-3 py-1.5 rounded-md hover:bg-pink-50"
              aria-label="重试加载图片"
            >
              <RefreshCw className="w-3 h-3" />
              重试
            </button>
          )}
        </div>
      )}

      {/* Blur-up placeholder */}
      {blurUp && placeholderSrc && !showImage && (
        <img
          src={placeholderSrc}
          alt=""
          className={`absolute inset-0 w-full h-full ${objectFitClass} blur-sm scale-110 transition-opacity duration-500 ${
            showImage ? 'opacity-0' : 'opacity-100'
          }`}
          aria-hidden="true"
        />
      )}

      {/* Main image */}
      {isInViewport && (
        <img
          ref={imgRef}
          src={src}
          alt={decorative ? '' : alt}
          srcSet={srcSet}
          sizes={sizes}
          width={width}
          height={height}
          loading={priority}
          aria-hidden={decorative}
          onLoad={handleLoad}
          onError={handleError}
          className={`${objectFitClass} w-full h-full transition-opacity duration-500 ${
            showImage ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

// ─── Preset Image Ratios ─────────────────────────────────────────────────────

export function LazyImageSquare(props: Omit<LazyImageProps, 'className'> & { className?: string }) {
  return <LazyImage {...props} className={`aspect-square rounded-lg ${props.className || ''}`} />;
}

export function LazyImagePortrait(props: Omit<LazyImageProps, 'className'> & { className?: string }) {
  return <LazyImage {...props} className={`aspect-[3/4] rounded-lg ${props.className || ''}`} />;
}

export function LazyImageWide(props: Omit<LazyImageProps, 'className'> & { className?: string }) {
  return <LazyImage {...props} className={`aspect-video rounded-lg ${props.className || ''}`} />;
}
