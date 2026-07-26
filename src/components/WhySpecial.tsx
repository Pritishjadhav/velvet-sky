"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles, Smile, Star, Wand2 } from "lucide-react";

interface Quality {
  name: string;
  description: string;
  detailedText: string;
  icon: any;
  color: string;
  emoji: string;
}

const QUALITIES: Quality[] = [
  {
    name: "Special",
    description: "Unique & Cherished",
    detailedText: "You occupy a space in my heart that belongs to no one else. Your presence makes normal moments feel magical, and everything about you is incredibly precious to me. 💖",
    icon: Heart,
    color: "from-pink-500 to-rose-500",
    emoji: "💝",
  },
  {
    name: "Beautiful",
    description: "Radiance & Grace",
    detailedText: "Your beauty is breathtaking, but what makes you truly stunning is the warmth of your soul, the grace of your kindness, and the light you bring into my life. 🌸",
    icon: Sparkles,
    color: "from-amber-400 to-orange-500",
    emoji: "✨",
  },
  {
    name: "Cute",
    description: "Lighthearted Joy",
    detailedText: "Your sweet giggles, your adorable expressions, and the way you get excited over little things are the absolute highlights of my day. You are the cutest! 🧸",
    icon: Smile,
    color: "from-fuchsia-500 to-pink-500",
    emoji: "🎀",
  },
  {
    name: "Intelligent",
    description: "Brilliant & Captivating",
    detailedText: "I am constantly captivated by your brilliant mind. The way you speak with confidence, hold deep conversations, and see the world is incredibly inspiring and attractive. 🌟",
    icon: Star,
    color: "from-purple-500 to-indigo-500",
    emoji: "🧠",
  },
  {
    name: "Inspiring",
    description: "Motivating & Dreamy",
    detailedText: "Your strength, kindness, and dreams inspire me to be a better person every day. Just being near you makes me believe in beautiful things. 💕",
    icon: Wand2,
    color: "from-rose-400 to-pink-600",
    emoji: "💫",
  },
];

interface WhySpecialProps {
  onNext: () => void;
}

export default function WhySpecial({ onNext }: WhySpecialProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [decorations, setDecorations] = useState<{ id: number; x: number; y: number; scale: number; delay: number }[]>([]);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; x: number; size: number; delay: number; duration: number; emoji: string }[]>([]);

  useEffect(() => {
    // Generate background soft decorations
    setDecorations(
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        x: Math.random() * 90 + 5,
        y: Math.random() * 80 + 10,
        scale: Math.random() * 0.5 + 0.4,
        delay: Math.random() * 5,
      }))
    );

    // Generate floating love emojis
    const emojisList = ["❤️", "💖", "💕", "💝", "🌸", "🥰", "😍", "🎀", "🧸", "✨", "💓", "💘"];
    setFloatingEmojis(
      Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 12 + 18, // 18px to 30px
        delay: Math.random() * 6,
        duration: Math.random() * 6 + 8, // 8s to 14s
        emoji: emojisList[i % emojisList.length],
      }))
    );
  }, []);

  return (
    <section className="relative py-24 px-4 bg-gradient-to-b from-[#0a0518] via-[#110725] to-[#080311] overflow-hidden">
      {/* Background drifting heart/star shapes */}
      {decorations.map((dec) => (
        <motion.div
          key={dec.id}
          className="absolute text-pink-400/10 dark:text-pink-500/5 pointer-events-none select-none z-0"
          style={{
            left: `${dec.x}%`,
            top: `${dec.y}%`,
          }}
          animate={{
            y: [0, -20, 0],
            scale: [dec.scale, dec.scale * 1.15, dec.scale],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 6 + (dec.id % 3) * 2.5,
            repeat: Infinity,
            delay: dec.delay,
            ease: "easeInOut",
          }}
        >
          {dec.id % 2 === 0 ? (
            <Heart className="w-10 h-10 fill-current" />
          ) : (
            <Star className="w-8 h-8 fill-current" />
          )}
        </motion.div>
      ))}

      {/* Floating Emojis (Rising upwards) */}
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
            x: ["0px", `${Math.sin(item.id) * 35}px`, "0px"],
            rotate: [0, 360 * (item.id % 2 === 0 ? 1 : -1)],
            opacity: [0, 0.75, 0.75, 0],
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

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-16">
          {/* Custom heartbeat line with heart in center */}
          <div className="flex items-center justify-center gap-1 text-pink-500/60 mb-4 select-none">
            <svg viewBox="0 0 100 30" className="w-24 h-8 text-pink-500 fill-none overflow-visible">
              <path d="M 0,15 L 30,15 L 35,5 L 40,25 L 45,15 L 50,15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <g transform="translate(48, 4)">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor" className="text-pink-500 scale-[0.6] animate-pulse" />
              </g>
              <path d="M 64,15 L 100,15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl md:text-5xl font-extrabold font-serif mb-4"
          >
            Why You Are <span className="text-gradient">So Special</span>
          </motion.h2>
          
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100px" }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="h-1 bg-gradient-to-r from-pink-500 to-purple-500 mx-auto rounded-full"
          />
        </div>

        {/* Interactive Layout */}
        <div className="grid md:grid-cols-12 gap-8 items-center">
          {/* Quality buttons (Left 5 columns) */}
          <div className="md:col-span-5 flex flex-col gap-4 px-4 md:px-0">
            {QUALITIES.map((q, idx) => {
              const Icon = q.icon;
              const isActive = activeIdx === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveIdx(idx)}
                  className={`glass flex items-center gap-4 p-4 rounded-2xl border text-left cursor-pointer transition-all duration-300 relative overflow-hidden ${
                    isActive
                      ? "bg-gradient-to-r from-pink-500/20 to-purple-500/10 border-pink-400/40 dark:from-pink-950/45 dark:to-purple-950/25 dark:border-pink-500/60 shadow-lg scale-[1.03] translate-x-2"
                      : "border-pink-200/5 hover:border-pink-300/20 hover:bg-white/5"
                  }`}
                >
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${q.color} text-white`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-bold text-pink-950 dark:text-pink-100 flex items-center gap-1.5">
                      <span>{q.name}</span>
                      {isActive && (
                        <motion.span
                          animate={{ scale: [1, 1.25, 1] }}
                          transition={{ repeat: Infinity, duration: 1.2 }}
                          className="text-pink-500 text-xs"
                        >
                          ❤️
                        </motion.span>
                      )}
                    </h4>
                    <span className="text-xs text-pink-600/70 dark:text-pink-300/70">{q.description}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Details Card Display (Right 7 columns) */}
          <div className="md:col-span-7 h-[340px] flex items-center px-4 md:px-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIdx}
                initial={{ opacity: 0, x: 25, rotate: 1 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, x: -25, rotate: -1 }}
                transition={{ duration: 0.4, type: "spring", stiffness: 80 }}
                className="glass bg-gradient-to-br from-white/85 to-pink-50/40 dark:from-[#150a27]/90 dark:to-[#0f071a]/95 p-8 rounded-3xl border-2 border-pink-400/20 shadow-2xl w-full h-full relative overflow-hidden flex flex-col justify-center"
              >
                {/* Heart corner decorations for cute greeting-card style */}
                <div className="absolute top-3.5 left-3.5 text-pink-500/20"><Heart className="w-4 h-4 fill-current" /></div>
                <div className="absolute top-3.5 right-3.5 text-pink-500/20"><Heart className="w-4 h-4 fill-current" /></div>
                <div className="absolute bottom-3.5 left-3.5 text-pink-500/20"><Heart className="w-4 h-4 fill-current" /></div>
                <div className="absolute bottom-3.5 right-3.5 text-pink-500/20"><Heart className="w-4 h-4 fill-current" /></div>

                {/* Big watermark background icon */}
                <div className="absolute right-4 bottom-4 opacity-[0.03] pointer-events-none">
                  {(() => {
                    const ActiveIcon = QUALITIES[activeIdx].icon;
                    return <ActiveIcon className="w-48 h-48 text-pink-500 fill-current" />;
                  })()}
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <Heart className="w-4 h-4 text-pink-500 fill-pink-500 animate-pulse" />
                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-pink-500 dark:text-pink-400">
                    Why You are Lovable
                  </span>
                </div>

                <h3 className="text-3xl font-bold font-serif mb-4 text-pink-950 dark:text-pink-100 flex items-center gap-2">
                  <span>{QUALITIES[activeIdx].name}</span>
                  <span>{QUALITIES[activeIdx].emoji}</span>
                </h3>
                
                <p className="text-base leading-relaxed text-pink-900/80 dark:text-pink-200/90 font-medium relative z-10">
                  {QUALITIES[activeIdx].detailedText}
                </p>

                {/* Star rating equivalent with heart icons */}
                <div className="mt-6 flex justify-between items-center relative z-10">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.6,
                          delay: i * 0.15,
                          ease: "easeInOut",
                        }}
                      >
                        <Heart className="w-4 h-4 text-pink-500 fill-pink-500 filter drop-shadow-[0_0_3px_rgba(244,114,182,0.5)]" />
                      </motion.div>
                    ))}
                  </div>
                  <span className="text-[10px] font-extrabold text-pink-500/90 select-none">
                    5 / 5
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Thematic Continue Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mt-14"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onNext}
            className="group px-8 py-3.5 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full font-bold text-sm tracking-wider shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all flex items-center gap-2.5 cursor-pointer border border-pink-300/20"
          >
            <span>Open Memory Wall</span>
            <Heart className="w-4 h-4 fill-white text-white group-hover:scale-125 transition-transform animate-pulse" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
