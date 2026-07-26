"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Star, Heart, Crown } from "lucide-react";

interface WishCard {
  title: string;
  subtitle: string;
  content: string;
  icon: any;
  colorScheme: string;
  iconColor: string;
  rotation: number;
  delay: number;
}

const WISHES: WishCard[] = [
  {
    title: "A Spark of Joy ✨",
    subtitle: "To My Favorite Smile",
    content: "May your days always be filled with the same bright sunshine you bring into my life. Your laughter is my favorite song, and your happiness is my greatest wish. Never stop shining, my sweet Khushi! 🌸",
    icon: Heart,
    colorScheme: "from-pink-500/10 via-rose-500/5 to-transparent border-pink-400/25 shadow-pink-500/5",
    iconColor: "text-pink-500 dark:text-pink-400 bg-pink-100/15 border-pink-300/20",
    rotation: -2,
    delay: 0.1,
  },
  {
    title: "Your Beautiful Soul 💖",
    subtitle: "To Her Heart of Grace",
    content: "You have the most beautiful mind and a heart that is so gentle yet strong. Watching you pursue your passions with such poise and grace makes me fall in more love with you every single day. ✨",
    icon: Crown,
    colorScheme: "from-purple-500/10 via-fuchsia-500/5 to-transparent border-purple-400/25 shadow-purple-500/5",
    iconColor: "text-purple-500 dark:text-purple-400 bg-purple-100/15 border-purple-300/20",
    rotation: 0,
    delay: 0.25,
  },
  {
    title: "Our Beautiful Tomorrow 🌸",
    subtitle: "To My Whole World",
    content: "You are my dream come true, my favorite person, and my happiest thought. I wish you a lifetime filled with sweet surprises, endless laughter, and all the warm hugs you could ever want. Happy Birthday, my love! 💕",
    icon: Sparkles,
    colorScheme: "from-amber-500/10 via-yellow-500/5 to-transparent border-yellow-400/25 shadow-yellow-500/5",
    iconColor: "text-amber-500 dark:text-amber-400 bg-amber-100/15 border-amber-300/20",
    rotation: 2,
    delay: 0.4,
  },
];

interface WishesProps {
  onNext: () => void;
}

export default function Wishes({ onNext }: WishesProps) {
  const [decorations, setDecorations] = useState<{ id: number; x: number; y: number; scale: number; delay: number }[]>([]);

  useEffect(() => {
    setDecorations(
      Array.from({ length: 10 }).map((_, i) => ({
        id: i,
        x: Math.random() * 90 + 5,
        y: Math.random() * 80 + 10,
        scale: Math.random() * 0.6 + 0.4,
        delay: Math.random() * 5,
      }))
    );
  }, []);

  return (
    <section id="birthday-wishes" className="relative py-24 px-4 overflow-hidden bg-gradient-to-b from-[#080311] via-[#120624] to-[#0a0518]">
      {/* Soft romantic decorations in background */}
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
            <Heart className="w-12 h-12 fill-current" />
          ) : (
            <Star className="w-10 h-10 fill-current" />
          )}
        </motion.div>
      ))}

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          {/* Pulsing heart emblem above title */}
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
            className="w-12 h-12 bg-pink-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-pink-400/20"
          >
            <Heart className="w-6 h-6 text-pink-500 fill-pink-500" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl md:text-5xl font-extrabold font-serif mb-4"
          >
            Heartfelt <span className="text-gradient">Birthday Wishes</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-sm md:text-base text-pink-400/80 max-w-lg mx-auto font-serif italic mb-6"
          >
            "Every wish is a whisper from my soul, celebrating the day you came into this world."
          </motion.p>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100px" }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="h-1 bg-gradient-to-r from-pink-500 to-purple-500 mx-auto rounded-full"
          />
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-3 gap-8 px-4 md:px-0">
          {WISHES.map((wish, idx) => {
            const Icon = wish.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 50, rotate: wish.rotation }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: wish.delay, type: "spring", stiffness: 60 }}
                whileHover={{
                  y: -12,
                  scale: 1.04,
                  rotate: 0,
                  boxShadow: "0 20px 40px rgba(244, 114, 182, 0.15)",
                }}
                className={`glass bg-gradient-to-b ${wish.colorScheme} p-8 rounded-3xl border shadow-xl flex flex-col items-start text-left relative overflow-hidden transition-all duration-300`}
              >
                {/* Background soft glow bubble */}
                <div className="absolute -right-8 -top-8 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none" />

                {/* Floating Icon */}
                <div className={`p-3 rounded-2xl border mb-6 ${wish.iconColor} shadow-inner`}>
                  <Icon className="w-7 h-7" />
                </div>

                <h3 className="text-xl font-bold font-serif mb-1 text-pink-950 dark:text-pink-100">
                  {wish.title}
                </h3>
                <span className="text-xs uppercase font-extrabold tracking-wider text-pink-500 dark:text-pink-400 mb-4 block">
                  {wish.subtitle}
                </span>
                
                <p className="text-sm leading-relaxed text-pink-900/80 dark:text-pink-200/80 font-medium">
                  {wish.content}
                </p>

                {/* Sparkling corner star decoration */}
                <div className="absolute bottom-6 right-6 opacity-30">
                  <Star className="w-4 h-4 text-pink-400 dark:text-pink-300 animate-spin" style={{ animationDuration: "10s" }} />
                </div>
              </motion.div>
            );
          })}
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
            <span>See Why You Are Special</span>
            <Heart className="w-4 h-4 fill-white text-white group-hover:scale-125 transition-transform" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
