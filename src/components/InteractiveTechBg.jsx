import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 139, g: 92, b: 246 };
};

const InteractiveTechBg = () => {
  const canvasRef = useRef(null);
  const { theme, accentConfig } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    let ripples = [];
    const mouse = { x: null, y: null, radius: 185 };

    const rgb1 = hexToRgb(accentConfig.primary);
    const rgb2 = hexToRgb(accentConfig.secondary);
    const rgb3 = hexToRgb(accentConfig.pink);
    const isDark = theme === 'dark';

    const resizeCanvas = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 1.9 + 0.8;
        this.pulsePhase = Math.random() * Math.PI * 2;
        const pick = Math.random();
        this.colorType = pick < 0.45 ? rgb1 : pick < 0.82 ? rgb2 : rgb3;
      }

      draw(time) {
        const pulse = 0.65 + 0.35 * Math.sin(time * 0.0022 + this.pulsePhase);
        const alpha = (isDark ? 0.78 : 0.48) * pulse;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * (0.9 + pulse * 0.25), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.colorType.r}, ${this.colorType.g}, ${this.colorType.b}, ${alpha})`;
        ctx.fill();
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
        if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius && dist > 1) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x += dx * force * 0.014;
            this.y += dy * force * 0.014;
          }
        }
      }
    }

    const initParticles = () => {
      particles = [];
      const particleCount = Math.min(95, Math.floor((canvas.width * canvas.height) / 14500));
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(Math.random() * canvas.width, Math.random() * canvas.height));
      }
    };

    const drawLines = () => {
      const maxDistance = 135;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const alpha = (1 - dist / maxDistance) * (isDark ? 0.22 : 0.13);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${rgb1.r}, ${rgb1.g}, ${rgb1.b}, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const alpha = (1 - dist / mouse.radius) * (isDark ? 0.38 : 0.24);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${rgb2.r}, ${rgb2.g}, ${rgb2.b}, ${alpha})`;
            ctx.lineWidth = 1.05;
            ctx.stroke();
          }
        }
      }
    };

    const drawRipples = () => {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 3.5;
        r.alpha *= 0.955;

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb1.r}, ${rgb1.g}, ${rgb1.b}, ${r.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        if (r.alpha < 0.02 || r.radius > 220) {
          ripples.splice(i, 1);
        }
      }
    };

    const animate = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle cursor radial aura on canvas
      if (mouse.x !== null && mouse.y !== null) {
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, mouse.radius);
        grad.addColorStop(0, `rgba(${rgb1.r}, ${rgb1.g}, ${rgb1.b}, ${isDark ? 0.16 : 0.09})`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, mouse.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw(time);
      }
      drawLines();
      drawRipples();
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const handleClick = (e) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        alpha: isDark ? 0.55 : 0.35,
      });
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('click', handleClick);

    resizeCanvas();
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, accentConfig]);

  return (
    <div className="interactive-bg-wrapper" aria-hidden="true">
      {/* Animated Aurora Gradient Mesh Orbs */}
      <div
        className="aurora-orb aurora-orb-1"
        style={{ background: `radial-gradient(circle, ${accentConfig.primary}, transparent 70%)` }}
      />
      <div
        className="aurora-orb aurora-orb-2"
        style={{ background: `radial-gradient(circle, ${accentConfig.secondary}, transparent 70%)` }}
      />
      <div
        className="aurora-orb aurora-orb-3"
        style={{ background: `radial-gradient(circle, ${accentConfig.pink}, transparent 70%)` }}
      />
      <div className="tech-grid-overlay" />
      <canvas ref={canvasRef} className="interactive-bg-canvas" />
    </div>
  );
};

export default InteractiveTechBg;
