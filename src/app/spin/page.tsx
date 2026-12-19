import Link from "next/link";
import type { Metadata } from "next";
import { getSpinSlices } from "../../utils/marketplace";
import Wheel from "./Wheel";

export const metadata: Metadata = {
  title: "Spin the wheel | MABKET",
  description: "Spin the MABKET wheel and see what you win.",
};

// Prizes change in the admin app: always read the current ones
export const dynamic = "force-dynamic";

export default async function SpinPage() {
  const slices = await getSpinSlices();
  return (
    <main className="min-h-screen bg-platinum flex flex-col items-center p-4 sm:p-6 relative overflow-hidden font-sans text-carbon-black">
      <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-cool-horizon blur-3xl opacity-40 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-56 h-56 rounded-full bg-amber-flame blur-3xl opacity-30 pointer-events-none" />
      <div className="relative z-10 w-full max-w-xl flex flex-col items-center">
        <Link href="/" className="mb-8 font-bold hover:underline decoration-sapphire decoration-4 underline-offset-4">
          ← Back to home
        </Link>
        <h1 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tighter text-center leading-none mb-3">
          Spin the <span className="text-sapphire">wheel</span>
        </h1>
        <p className="text-lg font-medium opacity-80 text-center mb-8">Give it a spin and see where it lands.</p>
        {slices === null ? (
          <p className="font-semibold text-center">The wheel isn&apos;t available right now. Please try again later.</p>
        ) : slices.length === 0 ? (
          <p className="font-semibold text-center">There are no prizes on the wheel yet. Check back soon.</p>
        ) : (
          <div className="w-full rounded-[32px] bg-sapphire border-4 border-carbon-black shadow-[8px_8px_0_#1A1A1A] px-4 pt-10 pb-6 sm:px-8">
            <Wheel slices={slices} />
          </div>
        )}
      </div>
    </main>
  );
}
