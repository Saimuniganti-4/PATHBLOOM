import { useState } from 'react';
import { Compass } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({ src, alt, className = '', fallbackLabel }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-violet-50 to-emerald-50 text-slate-600 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 dark:text-slate-300 ${className}`}
      >
        <Compass className="h-7 w-7 text-violet-700 dark:text-violet-400" strokeWidth={1.75} />
        {fallbackLabel && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-slate-600 dark:text-slate-300">
            {fallbackLabel}
          </span>
        )}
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
