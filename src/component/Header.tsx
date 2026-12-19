"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AppLinks from "./AppLinks";
import Link from "next/link";
import { Menu, X } from "lucide-react";


gsap.registerPlugin(ScrollTrigger);

const Header = () => {
  const containerRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const wordsRef = useRef<HTMLSpanElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the phone menu with Escape or a tap outside it
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onTap = (e: PointerEvent) => !navRef.current?.contains(e.target as Node) && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onTap);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onTap);
    };
  }, [menuOpen]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Nav bar drops in
      gsap.fromTo(
        navRef.current,
        { y: -100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power4.out", delay: 0.2 }
      );

      // Main text staggers in
      if (textRef.current) {
        const chars = textRef.current.children;
        gsap.fromTo(
          chars,
          { y: 100, opacity: 0, rotateZ: 10 },
          {
            y: 0,
            opacity: 1,
            rotateZ: 0,
            duration: 1.2,
            stagger: 0.1,
            ease: "back.out(1.5)",
            delay: 0.4,
          }
        );
      }

      // Shuffle Animation
      const cards = gsap.utils.toArray<HTMLElement>('.word-card', wordsRef.current);
      let currentIndex = 0;

      // Initial card stack setup
      gsap.set(cards, {
        xPercent: -50,
        left: "50%",
        y: (i) => i * 15,
        skewX: -5,
        scale: (i) => 1 - (i * 0.05),
        zIndex: (i) => cards.length - i
      });

      const shuffleCards = () => {
        if (cards.length === 0) return;
        const topCard = cards[currentIndex];
        const nextIndex1 = (currentIndex + 1) % cards.length;
        const nextIndex2 = (currentIndex + 2) % cards.length;
        const middleCard = cards[nextIndex1];
        const bottomCard = cards[nextIndex2];

        const tl = gsap.timeline();
        
        // Top card flies up and fades out
        tl.to(topCard, {
          y: -80,
          xPercent: -30,
          opacity: 0,
          scale: 1.1,
          skewX: 10,
          duration: 0.4,
          ease: "power2.in"
        })
        .set(topCard, { zIndex: 0 })
        .to(topCard, {
          y: 30, // move to bottom
          xPercent: -50,
          opacity: 1,
          scale: 0.9,
          skewX: -5,
          duration: 0.4,
          ease: "power2.out"
        }, "-=0.1");

        // Middle card becomes top
        tl.to(middleCard, {
          y: 0,
          scale: 1,
          zIndex: 3,
          duration: 0.5,
          ease: "back.out(1.2)"
        }, 0);

        // Bottom card becomes middle
        tl.to(bottomCard, {
          y: 15,
          scale: 0.95,
          zIndex: 2,
          duration: 0.5,
          ease: "back.out(1.2)"
        }, 0);

        currentIndex = nextIndex1;
      };

      const intervalId = setInterval(shuffleCards, 2500);



      return () => {
        clearInterval(intervalId);
      };
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleGetStarted = () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);

    if (isIOS) {
      window.open("https://apps.apple.com/ng/app/mabket/id6785292328", "_blank");
    } else if (isAndroid) {
      window.open("https://play.google.com/store/apps/details?id=com.mabketbusiness.mabketvendor", "_blank");
    } else {
      document.getElementById("app-download")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const shuffleWords = [
    { text: "Smarter.", bg: "bg-sapphire", color: "text-platinum" },
    { text: "Better.", bg: "bg-cool-horizon", color: "text-carbon-black" },
    { text: "Faster.", bg: "bg-amber-flame", color: "text-carbon-black" },
  ];

  return (
    <header ref={containerRef} className="relative min-h-screen flex flex-col overflow-hidden bg-platinum pt-6">
      {/* Playful background shapes */}
      <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-cool-horizon blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute top-60 right-20 w-48 h-48 rounded-full bg-amber-flame blur-3xl opacity-50 pointer-events-none" />

      {/* Navigation Bar */}
      <nav ref={navRef} className="relative z-50 mx-auto flex w-[92%] sm:w-[90%] max-w-6xl items-center justify-between rounded-full brutalist-card bg-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src="/image/logo.png" 
            alt="Logo" 
            className="h-8 sm:h-12 w-auto object-contain" 
          />
          <span className="font-display font-bold text-xl sm:text-2xl tracking-tighter">MABKET</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-6">
          <Link href="/shop" className="hidden sm:inline py-2 font-display font-bold text-sm whitespace-nowrap hover:underline decoration-amber-flame decoration-4 underline-offset-4">
            For Shoppers
          </Link>
          <Link href="/spin" className="hidden sm:inline py-2 font-display font-bold text-sm whitespace-nowrap hover:underline decoration-amber-flame decoration-4 underline-offset-4">
            Spin &amp; Win
          </Link>
          <button onClick={handleGetStarted} className="rounded-full bg-amber-flame px-4 py-2 sm:px-8 sm:py-3 text-xs sm:text-sm font-display font-bold text-black transition-transform hover:scale-105 active:scale-95">
            Get Started
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label="Menu"
            className="sm:hidden flex h-11 w-11 items-center justify-center rounded-full border-2 border-carbon-black bg-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-sapphire"
          >
            {menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
        {menuOpen && (
          <div id="mobile-menu" className="sm:hidden absolute right-0 top-full mt-3 w-56 rounded-3xl brutalist-card bg-white p-2 flex flex-col">
            <Link href="/shop" onClick={() => setMenuOpen(false)} className="min-h-11 flex items-center rounded-2xl px-4 font-display font-bold hover:bg-platinum">
              For Shoppers
            </Link>
            <Link href="/spin" onClick={() => setMenuOpen(false)} className="min-h-11 flex items-center rounded-2xl px-4 font-display font-bold hover:bg-platinum">
              Spin &amp; Win
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center mx-auto w-full max-w-6xl px-6 pt-20 pb-20 text-center">
        <h1 
          ref={textRef} 
          className="font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black leading-[1.1] tracking-tighter text-carbon-black mb-6 uppercase flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4"
        >
          <span className="inline-block">Manage</span>
          <span className="inline-block">Your</span>

          <span className="inline-block">Business</span>
          <span ref={wordsRef} className="relative inline-block w-[4.5em] sm:w-[5.5em] h-[1.2em] sm:h-[1.3em]">
            {shuffleWords.map((word) => (
              <span 
                key={word.text} 
                className={`word-card absolute top-0 left-1/2 px-3 py-1 sm:px-5 sm:py-2 rounded-full border-4 border-carbon-black ${word.bg} ${word.color} whitespace-nowrap`}
              >
                {word.text}
              </span>
            ))}
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-lg sm:text-2xl font-medium text-carbon-black opacity-80 leading-relaxed mb-6 mt-3">
          Track inventory, receive orders, and get real-time insights all in one place.
        </p>

        {/* Playful Free Badge */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-10 text-2xl sm:text-3xl font-black font-display tracking-tight">
          <span className="text-carbon-black opacity-60 line-through decoration-4 sm:decoration-[6px] decoration-amber-flame -rotate-3">
            For a fee
          </span>
          <span className="bg-cool-horizon text-carbon-black px-6 py-2 rounded-2xl brutalist-border rotate-3 shadow-[4px_4px_0px_rgba(26,26,26,1)] animate-[bounce_4s_infinite]">
            For FREE! 🚀
          </span>
        </div>

       <div id="app-download">
         <AppLinks/>
       </div>

        {/* Phone Screen Preview */}
       
      </div>
    </header>
  );
};

export default Header;
