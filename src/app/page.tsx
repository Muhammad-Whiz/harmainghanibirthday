"use client";

import { useState, useEffect, useRef } from "react";

// ═══════════════════════════════════════════════════════════════
//  BIRTHDAY WEBSITE FOR DR. HARMAIN GHANI
//  10 sections: Welcome → Hero → Gallery → Cake → Tribute →
//               Wishes → Kitty → Fireworks → Closing
// ═══════════════════════════════════════════════════════════════

const PHOTOS = [
  { src: "/photos/harmain-1.jpg", alt: "Dr. Harmain Ghani — Portrait 1" },
  { src: "/photos/harmain-2.jpg", alt: "Dr. Harmain Ghani — Portrait 2" },
  { src: "/photos/harmain-3.jpg", alt: "Dr. Harmain Ghani — Portrait 3" },
  { src: "/photos/harmain-4.jpg", alt: "Dr. Harmain Ghani — Portrait 4" },
  { src: "/photos/harmain-5.jpg", alt: "Dr. Harmain Ghani — Portrait 5" },
];

const WISHES = [
  { text: "Wishing you a year filled with happiness, success and beautiful moments!", from: "The Pine Hills Family" },
  { text: "May your special day bring you all the joy you deserve. Happy Birthday!", from: "Your Well-Wishers" },
  { text: "To an inspiring leader — may this year be your best one yet!", from: "With Love & Respect" },
  { text: "Celebrating you today and always. Have a wonderful birthday!", from: "Friends & Colleagues" },
  { text: "Your dedication makes a difference every day. Enjoy your special day!", from: "The Entire Team" },
];

export default function BirthdayPage() {
  const [entered, setEntered] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [slideshowPlaying, setSlideshowPlaying] = useState(true);
  const [cakeWished, setCakeWished] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fireworksRef = useRef<HTMLCanvasElement | null>(null);

  // ═══ Slideshow auto-advance ═══
  useEffect(() => {
    if (!entered || !slideshowPlaying) return;
    const interval = setInterval(() => {
      setCurrentPhoto((p) => (p + 1) % PHOTOS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [entered, slideshowPlaying]);

  // ═══ Fireworks when finale section is visible ═══
  useEffect(() => {
    if (!showFireworks) return;
    const canvas = fireworksRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: any[] = [];
    let animId: number;
    let lastBurst = 0;
    const colors = ["#FFD700", "#FF69B4", "#DDA0DD", "#FFA500", "#FFD1DC", "#E6B8AF"];

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const burst = (x: number, y: number) => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40;
        const speed = 2 + Math.random() * 4;
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color, size: 2 + Math.random() * 2 });
      }
    };

    const animate = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (t - lastBurst > 1200) {
        burst(Math.random() * canvas.width, Math.random() * canvas.height * 0.6);
        lastBurst = t;
      }
      particles = particles.filter((p) => p.life > 0);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= 0.012;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animate);
    };
    animate(0);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, [showFireworks]);

  // ═══ Music ═══
  const playMusic = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      const notes = [262, 262, 294, 262, 349, 330, 0, 262, 262, 294, 262, 392, 349, 0, 262, 262, 523, 440, 349, 330, 294, 0, 466, 466, 440, 349, 392, 349];
      const durs = [0.3, 0.3, 0.6, 0.6, 0.6, 1.0, 0.2, 0.3, 0.3, 0.6, 0.6, 0.6, 1.0, 0.2, 0.3, 0.3, 0.6, 0.6, 0.6, 0.6, 0.9, 0.2, 0.3, 0.3, 0.6, 0.6, 0.6, 1.5];
      let time = ctx.currentTime;
      notes.forEach((freq, i) => {
        if (freq === 0) { time += durs[i]; return; }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        osc.type = "sine";
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.12, time + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, time + durs[i]);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + durs[i]);
        time += durs[i];
      });
      setMusicOn(true);
    } catch { /* audio not supported */ }
  };

  const stopMusic = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setMusicOn(false);
  };

  const enterWithMusic = () => { playMusic(); setEntered(true); };
  const enterSilent = () => { setEntered(true); };

  // ═══ Confetti for cake wish ═══
  const triggerCakeConfetti = () => {
    setCakeWished(true);
    // Play celebration chime
    try {
      const ctx = audioCtxRef.current || new AudioContext();
      audioCtxRef.current = ctx;
      [523, 659, 784, 1047].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        osc.type = "sine";
        const time = ctx.currentTime + i * 0.1;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.1, time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + 0.4);
      });
    } catch { /* */ }
  };

  // ═══ Floating decorations CSS ═══
  const decorations = (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {Array.from({ length: 15 }).map((_, i) => (
        <span key={i} className="absolute text-2xl opacity-30" style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animation: `float ${4 + Math.random() * 4}s ease-in-out infinite`,
          animationDelay: `${Math.random() * 3}s`,
        }}>{["🎈", "🎀", "✨", "💖", "⭐"][i % 5]}</span>
      ))}
    </div>
  );

  // ═══════════════════════════════════════════════════════════════
  //  WELCOME SCREEN
  // ═══════════════════════════════════════════════════════════════
  if (!entered) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#1a0a14] via-[#2d1b2e] to-[#1a0a14]">
        <style dangerouslySetInnerHTML={{ __html: ANIMATION_CSS }} />
        {decorations}
        <div className="relative z-40 px-6 text-center">
          <div className="mb-6 text-6xl" style={{ animation: "bounce 2s ease-in-out infinite" }}>🐱</div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">A Pine Hills Family Celebration</p>
          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
            A Little Surprise for<br/>Someone Extraordinary...
          </h1>
          <p className="mt-4 max-w-md text-[15px] text-white/60">
            A special celebration has been prepared for Dr. Harmain Ghani.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button onClick={enterWithMusic} className="rounded-full bg-gradient-to-r from-amber-400 to-amber-600 px-8 py-3.5 text-sm font-bold text-slate-900 shadow-lg transition-transform hover:scale-105">
              🎵 ENTER THE CELEBRATION
            </button>
            <button onClick={enterSilent} className="rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-medium text-white/70 backdrop-blur-sm transition-colors hover:bg-white/10">
              Continue Without Music
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  //  MAIN CELEBRATION PAGE
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#1a0a14] via-[#0d0710] to-[#1a0a14]">
      <style dangerouslySetInnerHTML={{ __html: ANIMATION_CSS }} />
      {decorations}

      {/* Music control */}
      <button
        onClick={musicOn ? stopMusic : playMusic}
        className="fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full border border-amber-500/30 bg-[#1a0a14]/90 backdrop-blur-md transition-transform hover:scale-110"
        aria-label={musicOn ? "Mute music" : "Play music"}
      >
        <span className="text-xl">{musicOn ? "🔊" : "🔇"}</span>
      </button>

      {/* ═══ 1. HERO ═══ */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="pointer-events-none absolute inset-0 opacity-20" style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,215,0,0.3) 0%, transparent 50%)" }} />
        <div className="mb-4 text-5xl" style={{ animation: "bounce 2s ease-in-out infinite" }}>🐱</div>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">The spotlight belongs to someone truly special</p>
        <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-white sm:text-6xl lg:text-7xl">
          HAPPY BIRTHDAY!
        </h1>
        <h2 className="mt-2 font-serif text-2xl font-semibold text-amber-300 sm:text-3xl lg:text-4xl">
          DR. HARMAIN GHANI 🎂
        </h2>
        <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/60 sm:text-base">
          Today, the spotlight belongs to someone truly special. A beautiful celebration of kindness, inspiration, dedication and unforgettable moments.
        </p>
        <a href="#gallery" className="mt-8 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 px-8 py-3.5 text-sm font-bold text-slate-900 shadow-lg transition-transform hover:scale-105">
          LET THE CELEBRATION BEGIN ✨
        </a>
        <div className="mt-12 flex gap-4 text-3xl opacity-50">
          <span style={{ animation: "float 3s ease-in-out infinite" }}>🎈</span>
          <span style={{ animation: "float 3s ease-in-out infinite 0.5s" }}>🎂</span>
          <span style={{ animation: "float 3s ease-in-out infinite 1s" }}>🎉</span>
          <span style={{ animation: "float 3s ease-in-out infinite 1.5s" }}>🎁</span>
        </div>
      </section>

      {/* ═══ 2. MEMORY GALLERY ═══ */}
      <section id="gallery" className="relative py-20 px-6">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">A collection of beautiful moments</p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-4xl">LITTLE MOMENTS. BEAUTIFUL MEMORIES.</h2>
        </div>

        <div className="mx-auto mt-12 max-w-2xl">
          {/* Polaroid frame */}
          <div className="relative rounded-lg bg-white p-4 pb-16 shadow-2xl">
            <div className="relative aspect-[3/4] overflow-hidden rounded">
              {PHOTOS.map((photo, i) => (
                <img
                  key={i}
                  src={photo.src}
                  alt={photo.alt}
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
                  style={{ opacity: i === currentPhoto ? 1 : 0 }}
                />
              ))}
            </div>
            <p className="mt-3 text-center font-serif text-sm text-slate-700">Dr. Harmain Ghani — Photo {currentPhoto + 1} of {PHOTOS.length}</p>
          </div>

          {/* Controls */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button onClick={() => { setSlideshowPlaying(false); setCurrentPhoto((p) => (p - 1 + PHOTOS.length) % PHOTOS.length); }} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10">‹</button>
            <button onClick={() => setSlideshowPlaying(!slideshowPlaying)} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white transition-colors hover:bg-white/10">{slideshowPlaying ? "⏸ Pause" : "▶ Play"}</button>
            <button onClick={() => { setSlideshowPlaying(false); setCurrentPhoto((p) => (p + 1) % PHOTOS.length); }} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10">›</button>
          </div>

          {/* Dots */}
          <div className="mt-4 flex justify-center gap-2">
            {PHOTOS.map((_, i) => (
              <button key={i} onClick={() => { setSlideshowPlaying(false); setCurrentPhoto(i); }} className={`h-2 rounded-full transition-all ${i === currentPhoto ? "w-6 bg-amber-400" : "w-2 bg-white/30"}`} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 3. BIRTHDAY CAKE ═══ */}
      <section className="relative py-20 px-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">Make a wish</p>
        <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-4xl">A CAKE MADE FOR A SPECIAL DAY 🎂</h2>

        <div className="mx-auto mt-10 flex max-w-md flex-col items-center">
          {/* CSS Cake */}
          <div className="relative" style={{ transform: cakeWished ? "scale(1.05)" : "scale(1)", transition: "transform 0.5s" }}>
            {/* Candles */}
            <div className="flex justify-center gap-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col items-center">
                  <span className="text-lg" style={{ animation: cakeWished ? "none" : "flicker 0.5s ease-in-out infinite alternate", opacity: cakeWished ? 0 : 1, transition: "opacity 0.5s" }}>🔥</span>
                  <div className="h-6 w-1 rounded-full bg-gradient-to-b from-pink-300 to-pink-500" />
                </div>
              ))}
            </div>
            {/* Cake layers */}
            <div className="mt-1 h-8 w-48 rounded-t-lg bg-gradient-to-r from-pink-200 to-pink-300" />
            <div className="h-10 w-56 bg-gradient-to-r from-rose-300 to-rose-400" />
            <div className="h-12 w-64 rounded-b-lg bg-gradient-to-r from-amber-200 to-amber-300" />
            {/* Decorations */}
            <div className="mt-1 flex justify-center gap-2 text-xl">
              <span>🎀</span><span>🐱</span><span>🎀</span>
            </div>
          </div>

          {cakeWished ? (
            <div className="mt-8 rounded-xl border border-amber-500/30 bg-white/5 p-6 backdrop-blur-sm">
              <p className="font-serif text-lg text-amber-300">🌟 Your wish has been made! 🌟</p>
              <p className="mt-2 text-sm text-white/70">May all your dreams come true, Dr. Harmain Ghani!</p>
            </div>
          ) : (
            <button onClick={triggerCakeConfetti} className="mt-8 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 px-8 py-3.5 text-sm font-bold text-slate-900 shadow-lg transition-transform hover:scale-105">
              MAKE A WISH ✨
            </button>
          )}

          {cakeWished && (
            <div className="pointer-events-none fixed inset-0 z-40">
              {Array.from({ length: 30 }).map((_, i) => (
                <span key={i} className="absolute text-lg" style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `confetti-fall ${2 + Math.random() * 2}s linear`,
                  animationDelay: `${Math.random() * 0.5}s`,
                }}>{["🎉", "✨", "💖", "⭐"][i % 4]}</span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ 4. TRIBUTE ═══ */}
      <section className="relative py-20 px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">A heartfelt message</p>
          <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
            SOME PEOPLE MAKE EVERY MOMENT MORE SPECIAL.
          </h2>
          <div className="my-8 h-px w-full bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
          <p className="text-[16px] leading-relaxed text-white/70">
            Today is all about celebrating Dr. Harmain Ghani. A special opportunity to express appreciation, admiration and heartfelt wishes.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-white/70">
            May the year ahead bring happiness, peace, success, wonderful opportunities and countless beautiful memories.
          </p>
          <div className="my-8 h-px w-full bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
          <p className="font-serif text-lg italic text-amber-300">With warm wishes and appreciation,</p>
          <p className="mt-1 font-bold text-white">THE PINE HILLS FAMILY ❤️</p>
        </div>
      </section>

      {/* ═══ 5. WISHES WALL ═══ */}
      <section className="relative py-20 px-6">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">From everyone who cares</p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-4xl">A WALL FULL OF LOVE & WISHES 💌</h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {WISHES.map((wish, i) => (
              <div key={i} className={`rounded-xl border p-5 backdrop-blur-sm ${i % 3 === 0 ? "border-pink-400/30 bg-pink-500/5" : i % 3 === 1 ? "border-amber-500/30 bg-amber-500/5" : "border-purple-400/30 bg-purple-500/5"}`}>
                <p className="text-[14px] leading-relaxed text-white/80">"{wish.text}"</p>
                <p className="mt-3 text-xs font-semibold text-amber-400">— {wish.from}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 6. KITTY CELEBRATION ═══ */}
      <section className="relative py-20 px-6 text-center">
        <div className="mb-4 text-6xl" style={{ animation: "bounce 2s ease-in-out infinite" }}>🐱</div>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">A little kitty says</p>
        <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-4xl">HAPPY BIRTHDAY, MEOW! 🎀</h2>
        <div className="mt-8 flex justify-center gap-8 text-4xl opacity-60">
          <span style={{ animation: "wave 2s ease-in-out infinite" }}>👋</span>
          <span style={{ animation: "float 3s ease-in-out infinite" }}>🎁</span>
          <span style={{ animation: "bounce 2s ease-in-out infinite 0.5s" }}>🎈</span>
        </div>
        <p className="mt-6 max-w-md mx-auto text-[15px] text-white/60">
          Even the cute kitty wants to join the celebration and wish Dr. Harmain Ghani a very happy birthday!
        </p>
      </section>

      {/* ═══ 7. FIREWORKS FINALE ═══ */}
      <section
        className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center"
        ref={(el) => { if (el && !showFireworks) setShowFireworks(true); }}
      >
        {showFireworks && <canvas ref={fireworksRef} className="pointer-events-none absolute inset-0 z-10" />}
        <div className="relative z-20">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/60">The grand finale</p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl lg:text-6xl">
            THE WORLD IS CELEBRATING YOU! 🎆
          </h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/60 sm:text-base">
            To a truly special person — may your next chapter be filled with happiness, beautiful moments and extraordinary memories.
          </p>
        </div>
      </section>

      {/* ═══ 8. CLOSING ═══ */}
      <section className="relative py-20 px-6 text-center">
        <div className="mx-auto max-w-md">
          <div className="mb-4 text-4xl">🎂</div>
          <h2 className="font-serif text-2xl font-bold text-white">Thank you for celebrating with us!</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-white/60">
            This birthday tribute was created with love by the Pine Hills family for Dr. Harmain Ghani. May your special day be as wonderful as you are.
          </p>
          <div className="mt-6 flex justify-center gap-3 text-2xl opacity-50">
            <span>🎈</span><span>🎂</span><span>🎉</span><span>🎁</span><span>💖</span>
          </div>
          <p className="mt-8 font-mono text-xs text-white/30">A Pine Hills Family Celebration 🐱</p>
        </div>
      </section>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CSS ANIMATIONS
// ═══════════════════════════════════════════════════════════════
const ANIMATION_CSS = `
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
@keyframes wave {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-15deg); }
  75% { transform: rotate(15deg); }
}
@keyframes flicker {
  from { opacity: 0.8; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1.05); }
}
@keyframes confetti-fall {
  0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; }
}
`;
