import React, { useEffect, useRef } from 'react';
import { AnimationSetting } from '../../types/builder';

interface AmbientEffectsCanvasProps {
  animations: AnimationSetting[];
  globalEnabled: boolean;
  activeStageType?: string;
  confettiTrigger?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
  vr: number;
  kind: 'heart' | 'star' | 'balloon' | 'confetti' | 'mote';
  color: string;
  life?: number;
  maxLife?: number;
}

export const AmbientEffectsCanvas: React.FC<AmbientEffectsCanvasProps> = ({
  animations,
  globalEnabled,
  activeStageType,
  confettiTrigger = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastConfettiRef = useRef<number>(0);

  const getAnim = (key: AnimationSetting['animationKey']) =>
    animations.find((a) => a.animationKey === key);

  useEffect(() => {
    if (!globalEnabled) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const confettiAnim = getAnim('confetti');
    if (
      confettiTrigger > lastConfettiRef.current &&
      confettiAnim?.isEnabled &&
      !(confettiAnim.respectReducedMotion && prefersReduced)
    ) {
      lastConfettiRef.current = confettiTrigger;
      const canvas = canvasRef.current;
      if (canvas) {
        const count = Math.max(20, Math.round((confettiAnim.intensity / 100) * 90));
        const palette = [confettiAnim.color, '#fb7185', '#fde68a', '#f472b6', '#ffffff'];
        for (let i = 0; i < count; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
          const speed = (3 + Math.random() * 6.5) * confettiAnim.speed;
          particlesRef.current.push({
            x: canvas.width * (0.3 + Math.random() * 0.4),
            y: canvas.height * 0.48,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2,
            size: 5 + Math.random() * 5,
            alpha: 1,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.2,
            kind: 'confetti',
            color: palette[i % palette.length],
            life: 0,
            maxLife: Math.max(90, confettiAnim.duration * 55),
          });
        }
      }
    }
  }, [confettiTrigger, animations, globalEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!globalEnabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const heartsAnim = getAnim('floating_hearts');
    const starsAnim = getAnim('stars');
    const balloonsAnim = getAnim('floating_balloons');
    const motesAnim = getAnim('background_particles');

    const seedAmbient = () => {
      const next: Particle[] = particlesRef.current.filter((p) => p.kind === 'confetti');

      const canRun = (a?: AnimationSetting) =>
        Boolean(a?.isEnabled && !(a.respectReducedMotion && prefersReduced));

      if (canRun(heartsAnim) && heartsAnim) {
        const count = Math.max(4, Math.round((heartsAnim.intensity / 100) * 18));
        for (let i = 0; i < count; i++) {
          next.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.35 * heartsAnim.speed,
            vy: -(0.3 + Math.random() * 0.55) * heartsAnim.speed,
            size: 7 + Math.random() * 8,
            alpha: 0.18 + Math.random() * 0.3,
            rotation: (Math.random() - 0.5) * 0.4,
            vr: (Math.random() - 0.5) * 0.006,
            kind: 'heart',
            color: heartsAnim.color,
          });
        }
      }

      if (canRun(starsAnim) && starsAnim) {
        const count = Math.max(8, Math.round((starsAnim.intensity / 100) * 32));
        for (let i = 0; i < count; i++) {
          next.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * 0.75,
            vx: 0,
            vy: 0,
            size: 1.5 + Math.random() * 2,
            alpha: 0.2 + Math.random() * 0.6,
            rotation: Math.random() * Math.PI,
            vr: 0.02 * starsAnim.speed,
            kind: 'star',
            color: starsAnim.color,
          });
        }
      }

      if (canRun(motesAnim) && motesAnim) {
        const count = Math.max(6, Math.round((motesAnim.intensity / 100) * 20));
        for (let i = 0; i < count; i++) {
          next.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.25 * motesAnim.speed,
            vy: -(0.15 + Math.random() * 0.35) * motesAnim.speed,
            size: 2 + Math.random() * 4,
            alpha: 0.12 + Math.random() * 0.22,
            rotation: 0,
            vr: 0,
            kind: 'mote',
            color: motesAnim.color,
          });
        }
      }

      if (
        canRun(balloonsAnim) &&
        balloonsAnim &&
        (activeStageType === 'celebration' || activeStageType === 'final_surprise')
      ) {
        const count = Math.max(3, Math.round((balloonsAnim.intensity / 100) * 10));
        for (let i = 0; i < count; i++) {
          next.push({
            x: Math.random() * canvas.width,
            y: canvas.height + Math.random() * 240,
            vx: (Math.random() - 0.5) * 0.3 * balloonsAnim.speed,
            vy: -(0.55 + Math.random() * 0.6) * balloonsAnim.speed,
            size: 16 + Math.random() * 10,
            alpha: 0.45,
            rotation: (Math.random() - 0.5) * 0.15,
            vr: 0,
            kind: 'balloon',
            color: i % 2 === 0 ? balloonsAnim.color : '#fda4af',
          });
        }
      }

      particlesRef.current = next;
    };

    seedAmbient();

    let rafId = 0;
    const drawHeart = (x: number, y: number, size: number, rot: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.45, -s * 1.4, s * 0.65, 0, s * 1.35);
      ctx.bezierCurveTo(s * 1.4, s * 0.65, s, -s * 0.45, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    };

    const drawBalloon = (x: number, y: number, size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.72, size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, size);
      ctx.quadraticCurveTo(4, size + 16, -2, size + 32);
      ctx.stroke();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];

        if (p.kind === 'confetti') {
          p.vy += 0.12;
          p.vx *= 0.99;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.vr;
          p.life = (p.life || 0) + 1;
          const progress = p.life / (p.maxLife || 140);
          p.alpha = Math.max(0, 1 - progress);

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();

          if (p.life >= (p.maxLife || 140) || p.y > canvas.height + 40) {
            list.splice(i, 1);
          }
          continue;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;

        if (p.kind === 'star') {
          const twinkle = 0.25 + Math.abs(Math.sin(p.rotation)) * 0.65;
          ctx.save();
          ctx.globalAlpha = twinkle;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        if (p.y < -40) {
          p.y = canvas.height + 30;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -30) p.x = canvas.width + 20;
        if (p.x > canvas.width + 30) p.x = -20;

        if (p.kind === 'heart') {
          drawHeart(p.x, p.y, p.size, p.rotation, p.color, p.alpha);
        } else if (p.kind === 'balloon') {
          drawBalloon(p.x, p.y, p.size, p.color, p.alpha);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [animations, globalEnabled, activeStageType]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
};
