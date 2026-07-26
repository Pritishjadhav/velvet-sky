"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, Sparkles, Smile, Flame, Heart, Compass } from "lucide-react";

interface Compliment {
  text: string;
  subtext: string;
  icon: any;
  gradient: string;
}

const COMPLIMENTS: Compliment[] = [
  {
    text: "Your smile brightens every room.",
    subtext: "A natural warmth that spreads instant happiness.",
    icon: Smile,
    gradient: "from-pink-500/10 to-rose-500/10 border-pink-400/20",
  },
  {
    text: "Your determination is inspiring.",
    subtext: "Your strength and drive are absolutely beautiful.",
    icon: Flame,
    gradient: "from-purple-500/10 to-fuchsia-500/10 border-purple-400/20",
  },
  {
    text: "Your kindness makes people happy.",
    subtext: "A beautiful soul that makes the world a gentle place.",
    icon: Heart,
    gradient: "from-teal-500/10 to-emerald-500/10 border-teal-400/20",
  },
  {
    text: "You are beautiful inside and out.",
    subtext: "Combining intellect, elegance, and sweetness in harmony.",
    icon: Sparkles,
    gradient: "from-amber-500/10 to-yellow-500/10 border-yellow-400/20",
  },
];

interface ComplimentCarouselProps {
  onNext: () => void;
}

export default function ComplimentCarousel({ onNext }: ComplimentCarouselProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % COMPLIMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative py-20 px-4 bg-gradient-to-b from-[#0a0516]/10 to-transparent">
      {/* Decorative gold star dots */}
      <div className="absolute top-10 left-[20%] text-yellow-500 animate-pulse pointer-events-none">
        <Sparkles className="w-5 h-5 opacity-30" />
      </div>
      <div className="absolute bottom-10 right-[20%] text-yellow-500 animate-pulse pointer-events-none" style={{ animationDelay: "1.5s" }}>
        <Sparkles className="w-6 h-6 opacity-30" />
      </div>

      <div className="max-w-4xl mx-auto flex flex-col items-center">
        <div className="mb-6 flex items-center justify-center p-3 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/30">
          <Quote className="w-6 h-6 fill-current" />
        </div>

        <h3 className="text-sm font-bold uppercase tracking-widest text-pink-500/70 dark:text-pink-300/70 mb-8 font-serif">
          Words of Appreciation
        </h3>

        {/* Carousel slide box */}
        <div className="relative w-full h-[220px] md:h-[180px] flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -15 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className={`glass bg-gradient-to-br ${COMPLIMENTS[activeIdx].gradient} w-full max-w-2xl p-8 rounded-3xl border shadow-xl flex items-center gap-6 text-left`}
            >
              {/* Rotating compliment Icon */}
              {(() => {
                const ItemIcon = COMPLIMENTS[activeIdx].icon;
                return (
                  <div className="hidden sm:flex p-4 rounded-2xl bg-white/10 text-pink-500 dark:text-pink-400 border border-white/20 shadow-md">
                    <ItemIcon className="w-8 h-8 animate-pulse" />
                  </div>
                );
              })()}

              <div className="flex-1">
                <p className="text-lg md:text-xl font-bold font-serif text-pink-950 dark:text-yellow-100 mb-2 leading-relaxed">
                  "{COMPLIMENTS[activeIdx].text}"
                </p>
                <p className="text-xs md:text-sm text-pink-800/60 dark:text-pink-200/60">
                  {COMPLIMENTS[activeIdx].subtext}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Indicator dots */}
        <div className="flex gap-2.5 mt-8 z-10">
          {COMPLIMENTS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIdx(idx)}
              className={`w-2.5 h-2.5 rounded-full cursor-pointer transition-all duration-300 ${
                activeIdx === idx
                  ? "bg-pink-500 w-6 shadow-[0_0_8px_#ec4899]"
                  : "bg-pink-300/40 dark:bg-pink-200/20 hover:bg-pink-500/50"
              }`}
            />
          ))}
        </div>

        {/* Thematic Continue Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mt-12 z-10"
        >
          <button
            onClick={onNext}
            className="px-8 py-3.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full font-semibold text-sm tracking-wider shadow-[0_0_20px_rgba(236,72,153,0.25)] hover:shadow-[0_0_30px_rgba(236,72,153,0.5)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            Unwrap Your Surprise 🎁
          </button>
        </motion.div>
      </div>
    </section>
  );
}
