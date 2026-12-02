import { memo, useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

/**
 * Cinematic Superhero Squad Action Video Background.
 * Features:
 * 1. Dual-Buffer A/B Crossfade Engine: Completely eliminates loop replay stutter/cuts.
 * 2. Mouse Parallax: Reactive 3D depth tilt tracking cursor movement.
 * 3. Scroll Parallax: Smooth scale & vertical drift as user scrolls down.
 * 4. Seamless Dark Theme Merging into #030712.
 */
const HeroActionBackground = memo(function HeroActionBackground({ activeEmergency }) {
  const accentColor = activeEmergency ? activeEmergency.accentHex : '#00E5FF';

  // 1. Dual-Buffer Video Loop Engine for Butter-Smooth Infinite Playback
  const videoRefA = useRef(null);
  const videoRefB = useRef(null);
  const [activeBuffer, setActiveBuffer] = useState('A'); // 'A' or 'B'

  useEffect(() => {
    const vA = videoRefA.current;
    const vB = videoRefB.current;
    if (!vA || !vB) return;

    let isCrossfading = false;

    // Check time remaining and trigger seamless crossfade 0.7s before end
    const checkCrossfade = (currentVideo, nextVideo, nextBufferName) => {
      if (!currentVideo.duration || isNaN(currentVideo.duration)) return;
      const timeLeft = currentVideo.duration - currentVideo.currentTime;

      if (timeLeft < 0.75 && !isCrossfading) {
        isCrossfading = true;
        nextVideo.currentTime = 0;
        nextVideo.play().catch(() => {});
        setActiveBuffer(nextBufferName);

        // Reset crossfade lock after transition finishes
        setTimeout(() => {
          isCrossfading = false;
        }, 850);
      }
    };

    const onTimeUpdateA = () => {
      if (activeBuffer === 'A') checkCrossfade(vA, vB, 'B');
    };

    const onTimeUpdateB = () => {
      if (activeBuffer === 'B') checkCrossfade(vB, vA, 'A');
    };

    vA.addEventListener('timeupdate', onTimeUpdateA);
    vB.addEventListener('timeupdate', onTimeUpdateB);

    return () => {
      vA.removeEventListener('timeupdate', onTimeUpdateA);
      vB.removeEventListener('timeupdate', onTimeUpdateB);
    };
  }, [activeBuffer]);

  // 2. Interactive Mouse Parallax Tracking
  const mouseX = useSpring(0, { stiffness: 45, damping: 20 });
  const mouseY = useSpring(0, { stiffness: 45, damping: 20 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      // Normalized between -1 and 1
      const xRatio = (e.clientX / innerWidth - 0.5) * 2;
      const yRatio = (e.clientY / innerHeight - 0.5) * 2;
      mouseX.set(xRatio * 18);
      mouseY.set(yRatio * 12);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  // 3. Scroll-Driven Parallax & Fade (Fades video smoothly into pure dark #030712 on scroll)
  const { scrollY } = useScroll();
  const videoY = useTransform(scrollY, [0, 800], [0, -30]);
  const videoScale = useTransform(scrollY, [0, 800], [1.08, 1.14]);
  const videoOpacity = useTransform(scrollY, [0, 450], [1, 0.25]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#030712]" aria-hidden="true">
      {/* Parallax Container Driven by Scroll & Mouse */}
      <motion.div
        style={{
          x: mouseX,
          y: videoY,
          scale: videoScale,
          opacity: videoOpacity,
        }}
        className="absolute inset-0 h-full w-full will-change-transform"
      >
        {/* High-Res Static Poster Fallback */}
        <img
          src="/images/hero-squad-widescreen.jpg"
          alt="Superhero Vanguard Strike Team"
          className="absolute inset-0 h-full w-full object-cover object-[center_16%] filter brightness-[0.92] contrast-[1.18] saturate-[1.18]"
        />

        {/* Video Buffer A (Crisp 4K Ultra-HD Looping Video) */}
        <video
          ref={videoRefA}
          autoPlay
          muted
          playsInline
          poster="/images/hero-squad-widescreen.jpg"
          src="/videos/hero-action-widescreen.mp4?v=4k"
          style={{ imageRendering: '-webkit-optimize-contrast' }}
          className={`absolute inset-0 h-full w-full object-cover object-[center_16%] filter brightness-[0.95] contrast-[1.15] saturate-[1.15] transition-opacity duration-700 ease-in-out ${
            activeBuffer === 'A' ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        />

        {/* Video Buffer B (Crossfades seamlessly when Buffer A nears completion) */}
        <video
          ref={videoRefB}
          muted
          playsInline
          poster="/images/hero-squad-widescreen.jpg"
          src="/videos/hero-action-widescreen.mp4?v=4k"
          style={{ imageRendering: '-webkit-optimize-contrast' }}
          className={`absolute inset-0 h-full w-full object-cover object-[center_16%] filter brightness-[0.95] contrast-[1.15] saturate-[1.15] transition-opacity duration-700 ease-in-out ${
            activeBuffer === 'B' ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        />
      </motion.div>

      {/* 4. Full-Screen Seamless Radial Cinema Vignette (Subtle Cinema Framing) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 34%, transparent 52%, rgba(3, 7, 18, 0.65) 84%, #030712 100%)',
        }}
      />

      {/* 5. Waist-Level Dark Bottom Fade (Shows upper bodies clearly, fades lower body & road into pure #030712) */}
      <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#030712] from-30% via-[#030712]/90 via-70% to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[#030712] pointer-events-none" />

      {/* 6. Below-Header Dark Gradient (Protects navbar readability & creates sleek top framing) */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#030712]/95 via-[#030712]/55 to-transparent pointer-events-none" />

      {/* 7. Balanced Left & Right Dark Vignette Frames */}
      <div className="absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-[#030712]/80 via-[#030712]/40 to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-36 bg-gradient-to-l from-[#030712]/80 via-[#030712]/40 to-transparent pointer-events-none" />

      {/* 8. Reactive Theatrical Elemental Accent Tint */}
      <div
        className="absolute inset-0 transition-all duration-700 mix-blend-color opacity-15 pointer-events-none"
        style={{
          backgroundColor: accentColor,
        }}
      />

      {/* 9. Subtle Ambient Center Glow */}
      <div
        className="absolute inset-0 transition-all duration-700 opacity-25 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 28%, ${accentColor}20 0%, transparent 65%)`,
        }}
      />
    </div>
  );
});

export default HeroActionBackground;
