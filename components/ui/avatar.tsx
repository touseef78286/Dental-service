import * as React from 'react';
import Image from 'next/image';
import { cn } from '@utils/cn';

interface AvatarProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'width' | 'height'> {
  fallback?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeStyles: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-10 w-10 text-sm',
  md: 'h-12 w-12 text-base',
  lg: 'h-16 w-16 text-lg',
};

const sizePixels: Record<NonNullable<AvatarProps['size']>, number> = {
  sm: 40,
  md: 48,
  lg: 64,
};

function isRemoteImage(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function getInitials(value: string) {
  return value
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function Avatar({
  src,
  alt = 'Avatar',
  fallback,
  size = 'md',
  className,
  ...props
}: AvatarProps) {
  const initials = fallback || getInitials(alt);

  return src ? (
    <Image
      src={src}
      alt={alt}
      width={sizePixels[size]}
      height={sizePixels[size]}
      unoptimized={isRemoteImage(src)}
      className={cn('rounded-full object-cover', sizeStyles[size], className)}
      {...props}
    />
  ) : (
    <div
      className={cn(
        'grid place-items-center rounded-full bg-slate-100 text-slate-700 shadow-sm',
        sizeStyles[size],
        className,
      )}
      {...props}
    >
      <span>{initials}</span>
    </div>
  );
}
