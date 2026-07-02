'use client';

import { useEffect } from 'react';

export function AmbientMotion() {
  useEffect(() => {
    const root = document.documentElement;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const updateScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      root.style.setProperty('--scroll-progress', progress.toFixed(4));
    };

    const updateMouse = (event: MouseEvent) => {
      const x = event.clientX / window.innerWidth;
      const y = event.clientY / window.innerHeight;
      targetX = (x - 0.5) * 2;
      targetY = (y - 0.5) * 2;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.07;
      currentY += (targetY - currentY) * 0.07;

      root.style.setProperty('--cursor-drift-x', currentX.toFixed(4));
      root.style.setProperty('--cursor-drift-y', currentY.toFixed(4));
      rafId = window.requestAnimationFrame(animate);
    };

    updateScroll();
    animate();

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('mousemove', updateMouse, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('mousemove', updateMouse);
    };
  }, []);

  return (
    <div aria-hidden className="ky-ambient-layer">
      <div className="ky-grid-flow" />
      <div className="ky-wave ky-wave-a" />
      <div className="ky-wave ky-wave-b" />
      <div className="ky-orb ky-orb-a" />
      <div className="ky-orb ky-orb-b" />
      <div className="ky-scanline" />
    </div>
  );
}
