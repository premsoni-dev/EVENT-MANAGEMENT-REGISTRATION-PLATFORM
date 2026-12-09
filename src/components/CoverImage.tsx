import { Calendar } from 'lucide-react';
import { useState } from 'react';

interface CoverImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function CoverImage({ src, alt, title, className = '' }: CoverImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 text-white flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Calendar className="w-8 h-8 text-blue-300 mb-2" aria-hidden="true" />
        <span className="font-display text-sm font-semibold line-clamp-2 max-w-xs">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
