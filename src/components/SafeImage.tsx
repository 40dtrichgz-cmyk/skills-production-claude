import { useState } from 'react';
import { Box } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  label?: string;
}

export function SafeImage({ src, alt, className = '', label }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#17171C] via-[#121215] to-[#0C0C0C] text-[#9299A3] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Box className="h-8 w-8 text-[#7621B0]/80 mb-2" strokeWidth={1.5} />
        {label ? <span className="text-xs font-medium tracking-wide text-[#9299A3] px-4 text-center">{label}</span> : null}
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
