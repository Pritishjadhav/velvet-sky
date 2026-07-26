"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowDown, Heart, Star } from "lucide-react";
import confetti from "canvas-confetti";

interface HeroProps {
  onNext: () => void;
}

export default function Hero({ onNext }: HeroProps) {
  const [candlesBlown, setCandlesBlown] = useState([false, false, false]);
  const [allCandlesOut, setAllCandlesOut] = useState(false);
  const [showWishModal, setShowWishModal] = useState(false);

  // Background floating hearts
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number; size: number; delay: number; duration: number }[]>([]);
  // Background falling rose petals
  const [floatingPetals, setFloatingPetals] = useState<{ id: number; x: number; size: number; delay: number; duration: number }[]>([]);

  useEffect(() => {
    // Generate floating hearts
    const hearts = Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 16 + 10,
      delay: Math.random() * 6,
      duration: Math.random() * 6 + 8,
    }));
    setFloatingHearts(hearts);

    // Generate falling rose petals
    const petals = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 14 + 10,
      delay: Math.random() * 8,
      duration: Math.random() * 8 + 10,
    }));
    setFloatingPetals(petals);
  }, []);

  const handleBlowCandle = (index: number, e: React.MouseEvent) => {
    if (candlesBlown[index]) return;
    
    const nextState = [...candlesBlown];
    nextState[index] = true;
    setCandlesBlown(nextState);

    // Trigger local confetti explosion from click location
    confetti({
      particleCount: 30,
      spread: 45,
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
      colors: ["#fda4af", "#f43f5e", "#fbbf24"],
    });

    // Trigger canvas firework event
    window.dispatchEvent(
      new CustomEvent("trigger-fireworks", {
        detail: { x: e.clientX, y: e.clientY },
      })
    );

    // Check if all candles are blown
    if (nextState.every(c => c === true)) {
      setAllCandlesOut(true);
      setShowWishModal(true);

      // Trigger canvas heart shower
      window.dispatchEvent(new CustomEvent("trigger-heart-shower"));

      setTimeout(() => {
        // Massive screen-wide confetti explosion!
        confetti({
          particleCount: 160,
          spread: 85,
          origin: { y: 0.65 },
          colors: ["#fda4af", "#f472b6", "#a78bfa", "#fbbf24"],
        });
      }, 500);
    }
  };

  const startJourney = () => {
    // Trigger fireworks and confetti
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.8 },
      colors: ["#fda4af", "#a78bfa", "#fbbf24"],
    });

    // Go to next step after a tiny delay for visual effect
    setTimeout(onNext, 450);
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-4 overflow-hidden bg-gradient-to-b from-[#0a0516] via-[#150727] to-[#080311]">
      {/* Romantic glow blobs */}
      <div className="absolute top-[10%] left-[5%] w-72 h-72 rounded-full bg-pink-400/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[5%] w-80 h-80 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute top-[40%] right-[10%] w-64 h-64 rounded-full bg-fuchsia-400/10 blur-[80px] pointer-events-none" />

      {/* Fairy Lights Hanging at the top */}
      <div className="absolute top-0 left-0 right-0 h-20 overflow-hidden pointer-events-none opacity-80 z-20">
        <svg viewBox="0 0 1200 120" className="w-full h-full" preserveAspectRatio="none">
          <path d="M 0,20 Q 150,90 300,20 Q 450,90 600,20 Q 750,90 900,20 Q 1050,90 1200,20" fill="none" stroke="rgba(244, 114, 182, 0.2)" strokeWidth="1.5" />
          {/* Light bulbs along the string */}
          {[50, 150, 250, 350, 450, 550, 650, 750, 850, 950, 1050, 1150].map((cx, idx) => {
            const isGold = idx % 2 === 0;
            const color = isGold ? "#fbbf24" : "#ec4899";
            const cy = 20 + 55 * Math.sin((cx / 300) * Math.PI);
            return (
              <g key={idx}>
                <line x1={cx} y1={cy - 4} x2={cx} y2={cy} stroke="rgba(244, 114, 182, 0.4)" strokeWidth="1" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="5"
                  fill={color}
                  className="animate-pulse"
                  style={{
                    animationDuration: `${1.2 + (idx % 3) * 0.4}s`,
                    filter: `drop-shadow(0 0 5px ${color})`
                  }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Floating Cute Heart Balloons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Balloon 1 - Left */}
        <motion.div
          animate={{
            y: [0, -15, 0],
            rotate: [-2, 2, -2],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-24 left-[8%] flex flex-col items-center opacity-50 dark:opacity-30"
        >
          <div className="w-16 h-16 bg-gradient-to-br from-pink-300 to-pink-500 rounded-full shadow-lg relative flex items-center justify-center" style={{ borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%" }}>
            <Heart className="w-8 h-8 fill-white/30 text-white/40" />
            <div className="absolute bottom-[-4px] w-3 h-3 bg-pink-500 rotate-45" style={{ borderRadius: "0 0 2px 0" }} />
          </div>
          <svg width="20" height="120" className="opacity-60 overflow-visible">
            <path d="M10,0 Q 0,30 10,60 T 5,120" fill="none" stroke="#f472b6" strokeWidth="1.5" />
          </svg>
        </motion.div>

        {/* Balloon 2 - Right */}
        <motion.div
          animate={{
            y: [0, -20, 0],
            rotate: [2, -2, 2],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="absolute bottom-32 right-[8%] flex flex-col items-center opacity-50 dark:opacity-30"
        >
          <div className="w-18 h-18 bg-gradient-to-br from-purple-300 to-purple-500 rounded-full shadow-lg relative flex items-center justify-center" style={{ borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%" }}>
            <Heart className="w-9 h-9 fill-white/30 text-white/40" />
            <div className="absolute bottom-[-4px] w-3.5 h-3.5 bg-purple-500 rotate-45" style={{ borderRadius: "0 0 2px 0" }} />
          </div>
          <svg width="20" height="140" className="opacity-60 overflow-visible">
            <path d="M10,0 Q 20,35 10,70 T 15,140" fill="none" stroke="#c084fc" strokeWidth="1.5" />
          </svg>
        </motion.div>
      </div>

      {/* Floating Background Hearts (Rising) */}
      {floatingHearts.map((heart) => (
        <motion.div
          key={`heart-${heart.id}`}
          className="absolute text-pink-400/15 pointer-events-none select-none z-0"
          style={{
            left: `${heart.x}%`,
            bottom: `-${heart.size}px`,
            width: heart.size,
            height: heart.size,
          }}
          animate={{
            y: ["0vh", "-110vh"],
            x: ["0px", `${Math.sin(heart.id) * 30}px`, "0px"],
            rotate: [0, 360],
            opacity: [0, 0.6, 0.6, 0],
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      ))}

      {/* Falling Rose Petals */}
      {floatingPetals.map((petal) => (
        <motion.div
          key={`petal-${petal.id}`}
          className="absolute text-rose-400/20 pointer-events-none select-none z-0"
          style={{
            left: `${petal.x}%`,
            top: `-20px`,
            width: petal.size,
            height: petal.size,
          }}
          animate={{
            y: ["0vh", "105vh"],
            x: ["0px", `${Math.cos(petal.id) * 40}px`, `${Math.sin(petal.id) * 20}px`],
            rotate: [0, 720],
            opacity: [0, 0.6, 0.6, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12 2 C17 2 20 6 20 10 C20 15 15 20 12 22 C9 20 4 15 4 10 C4 6 7 2 12 2 Z" />
          </svg>
        </motion.div>
      ))}

      <div className="max-w-4xl w-full text-center relative z-10 flex flex-col items-center">
        {/* Sparkly Top Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="glass flex items-center gap-2 px-5 py-2 rounded-full border border-pink-300/20 text-xs font-bold text-pink-500 dark:text-pink-300 mb-8 shadow-md"
        >
          <Sparkles className="w-4 h-4 animate-spin text-pink-400" />
          <span className="tracking-widest uppercase">Celebrating Her Majesty Khushi</span>
        </motion.div>

        {/* Large Title */}
        <div className="relative mb-8">
          {/* Decorative left ornament */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="absolute left-[-60px] top-1/2 -translate-y-1/2 hidden lg:flex items-center gap-1.5 text-pink-400/40"
          >
            <Heart className="w-6 h-6 fill-current animate-pulse text-pink-400/60" />
            <Sparkles className="w-4 h-4 text-pink-400/60" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight"
          >
            <span className="text-gradient font-serif">Happy Birthday</span>
            <br />
            <span className="text-pink-500 dark:text-pink-400 font-serif relative inline-flex items-center justify-center gap-2">
              <motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                className="text-pink-300"
              >
                ✨
              </motion.span>
              Khushi
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                className="inline-block text-pink-500"
              >
                ❤️
              </motion.span>
              <span className="absolute -bottom-2 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-pink-400/60 to-transparent rounded-full" />
            </span>
          </motion.h1>

          {/* Decorative right ornament */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="absolute right-[-60px] top-1/2 -translate-y-1/2 hidden lg:flex items-center gap-1.5 text-pink-400/40"
          >
            <Sparkles className="w-4 h-4 text-pink-400/60" />
            <Heart className="w-6 h-6 fill-current animate-pulse text-pink-400/60" />
          </motion.div>
        </div>

        {/* Subtitle Card (Romantic quote style) */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="text-lg md:text-xl text-pink-900/80 dark:text-pink-200/80 max-w-2xl font-light mb-12 tracking-wide font-serif italic bg-pink-100/5 dark:bg-pink-950/20 px-8 py-4 rounded-3xl border border-pink-300/10 backdrop-blur-sm shadow-[0_4px_30px_rgba(0,0,0,0.1)] relative"
        >
          "To the sweetest soul who fills my heart with endless joy, and the brightest, most beautiful smile that lights up my entire world."
          <span className="absolute -top-3 left-6 text-2xl text-pink-400/30">“</span>
          <span className="absolute -bottom-6 right-6 text-2xl text-pink-400/30">”</span>
        </motion.p>

        {/* Interactive SVG Cake Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="relative mb-12 flex flex-col items-center select-none"
        >
          <span className="text-xs font-extrabold text-pink-500/80 dark:text-pink-300/80 mb-3 tracking-widest animate-pulse uppercase">
            {allCandlesOut ? "🎉 Wish Granted! 🎉" : "👉 Tap flames to blow out candles"}
          </span>

          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* The SVG Cake */}
            <svg viewBox="0 0 200 200" className="w-full h-full filter drop-shadow-[0_12px_24px_rgba(244,114,182,0.3)]">
              <defs>
                <linearGradient id="flameGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#ff4d4d" />
                  <stop offset="30%" stopColor="#ff9900" />
                  <stop offset="70%" stopColor="#ffcc00" />
                  <stop offset="100%" stopColor="#fffbeb" />
                </linearGradient>
                <linearGradient id="cakePlateGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fbcfe8" />
                  <stop offset="100%" stopColor="#f472b6" />
                </linearGradient>
                <linearGradient id="cakeLayer1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f472b6" />
                  <stop offset="100%" stopColor="#db2777" />
                </linearGradient>
                <linearGradient id="cakeLayer2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="100%" stopColor="#7e22ce" />
                </linearGradient>
                <filter id="flameGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Cake Stand & Plate */}
              <path d="M 30,170 Q 100,185 170,170 L 160,185 Q 100,195 40,185 Z" fill="#cbd5e1" />
              <rect x="92" y="165" width="16" height="20" fill="#94a3b8" />
              <ellipse cx="100" cy="165" rx="75" ry="12" fill="url(#cakePlateGrad)" />

              {/* Bottom Cake Layer */}
              <path d="M 40,120 L 40,155 Q 100,170 160,155 L 160,120 Z" fill="url(#cakeLayer1)" />
              <ellipse cx="100" cy="120" rx="60" ry="12" fill="#f472b6" />
              {/* Bottom Layer Cream Drips */}
              <path d="M 40,120 Q 50,135 60,120 Q 70,140 80,120 Q 90,138 100,120 Q 110,140 120,120 Q 130,135 140,120 Q 150,138 160,120 Q 160,125 160,120" fill="#ffffff" opacity="0.9" />

              {/* Top Cake Layer */}
              <path d="M 55,80 L 55,112 Q 100,125 145,112 L 145,80 Z" fill="url(#cakeLayer2)" />
              <ellipse cx="100" cy="80" rx="45" ry="10" fill="#c084fc" />
              {/* Top Layer Cream Drips */}
              <path d="M 55,80 Q 65,92 75,80 Q 85,95 95,80 Q 105,96 115,80 Q 125,93 135,80 Q 145,92 145,80" fill="#ffffff" opacity="0.9" />

              {/* Kawaii Cute Face on Top Layer */}
              <circle cx="86" cy="98" r="2.5" fill="#3b0764" />
              <circle cx="114" cy="98" r="2.5" fill="#3b0764" />
              <path d="M 97,100 Q 100,103 103,100" stroke="#3b0764" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <ellipse cx="81" cy="100" rx="3.5" ry="2" fill="#f472b6" />
              <ellipse cx="119" cy="100" rx="3.5" ry="2" fill="#f472b6" />

              {/* sprinkles on layers */}
              <path d="M 68,142 L 70,140 L 72,142 L 70,144 Z" fill="#fef08a" />
              <path d="M 132,142 L 134,140 L 136,142 L 134,144 Z" fill="#93c5fd" />
              <circle cx="100" cy="146" r="3.5" fill="#f472b6" />

              {/* Strawberries / Heart Toppings */}
              {/* Left strawberry */}
              <g transform="translate(70, 66) scale(0.55)">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#f43f5e" />
              </g>
              {/* Center strawberry */}
              <g transform="translate(93, 62) scale(0.65)">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#f43f5e" />
              </g>
              {/* Right strawberry */}
              <g transform="translate(116, 66) scale(0.55)">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#f43f5e" />
              </g>

              {/* Candles */}
              {/* Candle 1 (Left) */}
              <rect x="73" y="48" width="5" height="22" fill="#60a5fa" rx="1" />
              <line x1="73" y1="54" x2="78" y2="52" stroke="#ffffff" strokeWidth="1" />
              <line x1="73" y1="60" x2="78" y2="58" stroke="#ffffff" strokeWidth="1" />
              
              {/* Candle 2 (Center) */}
              <rect x="97" y="44" width="6" height="24" fill="#fb7185" rx="1" />
              <line x1="97" y1="50" x2="103" y2="48" stroke="#ffffff" strokeWidth="1" />
              <line x1="97" y1="57" x2="103" y2="55" stroke="#ffffff" strokeWidth="1" />
              
              {/* Candle 3 (Right) */}
              <rect x="122" y="48" width="5" height="22" fill="#34d399" rx="1" />
              <line x1="122" y1="54" x2="127" y2="52" stroke="#ffffff" strokeWidth="1" />
              <line x1="122" y1="60" x2="127" y2="58" stroke="#ffffff" strokeWidth="1" />

              {/* Candle Flame 1 */}
              {!candlesBlown[0] && (
                <path
                  d="M 75.5,48 C 71.5,43 71.5,35 75.5,28 C 79.5,35 79.5,43 75.5,48 Z"
                  fill="url(#flameGrad)"
                  filter="url(#flameGlow)"
                  onClick={(e) => handleBlowCandle(0, e)}
                  className="cursor-pointer origin-bottom hover:scale-125 transition-transform animate-flicker select-none"
                  style={{ transformOrigin: "75.5px 48px" }}
                />
              )}

              {/* Candle Flame 2 */}
              {!candlesBlown[1] && (
                <path
                  d="M 100,44 C 95,38 95,29 100,21 C 105,29 105,38 100,44 Z"
                  fill="url(#flameGrad)"
                  filter="url(#flameGlow)"
                  onClick={(e) => handleBlowCandle(1, e)}
                  className="cursor-pointer origin-bottom hover:scale-125 transition-transform animate-flicker select-none"
                  style={{ transformOrigin: "100px 44px", animationDelay: "0.2s" }}
                />
              )}

              {/* Candle Flame 3 */}
              {!candlesBlown[2] && (
                <path
                  d="M 124.5,48 C 120.5,43 120.5,35 124.5,28 C 128.5,35 128.5,43 124.5,48 Z"
                  fill="url(#flameGrad)"
                  filter="url(#flameGlow)"
                  onClick={(e) => handleBlowCandle(2, e)}
                  className="cursor-pointer origin-bottom hover:scale-125 transition-transform animate-flicker select-none"
                  style={{ transformOrigin: "124.5px 48px", animationDelay: "0.4s" }}
                />
              )}
            </svg>
          </div>

          {/* Interactive Wish Card Popup Modal */}
          <AnimatePresence>
            {showWishModal && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -15 }}
                transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
                className="absolute inset-0 z-30 flex items-center justify-center p-4"
              >
                <div className="glass bg-white/95 dark:bg-[#150729]/95 px-6 py-5 rounded-3xl border-2 border-pink-400/40 shadow-[0_15px_40px_rgba(244,114,182,0.45)] max-w-sm text-center relative overflow-hidden backdrop-blur-md">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-pink-400/10 rounded-full blur-xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-400/10 rounded-full blur-xl pointer-events-none" />
                  
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-10 h-10 bg-pink-100 dark:bg-pink-900/40 rounded-full flex items-center justify-center mx-auto mb-3"
                  >
                    <Heart className="w-5 h-5 text-pink-500 fill-pink-500" />
                  </motion.div>
                  
                  <h3 className="text-lg font-bold font-serif text-pink-700 dark:text-pink-300 mb-2">
                    A Birthday Wish for You ✨
                  </h3>
                  
                  <p className="text-xs md:text-sm leading-relaxed text-pink-950 dark:text-pink-100 font-medium italic">
                    "May your day be as sweet as your laugh, your year filled with infinite happiness, and your heart always know how deeply loved you are. You deserve the absolute world! Happy Birthday! ❤️"
                  </p>
                  
                  <button
                    onClick={() => setShowWishModal(false)}
                    className="mt-4 px-6 py-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full text-xs font-bold tracking-wider cursor-pointer shadow-[0_2px_10px_rgba(244,114,182,0.3)] transition-transform active:scale-95"
                  >
                    Close Message
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Action Button & Scroll Guide */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="flex flex-col items-center gap-4"
        >
          <motion.button
            onClick={startJourney}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="group px-10 py-4 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white rounded-full font-bold tracking-wider shadow-[0_0_25px_rgba(236,72,153,0.4)] hover:shadow-[0_0_40px_rgba(236,72,153,0.7)] cursor-pointer transition-all flex items-center gap-3 relative overflow-hidden text-sm md:text-base border border-pink-300/30"
          >
            {/* Shimmer */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              style={{ skewX: -20 }}
            />
            <span className="relative z-10">Start the Birthday Journey</span>
            <Heart className="w-4 h-4 fill-white text-white animate-pulse relative z-10 group-hover:scale-125 transition-transform" />
          </motion.button>

        </motion.div>
      </div>
    </section>
  );
}
