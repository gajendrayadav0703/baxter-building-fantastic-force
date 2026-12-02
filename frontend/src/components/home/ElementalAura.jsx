import { useEffect, useRef } from 'react';
import { createNoise2D, createNoise3D } from 'simplex-noise';

/**
 * Cinematic WebGL / Canvas Elemental Fluid & Plasma Engine.
 * Features:
 * - FIRE: Blazing procedural flame plumes with additive thermal blending & rising vortex embers.
 * - WATER: Fluid multi-wave sine-caustic refraction with liquid wave undulations.
 * - FORCEFIELD: Hexagonal energetic shield lattice with dynamic crackling electric lightning arcs.
 * - BIO: Bioluminescent glowing DNA helix / organic fluid pulses.
 * - TECH: Digital cybernetic cyber-grid with laser scanlines & quantum circuit pulses.
 */
export default function ElementalAura({ type = 'fire', isHovered = false, isSelected = false, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const noise2D = createNoise2D();
    const noise3D = createNoise3D();

    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth || 300);
    let height = (canvas.height = canvas.offsetHeight || 180);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    window.addEventListener('resize', handleResize);

    let time = 0;

    // Fire flame tongues & sparks pool
    const sparks = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: height + Math.random() * 30,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -(Math.random() * 3 + 2),
      size: Math.random() * 4 + 1.5,
      life: Math.random() * 60,
      maxLife: 60 + Math.random() * 40,
    }));

    // Lightning arcs for Attack/Forcefield
    let lightningTimer = 0;
    let lightningBolts = [];

    const render = () => {
      time += 0.025;
      ctx.clearRect(0, 0, width, height);

      // ==========================================
      // 1. FIRE: REAL VOLUMETRIC FLAMES & EMBERS
      // ==========================================
      if (type === 'fire') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter'; // Additive blending for fiery glow!

        // Ambient thermal heat base
        const heatGrad = ctx.createRadialGradient(
          width / 2,
          height,
          10,
          width / 2,
          height * 0.4,
          width * 0.7
        );
        heatGrad.addColorStop(0, 'rgba(255, 120, 0, 0.45)');
        heatGrad.addColorStop(0.4, 'rgba(255, 50, 0, 0.25)');
        heatGrad.addColorStop(0.8, 'rgba(180, 0, 0, 0.1)');
        heatGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = heatGrad;
        ctx.fillRect(0, 0, width, height);

        // Procedural Fire Flame Tongues (Licking Flames)
        const flameColumns = 14;
        const colWidth = width / flameColumns;

        for (let i = 0; i <= flameColumns; i++) {
          const colX = i * colWidth;
          const n = noise2D(i * 0.4, time * 2.2);
          const n2 = noise2D(i * 0.8 + 10, time * 3.5);
          const flameHeight = (height * (isHovered || isSelected ? 0.85 : 0.45)) * (0.6 + n * 0.4);

          const grad = ctx.createLinearGradient(colX, height, colX, height - flameHeight);
          grad.addColorStop(0, 'rgba(255, 230, 150, 0.8)'); // White-yellow core
          grad.addColorStop(0.25, 'rgba(255, 120, 0, 0.6)'); // Fiery orange
          grad.addColorStop(0.65, 'rgba(220, 20, 0, 0.35)'); // Crimson flame
          grad.addColorStop(1, 'rgba(80, 0, 0, 0)'); // Dissipating smoke

          ctx.beginPath();
          ctx.moveTo(colX - colWidth * 0.8, height);
          ctx.quadraticCurveTo(
            colX + n2 * 15,
            height - flameHeight * 0.6,
            colX,
            height - flameHeight
          );
          ctx.quadraticCurveTo(
            colX + colWidth * 0.8,
            height - flameHeight * 0.5,
            colX + colWidth * 0.8,
            height
          );
          ctx.fillStyle = grad;
          ctx.fill();
        }

        // Fiery Ember Sparks rising with vortex physics
        sparks.forEach((s) => {
          s.life++;
          const nX = noise2D(s.x * 0.01, time * 1.5);
          s.x += s.vx + nX * 1.8;
          s.y += s.vy;

          const progress = s.life / s.maxLife;
          const currentSize = s.size * (1 - progress * 0.6);

          if (progress < 1) {
            ctx.beginPath();
            ctx.arc(s.x, s.y, Math.max(0.5, currentSize), 0, Math.PI * 2);
            // Color transitions from bright yellow -> vivid orange -> red-orange
            ctx.fillStyle =
              progress < 0.3
                ? 'rgba(255, 255, 200, 0.95)'
                : progress < 0.6
                ? 'rgba(255, 140, 0, 0.85)'
                : 'rgba(255, 50, 0, 0.5)';
            ctx.shadowColor = '#FF5500';
            ctx.shadowBlur = 10;
            ctx.fill();
          }

          if (s.y < -10 || s.life >= s.maxLife) {
            s.x = Math.random() * width;
            s.y = height + Math.random() * 20;
            s.life = 0;
            s.vy = -(Math.random() * 3 + 1.8);
          }
        });

        ctx.restore();
      }

      // ==========================================
      // 2. WATER: FLUID CAUSTICS & LIQUID WAVES
      // ==========================================
      else if (type === 'flood') {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        // Deep aquatic gradient base
        const waterGrad = ctx.createLinearGradient(0, height, 0, 0);
        waterGrad.addColorStop(0, 'rgba(0, 160, 220, 0.28)');
        waterGrad.addColorStop(0.5, 'rgba(0, 80, 160, 0.15)');
        waterGrad.addColorStop(1, 'rgba(0, 20, 50, 0)');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, 0, width, height);

        // 3 Layered sine waves with light caustics
        const waveLayers = [
          { speed: 1.8, freq: 0.018, amp: 18, color: 'rgba(22, 217, 245, 0.35)', yOffset: 0.35 },
          { speed: 2.4, freq: 0.025, amp: 14, color: 'rgba(0, 229, 255, 0.45)', yOffset: 0.55 },
          { speed: 1.2, freq: 0.014, amp: 22, color: 'rgba(0, 140, 255, 0.30)', yOffset: 0.75 },
        ];

        waveLayers.forEach((w) => {
          ctx.beginPath();
          const baseY = height * w.yOffset;
          ctx.moveTo(0, height);

          for (let x = 0; x <= width; x += 4) {
            const y =
              baseY +
              Math.sin(x * w.freq + time * w.speed) * w.amp +
              noise2D(x * 0.02, time) * 6;
            ctx.lineTo(x, y);
          }

          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = w.color;
          ctx.fill();
        });

        // Floating water bubbles with reflective light highlights
        for (let b = 0; b < 16; b++) {
          const bubbleX = (Math.sin(b * 3 + time * 0.8) * 0.5 + 0.5) * width;
          const bubbleY = (height - ((time * 45 + b * 25) % (height + 30)));
          const bSize = (b % 4) + 2.5;

          ctx.beginPath();
          ctx.arc(bubbleX, bubbleY, bSize, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(160, 245, 255, 0.7)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Highlight dot
          ctx.beginPath();
          ctx.arc(bubbleX - bSize * 0.3, bubbleY - bSize * 0.3, bSize * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.fill();
        }

        ctx.restore();
      }

      // ==========================================
      // 3. ATTACK: CRACKLING FORCEFIELD & SHIELD
      // ==========================================
      else if (type === 'attack') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Hexagonal energy grid
        const hexSize = 24;
        const hexCols = Math.ceil(width / (hexSize * 1.5)) + 1;
        const hexRows = Math.ceil(height / (hexSize * 0.866)) + 1;

        ctx.strokeStyle = 'rgba(155, 92, 255, 0.22)';
        ctx.lineWidth = 1;

        for (let r = 0; r < hexRows; r++) {
          for (let c = 0; c < hexCols; c++) {
            const cx = c * hexSize * 1.5;
            const cy = r * hexSize * 1.732 + (c % 2 ? hexSize * 0.866 : 0);
            const distCenter = Math.hypot(cx - width / 2, cy - height / 2);
            const pulse = Math.sin(distCenter * 0.05 - time * 4);

            if (pulse > 0.5 || isHovered || isSelected) {
              ctx.beginPath();
              for (let a = 0; a < 6; a++) {
                const angle = (a * Math.PI) / 3;
                const hx = cx + Math.cos(angle) * (hexSize * 0.6);
                const hy = cy + Math.sin(angle) * (hexSize * 0.6);
                if (a === 0) ctx.moveTo(hx, hy);
                else ctx.lineTo(hx, hy);
              }
              ctx.closePath();
              ctx.fillStyle = `rgba(155, 92, 255, ${Math.max(0.04, pulse * 0.22)})`;
              ctx.fill();
              ctx.stroke();
            }
          }
        }

        // Crackling lightning arc
        lightningTimer++;
        if (lightningTimer > 25 && (isHovered || isSelected)) {
          lightningTimer = 0;
          let lx = Math.random() * width;
          let ly = 0;
          const points = [{ x: lx, y: ly }];
          while (ly < height) {
            lx += (Math.random() - 0.5) * 45;
            ly += Math.random() * 25 + 10;
            points.push({ x: lx, y: ly });
          }
          lightningBolts = points;
        }

        if (lightningBolts.length > 1) {
          ctx.beginPath();
          ctx.moveTo(lightningBolts[0].x, lightningBolts[0].y);
          for (let p = 1; p < lightningBolts.length; p++) {
            ctx.lineTo(lightningBolts[p].x, lightningBolts[p].y);
          }
          ctx.strokeStyle = 'rgba(215, 180, 255, 0.8)';
          ctx.lineWidth = 1.8;
          ctx.shadowColor = '#B37DFF';
          ctx.shadowBlur = 14;
          ctx.stroke();
        }

        ctx.restore();
      }

      // ==========================================
      // 4. MEDICAL: VITALITY PULSE & BIOLUMINESCENCE
      // ==========================================
      else if (type === 'medical') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Heartbeat ECG line across card
        ctx.beginPath();
        const midY = height * 0.65;
        ctx.moveTo(0, midY);

        for (let x = 0; x <= width; x += 3) {
          const beatPos = (time * 120) % (width + 100) - 50;
          const dist = Math.abs(x - beatPos);
          let spike = 0;

          if (dist < 30) {
            spike = Math.sin((x - beatPos) * 0.2) * 28;
          }

          const y = midY - spike;
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = 'rgba(50, 201, 138, 0.7)';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#32C98A';
        ctx.shadowBlur = 12;
        ctx.stroke();

        // Floating bioluminescent spores
        for (let s = 0; s < 20; s++) {
          const sx = (noise2D(s * 10, time * 0.5) * 0.5 + 0.5) * width;
          const sy = (noise3D(s * 5, 0, time * 0.5) * 0.5 + 0.5) * height;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.sin(time * 3 + s) * 2 + 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 255, 170, 0.8)';
          ctx.shadowColor = '#00FF9D';
          ctx.shadowBlur = 15;
          ctx.fill();
        }

        ctx.restore();
      }

      // ==========================================
      // 5. TECH: QUANTUM CIRCUIT & LASER SCANNER
      // ==========================================
      else {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Laser scan line
        const scanY = (time * 70) % height;
        const scanGrad = ctx.createLinearGradient(0, scanY - 20, 0, scanY + 5);
        scanGrad.addColorStop(0, 'rgba(22, 217, 245, 0)');
        scanGrad.addColorStop(1, 'rgba(22, 217, 245, 0.4)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 20, width, 25);

        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(width, scanY);
        ctx.strokeStyle = '#00FFFF';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#00FFFF';
        ctx.shadowBlur = 12;
        ctx.stroke();

        // Digital matrix circuit streams
        for (let i = 0; i < 8; i++) {
          const cx = ((i * 42 + 20) % width);
          const cy = (time * (60 + i * 20)) % height;
          ctx.fillStyle = '#16D9F5';
          ctx.shadowColor = '#16D9F5';
          ctx.shadowBlur = 8;
          ctx.fillRect(cx, cy, 2, 8);
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [type, isHovered, isSelected]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full rounded-2xl transition-opacity duration-300 ${
        isHovered || isSelected ? 'opacity-100' : 'opacity-35'
      } ${className}`}
      aria-hidden="true"
    />
  );
}
