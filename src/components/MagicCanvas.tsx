"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  type: "heart" | "sparkle" | "firework" | "star";
  swaySpeed?: number;
  swayAmount?: number;
  swayOffset?: number;
  rotation?: number;
  rotationSpeed?: number;
}

export default function MagicCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Track mouse position to emit sparkles
    let lastMouseX = 0;
    let lastMouseY = 0;
    let mouseActive = false;

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      mouseActive = true;
      
      // Calculate distance moved
      const dx = clientX - lastMouseX;
      const dy = clientY - lastMouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 5) {
        // Emit sparkle
        particles.push({
          x: clientX,
          y: clientY,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          size: Math.random() * 3 + 2,
          color: `hsl(${Math.random() * 60 + 320}, 90%, 75%)`, // Pink/purple
          alpha: 1,
          decay: Math.random() * 0.02 + 0.015,
          type: "sparkle",
        });
        lastMouseX = clientX;
        lastMouseY = clientY;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Helper to draw a heart shape
    const drawHeart = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number,
      rotation: number = 0
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.globalAlpha = alpha;
      context.beginPath();
      context.moveTo(0, -size / 4);
      // Top left curve
      context.bezierCurveTo(-size / 2, -size, -size, -size / 3, 0, size);
      // Top right curve
      context.bezierCurveTo(size, -size / 3, size / 2, -size, 0, -size / 4);
      context.closePath();
      context.fillStyle = color;
      context.fill();
      context.restore();
    };

    // Helper to draw a star shape
    const drawStar = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number
    ) => {
      context.save();
      context.globalAlpha = alpha;
      context.beginPath();
      for (let i = 0; i < 5; i++) {
        context.lineTo(
          x + size * Math.cos(((18 + i * 72) * Math.PI) / 180),
          y - size * Math.sin(((18 + i * 72) * Math.PI) / 180)
        );
        context.lineTo(
          x + (size / 2) * Math.cos(((54 + i * 72) * Math.PI) / 180),
          y - (size / 2) * Math.sin(((54 + i * 72) * Math.PI) / 180)
        );
      }
      context.closePath();
      context.fillStyle = color;
      context.fill();
      context.restore();
    };

    // Spawn floating background hearts periodically
    const spawnHeartTimer = setInterval(() => {
      if (particles.filter((p) => p.type === "heart").length < 25) {
        particles.push({
          x: Math.random() * width,
          y: height + 20,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -(Math.random() * 1.2 + 0.6),
          size: Math.random() * 12 + 8,
          color: `hsl(${Math.random() * 40 + 330}, 85%, ${Math.random() * 15 + 65}%)`,
          alpha: Math.random() * 0.4 + 0.3,
          decay: Math.random() * 0.003 + 0.001,
          type: "heart",
          swaySpeed: Math.random() * 0.02 + 0.01,
          swayAmount: Math.random() * 2 + 1.5,
          swayOffset: Math.random() * Math.PI * 2,
          rotation: (Math.random() - 0.5) * 0.4,
          rotationSpeed: (Math.random() - 0.5) * 0.01,
        });
      }
    }, 600);

    // Global event listener to trigger fireworks
    const triggerFireworks = (e: CustomEvent | Event) => {
      const customEvent = e as CustomEvent;
      const originX = customEvent.detail?.x ?? width / 2;
      const originY = customEvent.detail?.y ?? height / 3;

      // Spawn fireworks particles
      const colors = ["#f472b6", "#a78bfa", "#fbbf24", "#34d399", "#60a5fa", "#f43f5e"];
      for (let i = 0; i < 80; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 4 + 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          decay: Math.random() * 0.015 + 0.01,
          type: "firework",
        });
      }
    };

    window.addEventListener("trigger-fireworks", triggerFireworks);

    // Global event listener to trigger a burst of hearts
    const triggerHeartShower = (e: CustomEvent | Event) => {
      const customEvent = e as CustomEvent;
      const originX = customEvent.detail?.x ?? width / 2;
      const originY = customEvent.detail?.y ?? height / 2;

      for (let i = 0; i < 35; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1.5;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: Math.random() * 10 + 6,
          color: `hsl(${Math.random() * 40 + 325}, 90%, ${Math.random() * 20 + 60}%)`,
          alpha: 1.0,
          decay: Math.random() * 0.015 + 0.01,
          type: "heart",
          swaySpeed: Math.random() * 0.02 + 0.01,
          swayAmount: Math.random() * 3 + 1,
          swayOffset: Math.random() * Math.PI * 2,
          rotation: (Math.random() - 0.5) * 0.5,
          rotationSpeed: (Math.random() - 0.5) * 0.02,
        });
      }
    };

    window.addEventListener("trigger-heart-shower", triggerHeartShower);

    // Animation Loop
    const loop = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw background stars
      if (Math.random() < 0.1 && particles.filter((p) => p.type === "star").length < 40) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          size: Math.random() * 2 + 1,
          color: "#fbbf24",
          alpha: Math.random() * 0.3 + 0.2,
          decay: Math.random() * 0.005 + 0.002,
          type: "star",
          swaySpeed: Math.random() * 0.05 + 0.02,
        });
      }

      particles.forEach((p, idx) => {
        // Update physics
        p.x += p.vx;
        p.y += p.vy;

        if (p.type === "heart" && p.swaySpeed && p.swayAmount && p.swayOffset !== undefined) {
          p.swayOffset += p.swaySpeed;
          p.x += Math.sin(p.swayOffset) * 0.4;
          if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
            p.rotation += p.rotationSpeed;
          }
        }

        if (p.type === "firework") {
          p.vy += 0.06; // Gravity effect for firework sparks
        }

        // Decay alpha
        p.alpha -= p.decay;

        // Draw particle
        if (p.alpha <= 0 || p.x < -50 || p.x > width + 50 || p.y < -50) {
          particles.splice(idx, 1);
          return;
        }

        if (p.type === "heart") {
          drawHeart(ctx, p.x, p.y, p.size, p.color, p.alpha, p.rotation);
        } else if (p.type === "star") {
          drawStar(ctx, p.x, p.y, p.size, p.color, p.alpha);
        } else {
          // Circle for sparks and fireworks
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = p.type === "firework" ? 10 : 4;
          ctx.shadowColor = p.color;
          ctx.fill();
          ctx.restore();
        }
      });

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      clearInterval(spawnHeartTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("trigger-fireworks", triggerFireworks);
      window.removeEventListener("trigger-heart-shower", triggerHeartShower);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-10 w-full h-full"
    />
  );
}
