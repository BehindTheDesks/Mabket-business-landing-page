import Link from "next/link";
import AppLinks from "./AppLinks";
import { SHOPPER_ANDROID, SHOPPER_IOS } from "../utils/stores";

type Props = {
  /** Small chip above the title, e.g. "Product" */
  label: string;
  title: string;
  subtitle?: string;
  price?: string;
  image?: string | null;
  /** Round avatar-style image (shop logos) instead of a large photo */
  round?: boolean;
};

/**
 * The page a shared mabket.app link shows when the app isn't installed (with it installed, the phone opens
 * the app instead and this page never loads): a preview of what was shared and the store buttons.
 */
export default function SharePreview({ label, title, subtitle, price, image, round }: Props) {
  return (
    <div className="min-h-screen bg-platinum font-sans text-carbon-black relative overflow-hidden pt-6 flex flex-col">
      <div className="absolute top-20 right-10 w-40 h-40 rounded-full bg-amber-flame blur-3xl opacity-40 pointer-events-none" />
      <div className="absolute top-80 left-10 w-56 h-56 rounded-full bg-cool-horizon blur-3xl opacity-50 pointer-events-none" />

      <nav className="relative z-50 mx-auto flex w-[92%] sm:w-[90%] max-w-6xl items-center justify-between rounded-full brutalist-card bg-white px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/shop" className="flex items-center gap-2 sm:gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/image/logo.png" alt="" className="h-8 sm:h-12 w-auto object-contain" />
          <span className="font-display font-bold text-xl sm:text-2xl tracking-tighter">MABKET</span>
        </Link>
        <a href="#download" className="rounded-full bg-amber-flame px-4 py-2 sm:px-8 sm:py-3 text-xs sm:text-sm font-display font-bold text-black transition-transform hover:scale-105 active:scale-95">
          Get the App
        </a>
      </nav>

      <main className="relative z-10 flex-1 mx-auto w-full max-w-xl px-6 py-12 sm:py-16">
        <article className="rounded-3xl brutalist-border brutalist-shadow bg-white overflow-hidden">
          {image && !round && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="w-full aspect-square object-cover border-b-[3px] border-carbon-black bg-platinum" />
          )}
          <div className="p-8 flex flex-col items-start gap-4">
            {image && round && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" className="w-24 h-24 rounded-full object-cover brutalist-border bg-platinum" />
            )}
            <span className="bg-cool-horizon px-4 py-1.5 rounded-full font-bold text-sm uppercase tracking-wider border-2 border-carbon-black -rotate-2">
              {label}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-black leading-tight break-words w-full">{title}</h1>
            {price && (
              <p className="bg-amber-flame px-4 py-1 rounded-full font-display font-bold text-xl border-2 border-carbon-black">{price}</p>
            )}
            {subtitle && <p className="text-lg font-medium opacity-80">{subtitle}</p>}
          </div>
        </article>

        <section id="download" className="scroll-mt-8 mt-10 rounded-3xl brutalist-border brutalist-shadow bg-carbon-black p-8 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-platinum mb-2">See it on Mabket</h2>
          <p className="text-lg font-medium text-platinum opacity-80">Get the free app to watch, chat and buy.</p>
          <AppLinks ios={SHOPPER_IOS} android={SHOPPER_ANDROID} />
        </section>
      </main>

      <footer className="relative z-10 border-t-[3px] border-carbon-black py-8 px-6 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 font-bold text-sm">
        <span>© {new Date().getFullYear()} Mabket</span>
        <Link href="/privacy" className="py-1 hover:underline decoration-amber-flame decoration-4 underline-offset-4">Privacy</Link>
        <Link href="/contact" className="py-1 hover:underline decoration-amber-flame decoration-4 underline-offset-4">Contact</Link>
      </footer>
    </div>
  );
}
