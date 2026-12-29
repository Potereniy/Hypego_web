'use client';
import FrameArt from './FrameArt';

// Та же аватарка с рамкой, что и в основном приложении.
export default function Avatar({ className = '', frame = 'none', src, fallback = 'H' }: { className?: string; frame?: string; src?: string | null; fallback?: string }) {
  return (
    <div className={`avatar-visual avatar-frame-${frame} ${className}`}>
      <div className="avatar-base">{src ? <img src={src} alt="" loading="lazy" /> : fallback}</div>
      <FrameArt frame={frame} />
    </div>
  );
}
