import React, { useState } from 'react';
import { BookOpen, Cpu, Shirt, Sparkles } from 'lucide-react';
import { resolveListingImage } from '../lib/listingImages';
import type { ImageAssetKey } from '../types';

interface ProductVisualProps {
  imageKey: ImageAssetKey;
  customImages?: string[];
  title: string;
  badge?: string | null;
  status?: string;
  className?: string;
  compact?: boolean;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageKey,
  customImages,
  title,
  badge,
  status,
  className = '',
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const src = resolveListingImage(imageKey, customImages);

  const renderFallbackIcon = () => {
    switch (imageKey) {
      case 'arduino':
        return <Cpu className={compact ? 'w-7 h-7 text-emerald-300' : 'w-12 h-12 text-emerald-300'} />;
      case 'puffer':
      case 'uniform':
        return <Shirt className={compact ? 'w-7 h-7 text-indigo-200' : 'w-12 h-12 text-indigo-200'} />;
      case 'textbook':
        return <BookOpen className={compact ? 'w-7 h-7 text-indigo-200' : 'w-12 h-12 text-indigo-200'} />;
      default:
        return <Sparkles className={compact ? 'w-7 h-7 text-indigo-200' : 'w-12 h-12 text-indigo-200'} />;
    }
  };

  const statusText = status && status !== '판매중' ? status : badge;
  const badgeTone =
    status === '예약중'
      ? 'bg-amber-500 text-white'
      : status === '거래완료'
        ? 'bg-slate-800 text-white'
        : badge === '실습기기'
          ? 'bg-emerald-600 text-white'
          : 'bg-[#FF5A1F] text-white';

  return (
    <div
      className={`relative overflow-hidden bg-slate-900 select-none ${className}`}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className={`w-full h-full flex flex-col items-center justify-center p-3 text-center ${
            imageKey === 'arduino'
              ? 'bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900'
              : 'bg-gradient-to-br from-[#1B254B] via-[#151D3B] to-[#0E142B]'
          }`}
        >
          {renderFallbackIcon()}
          {!compact && (
            <span className="mt-2 text-xs font-medium text-slate-300 line-clamp-2 max-w-[180px]">
              {title}
            </span>
          )}
        </div>
      )}

      {statusText && (
        <span
          className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[11px] font-bold tracking-tight shadow-sm ${badgeTone}`}
        >
          {statusText}
        </span>
      )}
    </div>
  );
};
