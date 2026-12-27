import { Gamepad2 } from 'lucide-react';
import { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  label?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  aspectClass = 'aspect-[4/3]',
  label,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative ${aspectClass} w-full bg-gradient-to-br from-[#121418] via-[#181B21] to-[#0E1014] flex flex-col items-center justify-center p-4 text-center border border-[#262B35]`}
      >
        <Gamepad2 className="w-8 h-8 text-[#39D98A]/60 mb-2" aria-hidden="true" />
        <span className="text-xs text-[#A0A8B5] max-w-[180px] truncate">{label || alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#121418]`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={className}
      />
    </div>
  );
}
