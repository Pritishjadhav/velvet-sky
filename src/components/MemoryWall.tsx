"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, X, Sparkles, Heart } from "lucide-react";
import Image from "next/image";

interface MemoryItem {
  id: number;
  src: string;
  title: string;
  description: string;
  category: string;
  rotation: number;
  delay: number;
}

const MEMORIES: MemoryItem[] = [
  {
    id: 1,
    src: "/birthday_celebration.png",
    title: "A Magical Day 🎂",
    description: "A celebration filled with fairy lights, sweet wishes, and warmth that mirrors the joy you bring into the world. You deserve all the smiles! ✨",
    category: "Birthday",
    rotation: -2.5,
    delay: 0.1,
  },
  {
    id: 2,
    src: "/legal_aesthetic.png",
    title: "Quiet Moments ☕",
    description: "Enjoying the peaceful, cozy times with coffee, warm pages, and sweet thoughts of you filling my mind. 🌸",
    category: "Cozy Times",
    rotation: 1.5,
    delay: 0.25,
  },
  {
    id: 3,
    src: "/magical_garden.png",
    title: "The Dream Garden 🌸",
    description: "A magical sanctuary where flowers bloom in gold and pink under a sky full of stars. Just like how you bloom in my heart. 💕",
    category: "Our Dreams",
    rotation: -1.8,
    delay: 0.4,
  },
];

interface MemoryWallProps {
  onNext: () => void;
}

export default function MemoryWall({ onNext }: MemoryWallProps) {
  const [selectedItem, setSelectedItem] = useState<MemoryItem | null>(null);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; x: number; size: number; delay: number; duration: number; emoji: string }[]>([]);

  useEffect(() => {
    const emojisList = ["❤️", "💖", "💕", "💝", "🌸", "🥰", "😍", "🧸", "✨", "💓", "💘"];
    setFloatingEmojis(
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 10 + 16, // 16px to 26px
        delay: Math.random() * 5,
        duration: Math.random() * 6 + 8, // 8s to 14s
        emoji: emojisList[i % emojisList.length],
      }))
    );
  }, []);

  return (
    <section className="relative py-24 px-4 overflow-hidden bg-gradient-to-b from-[#080311] via-[#100622] to-[#0a0518]">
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

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-bold text-pink-500 dark:text-pink-400 mb-4 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tracking-widest uppercase">Aesthetic Gallery</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-extrabold font-serif mb-4"
          >
            The <span className="text-gradient">Memory Wall</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-pink-900/80 dark:text-pink-200/80 text-sm md:text-base max-w-lg mx-auto font-serif italic"
          >
            "A gallery of beautiful, dreamy frames capturing sweet moments and magical wishes."
          </motion.p>
          
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100px" }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="h-1 bg-gradient-to-r from-pink-500 to-purple-500 mx-auto mt-6 rounded-full"
          />
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4 md:px-0">
          {MEMORIES.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 40, rotate: item.rotation }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: item.delay, type: "spring", stiffness: 60 }}
              whileHover={{
                y: -12,
                rotate: 0,
                scale: 1.04,
                boxShadow: "0 25px 50px -12px rgba(244, 114, 182, 0.25)",
              }}
              onClick={() => setSelectedItem(item)}
              className="bg-white dark:bg-[#160b29] p-4 pb-8 rounded-3xl border border-pink-300/10 shadow-xl cursor-pointer relative flex flex-col items-center group select-none transition-all duration-300"
            >
              {/* Heart Pushpin Decoration */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">
                <Heart className="w-5 h-5 fill-rose-500 text-rose-600 animate-pulse" />
              </div>

              {/* Photo Frame Container */}
              <div className="relative w-full h-[260px] rounded-2xl overflow-hidden bg-pink-50/50 dark:bg-purple-950/20 border border-pink-100/10">
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  priority={item.id === 1}
                />
                
                {/* Category tag */}
                <span className="absolute top-3 left-3 bg-pink-500/80 text-white text-[9px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded-full backdrop-blur-sm shadow-md">
                  {item.category}
                </span>
              </div>

              {/* Polaroid Caption */}
              <div className="mt-5 w-full text-center">
                <h3 className="text-lg font-bold font-serif text-pink-950 dark:text-pink-100 mb-1 flex items-center justify-center gap-1.5">
                  <span>{item.title}</span>
                </h3>
                <p className="text-[11px] leading-relaxed text-pink-900/60 dark:text-pink-300/60 line-clamp-2 px-1">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Thematic Continue Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mt-16"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onNext}
            className="group px-8 py-3.5 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full font-bold text-sm tracking-wider shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all flex items-center gap-2.5 cursor-pointer border border-pink-300/20"
          >
            <span>Read Some Sweet Compliments</span>
            <Heart className="w-4 h-4 fill-white text-white group-hover:scale-125 transition-transform animate-pulse" />
          </motion.button>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer border border-white/15"
            >
              <X className="w-6 h-6" />
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", damping: 25 }}
              className="max-w-4xl w-full bg-[#130822] border-2 border-pink-400/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative"
            >
              {/* Left side: Image */}
              <div className="relative w-full md:w-3/5 h-[300px] md:h-[500px]">
                <Image
                  src={selectedItem.src}
                  alt={selectedItem.title}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Right side: Polaroid-style content */}
              <div className="w-full md:w-2/5 p-8 flex flex-col justify-center text-left relative bg-gradient-to-br from-[#180b2d] to-[#0d041a]">
                {/* Heart corners */}
                <div className="absolute top-3.5 left-3.5 text-pink-500/10"><Heart className="w-4 h-4 fill-current" /></div>
                <div className="absolute top-3.5 right-3.5 text-pink-500/10"><Heart className="w-4 h-4 fill-current" /></div>
                <div className="absolute bottom-3.5 left-3.5 text-pink-500/10"><Heart className="w-4 h-4 fill-current" /></div>
                <div className="absolute bottom-3.5 right-3.5 text-pink-500/10"><Heart className="w-4 h-4 fill-current" /></div>

                <span className="text-xs uppercase font-extrabold tracking-widest text-pink-500 mb-2">
                  {selectedItem.category}
                </span>
                
                <h3 className="text-2xl md:text-3xl font-bold font-serif text-white mb-4">
                  {selectedItem.title}
                </h3>
                
                <div className="h-1 w-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full mb-6" />
                
                <p className="text-sm md:text-base leading-relaxed text-pink-200/80 mb-6 italic">
                  "{selectedItem.description}"
                </p>

                <button
                  onClick={() => setSelectedItem(null)}
                  className="w-fit px-6 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full text-xs font-bold tracking-wider cursor-pointer shadow-md active:scale-95 transition-transform"
                >
                  Close View
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
