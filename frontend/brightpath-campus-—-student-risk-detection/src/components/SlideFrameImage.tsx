import { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface SlideFrameImageProps {
  src: string;
  alt: string;
  caption: string;
  aspectClass?: string;
  className?: string;
}

export function SlideFrameImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: SlideFrameImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure
      className={`relative overflow-hidden rounded-2xl border border-[#E7E2DA] bg-[#F2F6F3] ${aspectClass} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EDF5F2] via-[#FAF8F5] to-[#FEF6E8] p-6 text-center">
          <GraduationCap className="mb-3 h-10 w-10 text-[#0F6B5D]" aria-hidden="true" />
          <p className="text-sm font-medium text-[#1A2220]">{alt}</p>
        </div>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A2220]/75 via-[#1A2220]/30 to-transparent px-5 pb-3.5 pt-10 text-xs font-medium text-white">
        {caption}
      </figcaption>
    </figure>
  );
}
