'use client';

import { useEffect, useRef } from 'react';

export default function AnimatedGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;

    // Generate points on a sphere (Fibonacci lattice)
    const points: { x: number; y: number; z: number }[] = [];
    const count = 120;
    
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      points.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
      });
    }

    let angleY = 0;
    let angleX = 0.3; // slight tilt

    const render = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, width, height);

      const r = Math.min(width, height) * 0.42; // Sphere radius
      const cx = width / 2;
      const cy = height / 2;

      // Project and draw points
      points.forEach((point) => {
        // Rotate around Y axis
        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);
        const x1 = point.x * cosY - point.z * sinY;
        const z1 = point.x * sinY + point.z * cosY;

        // Rotate around X axis (tilt)
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);
        const y2 = point.y * cosX - z1 * sinX;
        const z2 = point.y * sinX + z1 * cosX;

        // Perspective projection
        // Camera is at distance d
        const d = 2.4;
        const scale = 1 / (d - z2); // scale factor based on depth
        const px = cx + x1 * r * scale;
        const py = cy + y2 * r * scale;

        // Draw dot
        const alpha = (z2 + 1) / 2; // Front is bright, back is faded
        ctx.beginPath();
        if (z2 > 0) {
          ctx.shadowBlur = 6;
          ctx.shadowColor = '#38bdf8';
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.arc(px, py, Math.max(1, 2.5 * scale), 0, 2 * Math.PI);
        ctx.fillStyle = `rgba(2, 132, 199, ${alpha * 0.65})`;
        ctx.fill();
      });

      // Update rotation angle
      angleY += 0.0025;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Handle container resize
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="relative w-full h-[380px] flex items-center justify-center">
      <canvas ref={canvasRef} className="w-full h-full max-w-[400px] max-h-[400px] block" />
    </div>
  );
}
