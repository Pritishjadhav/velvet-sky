# Starlit Garden — Night to Sunrise

A mobile-first, 8-chapter birthday story built with **Vite + vanilla HTML/CSS/JS**, **GSAP**, and **canvas-confetti**. As you progress from Chapter 0 to Chapter 7, the sky gradually shifts from deep starry night (`#0b0716`) through dusk (`#5b2a86`, `#c2488d`) to a rose-gold sunrise (`#ff8fab`, `#ffd1a6`, `#fff1e0`).

## Folder Structure

```text
├── index.html
├── netlify.toml
├── public/
│   ├── audio/              # Optional custom MP3 (birthday-melody.mp3)
│   └── images/             # Optimized WebP images + og-preview.png
└── src/
    ├── config.js           # All text, name, date, photos & audio path
    ├── js/
    │   ├── ambient.js      # Stars, fireflies, petals, tap sparkles & heart cursor
    │   ├── audio.js        # Music player (MP3 + Web Audio piano fallback)
    │   ├── main.js         # 8-chapter router, sky progression, 8-star dots & Easter egg
    │   └── transitions.js  # GSAP chapter transitions, swipe & haptics
    ├── sections/           # 8 unique chapters (lanternGate -> sunriseFinale)
    └── styles/             # Night-to-Sunrise tokens, base layout, section styles
```

## Editing `src/config.js`

Open `src/config.js` to customize:
- `recipientName`, `birthdayMonth`, `birthdayDay`, `birthdayLabel`
- Chapter titles, countdown labels, candle wish message, 5 lantern reasons
- `memoryString.memories` array (images & captions)
- `wishCards.cards` array (5 compliment cards)
- `giftLetter` paragraphs and `sunrise` finale copy.

## Adding Photos & Music

- **Photos:** Save `.webp` images in `public/images/` and add entries to `CONFIG.memoryString.memories` in `src/config.js`.
- **Music:** Place an `.mp3` file at `public/audio/birthday-melody.mp3` (or update `CONFIG.audio.src`). It only starts after the first user tap, with a built-in Web Audio piano fallback if no MP3 is present.

## Local Development & Netlify Deploy

```bash
npm install
npm run dev     # http://localhost:3000/
npm run build   # Outputs production bundle to dist/
```

Deploy to **Netlify** by connecting the GitHub repository (`netlify.toml` runs `npm run build` and publishes `dist`), or run `npx netlify-cli deploy --prod --dir=dist`.
