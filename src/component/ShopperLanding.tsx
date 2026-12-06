"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Clapperboard, MessageCircle, PackageCheck, ShieldCheck, Store } from "lucide-react";
import AppLinks from "./AppLinks";
import { SHOPPER_ANDROID, SHOPPER_IOS, storeForDevice } from "../utils/stores";

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    Icon: Store,
    title: "Shop from vendors near you",
    description: "Discover real businesses in your area and follow the ones you love.",
    color: "bg-amber-flame text-carbon-black",
  },
  {
    Icon: MessageCircle,
    title: "Chat with the seller",
    description: "Ask questions, check sizes or bargain before you buy.",
    color: "bg-cool-horizon text-carbon-black",
  },
  {
    Icon: ShieldCheck,
    title: "Pay safely",
    description: "Secure checkout. Your money is protected until your order arrives.",
    color: "bg-white text-carbon-black",
  },
  {
    Icon: PackageCheck,
    title: "Track every order",
    description: "Know where your order is, from checkout to your doorstep.",
    color: "bg-platinum text-carbon-black",
  },
];

const ShopperLanding = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Phones go straight to their store; replace() so "back" doesn't bounce them here again.
  useEffect(() => {
    const store = storeForDevice();
    if (store) window.location.replace(store);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".shopper-hero > *", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12, ease: "back.out(1.4)", delay: 0.2 });
      gsap.fromTo(
        ".shopper-card",
        { y: 100, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "back.out(1.2)",
          scrollTrigger: { trigger: ".shopper-grid", start: "top 80%" },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-platinum font-sans text-carbon-black relative overflow-hidden pt-6">
      <div className="absolute top-20 right-10 w-40 h-40 rounded-full bg-amber-flame blur-3xl opacity-40 pointer-events-none" />
      <div className="absolute top-80 left-10 w-56 h-56 rounded-full bg-cool-horizon blur-3xl opacity-50 pointer-events-none" />

      <nav className="relative z-50 mx-auto flex w-[92%] sm:w-[90%] max-w-6xl items-center justify-between rounded-full brutalist-card bg-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/image/logo.png" alt="" className="h-8 sm:h-12 w-auto object-contain" />
          <span className="font-display font-bold text-xl sm:text-2xl tracking-tighter">MABKET</span>
        </div>
        <a href="#download" className="rounded-full bg-amber-flame px-4 py-2 sm:px-8 sm:py-3 text-xs sm:text-sm font-display font-bold text-black transition-transform hover:scale-105 active:scale-95">
          Get the App
        </a>
      </nav>

      <main className="relative z-10">
        <section className="shopper-hero mx-auto max-w-5xl px-6 pt-20 pb-16 text-center flex flex-col items-center">
          <span className="inline-block bg-cool-horizon text-carbon-black px-4 py-2 rounded-full font-bold text-sm uppercase tracking-wider brutalist-border rotate-[-3deg] mb-8">
            Shop from reels
          </span>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black leading-[1.1] tracking-tighter uppercase mb-6">
            Watch it. Love it. <br className="hidden md:block" />
            <span className="inline-block bg-amber-flame px-4 rounded-full border-4 border-carbon-black -rotate-2">Buy it.</span>
          </h1>
          <p className="max-w-2xl text-lg sm:text-2xl font-medium opacity-80 leading-relaxed">
            Scroll short videos from local vendors and add what you love to your cart, right from the reel.
          </p>
          <AppLinks ios={SHOPPER_IOS} android={SHOPPER_ANDROID} />
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-24 sm:px-8 lg:px-12">
          <h2 className="sr-only">Why shop on Mabket</h2>
          <div className="shopper-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[minmax(250px,auto)]">
            <article className="shopper-card md:col-span-2 lg:col-span-4 rounded-3xl brutalist-border brutalist-shadow bg-sapphire text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center gap-8">
              <div className="shrink-0 w-24 h-24 rounded-3xl bg-white brutalist-border flex items-center justify-center -rotate-6">
                <Clapperboard className="h-12 w-12 text-carbon-black" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-3xl sm:text-4xl font-bold leading-tight mb-3">Shop straight from reels</h3>
                <p className="font-medium opacity-90 text-lg sm:text-xl mb-6 max-w-2xl">
                  Your For You feed is full of real products from real shops. See it in action, then tap to add it to your cart without leaving the video.
                </p>
                <ul className="flex flex-wrap gap-3 font-bold text-sm text-carbon-black">
                  {["Tap to add to cart", "Like & share", "Follow your favourite shops"].map((chip) => (
                    <li key={chip} className="bg-white px-4 py-2 rounded-full border-2 border-carbon-black">{chip}</li>
                  ))}
                </ul>
              </div>
            </article>

            {features.map(({ Icon, title, description, color }) => (
              <article
                key={title}
                className={`shopper-card rounded-3xl brutalist-border brutalist-shadow p-8 flex flex-col justify-between ${color}`}
              >
                <div className="mb-8 w-16 h-16 rounded-2xl bg-white brutalist-border flex items-center justify-center rotate-[-5deg]">
                  <Icon className="h-8 w-8 text-carbon-black" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold leading-tight mb-3">{title}</h3>
                  <p className="font-medium opacity-90 text-lg">{description}</p>
                </div>
              </article>
            ))}

            <div id="download" className="shopper-card scroll-mt-8 md:col-span-2 lg:col-span-4 brutalist-border brutalist-shadow rounded-3xl bg-carbon-black p-8 sm:p-12 text-center">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-platinum mb-2">Download Mabket</h2>
              <p className="text-lg font-medium text-platinum opacity-80">Free on iOS and Android.</p>
              <AppLinks ios={SHOPPER_IOS} android={SHOPPER_ANDROID} />
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t-[3px] border-carbon-black py-8 px-6 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 font-bold text-sm">
        <span>© {new Date().getFullYear()} Mabket</span>
        <Link href="/privacy" className="py-1 hover:underline decoration-amber-flame decoration-4 underline-offset-4">Privacy</Link>
        <Link href="/contact" className="py-1 hover:underline decoration-amber-flame decoration-4 underline-offset-4">Contact</Link>
      </footer>
    </div>
  );
};

export default ShopperLanding;
