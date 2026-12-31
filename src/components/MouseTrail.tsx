import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  color: string;
  vx: number;
  vy: number;
  alpha: number;
}

const TWO_PI = Math.PI * 2;
const PULL_RADIUS = 140;
const PULL_RADIUS_SQ = PULL_RADIUS * PULL_RADIUS;
const OFF_SCREEN = -10000;
const WRAP_MARGIN = 30;

export default function MouseTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let stars: Star[] = [];
    let animationFrameId: number | null = null;
    let resizeTimeout: ReturnType<typeof setTimeout> | undefined;
    let lastTime = 0;
    let forceRender = false;

    let clientMouseX = OFF_SCREEN;
    let clientMouseY = OFF_SCREEN;

    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;
    let lastScrollY = window.scrollY;

    const initStars = () => {
      stars = [];
      const numStars = viewWidth < 768 ? 110 : 220;

      for (let i = 0; i < numStars; i++) {
        const x = Math.random() * viewWidth;
        const y = Math.random() * viewHeight;
        stars.push({
          x,
          y,
          baseX: x,
          baseY: y,
          size: Math.random() * 1.4 + 0.6,
          color: `hsl(${200 + Math.random() * 55}, ${75 + Math.random() * 25}%, ${75 + Math.random() * 25}%)`,
          vx: 0,
          vy: 0,
          alpha: 0.35 + Math.random() * 0.5,
        });
      }
    };

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      lastTime = 0;
    };

    const requestNextFrame = (force = false) => {
      if (force) forceRender = true;
      if (document.hidden || reducedMotionQuery.matches || animationFrameId !== null) {
        return;
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    const resize = () => {
      if (reducedMotionQuery.matches) return;

      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const widthChanged = nextWidth !== viewWidth;
      const heightJump = Math.abs(nextHeight - viewHeight);

      viewWidth = nextWidth;
      viewHeight = nextHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewWidth * dpr);
      canvas.height = Math.floor(viewHeight * dpr);
      canvas.style.width = `${viewWidth}px`;
      canvas.style.height = `${viewHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (stars.length === 0 || widthChanged || heightJump >= 160) {
        initStars();
      }

      lastScrollY = window.scrollY;
      requestNextFrame(true);
    };

    const animate = (now: number) => {
      animationFrameId = null;
      if (document.hidden || reducedMotionQuery.matches) return;

      const rawDt = lastTime === 0 ? 1 : (now - lastTime) / 16.6667;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.25), 3);
      const damping = Math.pow(0.86, dt);

      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      let hasMotion = forceRender || scrollDelta !== 0;
      forceRender = false;

      ctx.clearRect(0, 0, viewWidth, viewHeight);
      const span = viewHeight + WRAP_MARGIN * 2;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        if (scrollDelta !== 0) {
          star.y -= scrollDelta * 0.35;
          star.baseY -= scrollDelta * 0.35;

          if (star.y < -WRAP_MARGIN || star.y > viewHeight + WRAP_MARGIN) {
            const wrapped = (star.y + WRAP_MARGIN) % span;
            const nextY = (wrapped < 0 ? wrapped + span : wrapped) - WRAP_MARGIN;
            const shift = nextY - star.y;
            star.y = nextY;
            star.baseY += shift;
          }
        }

        const dx = clientMouseX - star.x;
        const dy = clientMouseY - star.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < PULL_RADIUS_SQ) {
          const dist = Math.sqrt(distSq);
          const force = (PULL_RADIUS - dist) / PULL_RADIUS;
          const easeForce = force * force;
          star.vx += dx * easeForce * 0.012 * dt;
          star.vy += dy * easeForce * 0.012 * dt;
          hasMotion = true;
        } else {
          star.vx += (star.baseX - star.x) * 0.04 * dt;
          star.vy += (star.baseY - star.y) * 0.04 * dt;
        }

        star.vx *= damping;
        star.vy *= damping;

        star.x += star.vx * dt;
        star.y += star.vy * dt;

        const speedSq = star.vx * star.vx + star.vy * star.vy;

        if (distSq >= PULL_RADIUS_SQ) {
          const baseDx = star.baseX - star.x;
          const baseDy = star.baseY - star.y;
          if (speedSq < 0.0004 && baseDx * baseDx + baseDy * baseDy < 0.01) {
            star.x = star.baseX;
            star.y = star.baseY;
            star.vx = 0;
            star.vy = 0;
          } else {
            hasMotion = true;
          }
        }

        const isExcited = speedSq > 0.08;

        ctx.beginPath();
        ctx.arc(star.x, star.y, isExcited ? star.size * 1.5 : star.size, 0, TWO_PI);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = isExcited ? 1 : star.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (hasMotion) {
        requestNextFrame();
      } else {
        lastTime = 0;
      }
    };

    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resize, 100);
    };

    const onMouseMove = (e: MouseEvent) => {
      clientMouseX = e.clientX;
      clientMouseY = e.clientY;
      requestNextFrame();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        clientMouseX = e.touches[0].clientX;
        clientMouseY = e.touches[0].clientY;
        requestNextFrame();
      }
    };

    const onPointerLeave = () => {
      if (clientMouseX === OFF_SCREEN && clientMouseY === OFF_SCREEN) return;
      clientMouseX = OFF_SCREEN;
      clientMouseY = OFF_SCREEN;
      requestNextFrame();
    };

    const onScroll = () => {
      requestNextFrame();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        lastTime = 0;
        requestNextFrame(true);
      }
    };

    const onReducedMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        ctx.clearRect(0, 0, viewWidth, viewHeight);
      } else {
        resize();
      }
    };

    if (!reducedMotionQuery.matches) {
      resize();
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onPointerLeave);
    window.addEventListener('touchcancel', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    reducedMotionQuery.addEventListener('change', onReducedMotionChange);

    return () => {
      stopLoop();
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('blur', onPointerLeave);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerLeave);
      window.removeEventListener('touchcancel', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}