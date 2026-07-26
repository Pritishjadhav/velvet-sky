"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Heart, Gift } from "lucide-react";
import confetti from "canvas-confetti";

interface GrandCelebrationProps {
  onReset: () => void;
}

export default function GrandCelebration({ onReset }: GrandCelebrationProps) {
  const [particles, setParticles] = useState<{ id: number; emoji: string; tx: number; ty: number; delay: number; scale: number; rotate: number }[]>([]);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; x: number; size: number; delay: number; duration: number; emoji: string }[]>([]);

  // 3D Tilt Card effect states
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const EXPLOSION_EMOJIS = ["❤️", "💖", "💕", "💝", "👑", "🌹", "🎈", "🎁", "✨", "🥰", "🌸", "🎉", "🎀", "🧸", "💓", "💘"];

  useEffect(() => {
    const emojisList = ["❤️", "💖", "💕", "💝", "🌸", "🥰", "😍", "🧸", "✨", "💓", "💘"];
    setFloatingEmojis(
      Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 10 + 16,
        delay: Math.random() * 5,
        duration: Math.random() * 6 + 9, // slightly slower for smoother rendering
        emoji: emojisList[i % emojisList.length],
      }))
    );
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLParagraphElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;
    
    // Max 10 degrees tilt
    const rX = -(mouseY / height) * 12;
    const rY = (mouseX / width) * 12;
    
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const triggerMassiveCelebration = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - (rect.left + rect.width / 2);
    const clickY = e.clientY - (rect.top + rect.height / 2);

    const newParticles = Array.from({ length: 48 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 260 + 120;
      return {
        id: Date.now() + i,
        emoji: EXPLOSION_EMOJIS[i % EXPLOSION_EMOJIS.length],
        tx: clickX + Math.cos(angle) * distance,
        ty: clickY + Math.sin(angle) * distance,
        delay: Math.random() * 0.15,
        scale: Math.random() * 0.7 + 0.8,
        rotate: Math.random() * 360 + 180,
      };
    });
    setParticles(newParticles);

    setTimeout(() => {
      setParticles([]);
    }, 2800);

    // Left side confetti shower
    confetti({
      particleCount: 100,
      angle: 60,
      spread: 65,
      origin: { x: 0, y: 0.65 },
      colors: ["#fda4af", "#f472b6", "#fbbf24", "#a78bfa", "#f43f5e"],
    });

    // Right side confetti shower
    confetti({
      particleCount: 100,
      angle: 120,
      spread: 65,
      origin: { x: 1, y: 0.65 },
      colors: ["#fda4af", "#f472b6", "#fbbf24", "#a78bfa", "#f43f5e"],
    });

    // Random star sparkles explosion
    const duration = 3.5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 35, spread: 360, ticks: 70, zIndex: 40 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.4), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.6, 0.9), y: Math.random() - 0.2 } });
    }, 250);

    window.dispatchEvent(
      new CustomEvent("trigger-fireworks", {
        detail: { x: e.clientX, y: e.clientY },
      })
    );
    window.dispatchEvent(new CustomEvent("trigger-heart-shower"));
  };

  return (
    <section className="relative py-28 px-4 overflow-hidden bg-gradient-to-b from-[#0a0518] via-[#150727] to-[#080311] flex flex-col items-center justify-center min-h-[85vh]">
      {/* Background glowing blobs */}
      <div className="absolute inset-x-0 bottom-0 top-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute bottom-20 left-[20%] w-80 h-80 bg-pink-500 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute top-20 right-[20%] w-80 h-80 bg-purple-600 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Floating Emojis in background */}
      {floatingEmojis.map((item) => (
        <motion.div
          key={`emoji-${item.id}`}
          className="absolute pointer-events-none select-none z-0"
          style={{
            left: `${item.x}%`,
            bottom: `-${item.size}px`,
            fontSize: `${item.size}px`,
          }}
          animate={{
            y: ["0vh", "-110vh"],
            x: ["0px", `${Math.sin(item.id) * 30}px`, "0px"],
            rotate: [0, 360 * (item.id % 2 === 0 ? 1 : -1)],
            opacity: [0, 0.7, 0.7, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {item.emoji}
        </motion.div>
      ))}

      <div className="max-w-3xl w-full text-center relative z-10 flex flex-col items-center">
        {/* Top sash/badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass flex items-center gap-2 px-5 py-2 rounded-full border border-pink-300/20 text-xs font-bold text-pink-500 mb-8 shadow-md"
        >
          <Sparkles className="w-4 h-4 animate-pulse text-pink-400" />
          <span className="tracking-widest uppercase">The Grand Finale</span>
        </motion.div>

        {/* Beating Heart center logo with pulsing sonar wave rings */}
        <div className="relative mb-8 flex items-center justify-center cursor-pointer select-none">
          <motion.div
            animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut" }}
            className="absolute w-20 h-20 rounded-full border-2 border-pink-500/40 pointer-events-none"
          />
          <motion.div
            animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut", delay: 0.7 }}
            className="absolute w-20 h-20 rounded-full border-2 border-pink-400/30 pointer-events-none"
          />
          <motion.div
            animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut", delay: 1.4 }}
            className="absolute w-20 h-20 rounded-full border-2 border-purple-500/20 pointer-events-none"
          />

          <motion.div
            whileHover={{ scale: 1.15 }}
            transition={{ type: "spring", stiffness: 100 }}
            animate={{ scale: [1, 1.08, 1] }}
            className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-pink-500/20 to-purple-500/15 border-2 border-pink-400/45 flex items-center justify-center text-pink-500 shadow-[0_0_25px_rgba(244,114,182,0.4)] z-10"
          >
            <Heart className="w-10 h-10 fill-pink-500 text-pink-500 animate-pulse" />
          </motion.div>
        </div>

        {/* Animated Celebration Title */}
        <motion.h2
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 70 }}
          className="text-4xl md:text-6xl font-extrabold font-serif mb-6 leading-tight select-none"
        >
          Let's Celebrate <br />
          <span className="text-gradient relative inline-flex items-center gap-2">
            Khushi
            <motion.span
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ repeat: Infinity, duration: 1.4 }}
              className="inline-block text-pink-500"
            >
              ❤️
            </motion.span>
          </span>
        </motion.h2>

        {/* Closing Quote Card with 3D MouseMove Tilt Effect */}
        <motion.p
          style={{
            rotateX: rotateX,
            rotateY: rotateY,
            transformStyle: "preserve-3d",
            perspective: 1000,
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          className="text-lg md:text-xl text-pink-900/80 dark:text-pink-200/90 font-light max-w-xl mb-12 italic leading-relaxed bg-pink-100/5 dark:bg-pink-950/20 px-8 py-6 rounded-3xl border border-pink-300/15 backdrop-blur-md shadow-[0_10px_35px_rgba(0,0,0,0.15)] relative cursor-grab select-none transition-shadow hover:shadow-[0_15px_45px_rgba(244,114,182,0.18)]"
        >
          "You are the brightest star in my sky, inspiring me with your grace, intelligence, and smile. Have the most wonderful birthday celebration today!"
          <span className="absolute -top-3 left-6 text-2xl text-pink-400/30">“</span>
          <span className="absolute -bottom-6 right-6 text-2xl text-pink-400/30">”</span>
        </motion.p>

        {/* Grand Celebrate Button */}
        <div className="relative">
          {/* Crazy Celebration Particle Explosion overlay container */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <AnimatePresence>
              {particles.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0, x: 0, y: 0, rotate: 0 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    scale: p.scale,
                    x: p.tx,
                    y: p.ty,
                    rotate: p.rotate,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 2.2,
                    delay: p.delay,
                    ease: [0.1, 0.8, 0.3, 1],
                  }}
                  className="absolute select-none text-3xl md:text-4xl"
                >
                  {p.emoji}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={triggerMassiveCelebration}
            className="group px-12 py-5 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white rounded-full font-bold tracking-widest shadow-[0_0_30px_rgba(236,72,153,0.4)] hover:shadow-[0_0_45px_rgba(236,72,153,0.75)] cursor-pointer transition-all flex items-center gap-3 relative overflow-hidden text-sm md:text-base border border-pink-300/30"
          >
            {/* Shimmer */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
              style={{ skewX: -20 }}
            />
            
            <Sparkles className="w-5 h-5 animate-spin relative z-10 text-white" />
            <span className="relative z-10">CELEBRATE NOW!</span>
            <Gift className="w-5 h-5 relative z-10 group-hover:scale-125 transition-transform" />
          </motion.button>
        </div>

        {/* Start Over Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReset}
            className="text-xs font-bold uppercase tracking-widest text-pink-500 hover:text-pink-600 transition-colors flex items-center gap-1.5 cursor-pointer bg-pink-500/5 hover:bg-pink-500/10 px-5 py-2.5 rounded-full border border-pink-500/10 shadow-sm"
          >
            💖 Relive the Journey
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
