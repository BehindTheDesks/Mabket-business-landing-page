"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import type { SpinSlice } from "../../utils/marketplace";
import { sounds } from "./sound";
import { isPlayerId } from "./contact";

const PLAYER_KEY = "spin-player";

type SpinReply = { id: string; label: string; left: number } | { left: number } | { error: string; code: string };

async function askWheel(body: object): Promise<SpinReply> {
  try {
    const res = await fetch("/api/spin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await res.json();
  } catch (e) {
    console.error("Spin request failed", e);
    return { code: "failed", error: "We couldn't reach the wheel. Check your connection and try again." };
  }
}

type Phase = "idle" | "spinning" | "won";
type Plan = { from: number; dist: number; start: number; dur: number; done: () => void };

const TOP_SPEED = 900; // degrees a second while the server picks
const BULBS = 24;

/** Dark text on light slices, white on dark ones (WCAG relative luminance) */
function textOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#1A1A1A" : "#FFFFFF";
}

/** Point on a circle, clockwise from the top */
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(3)} ${(r * Math.sin(a)).toFixed(3)}`;
};
const mod = (n: number, m: number) => ((n % m) + m) % m;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The sounds, unless the visitor has muted them (remembered on this device) */
function useSound() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(localStorage.getItem("spin-sound") !== "off"), []);
  const play = (name: keyof typeof sounds) => () => on && sounds[name]();
  return {
    on,
    toggle: () => setOn((v) => (localStorage.setItem("spin-sound", v ? "off" : "on"), !v)),
    tick: play("tick"),
    whoosh: play("whoosh"),
    win: play("win"),
    sorry: play("sorry"),
    miss: play("miss"),
  };
}

/** Slices that mean no prize get the sad trombone instead of the fanfare */
const NO_PRIZE = /try again|no luck|better luck|so close|no prize|nothing|sorry/i;

export default function Wheel({ slices }: { slices: SpinSlice[] }) {
  const size = 360 / slices.length;
  const [phase, setPhase] = useState<Phase>("idle");
  const [winner, setWinner] = useState<number | null>(null);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [noPrize, setNoPrize] = useState(false);
  // Who's playing: an anonymous ID kept in this browser, and how many spins they have left (null until checked)
  const [contact, setContact] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const sound = useSound();

  const wheel = useRef<SVGGElement>(null);
  const pointer = useRef<SVGSVGElement>(null);
  const angle = useRef(0);
  const speed = useRef(0);
  const plan = useRef<Plan | null>(null);
  const waiting = useRef(false);
  const phaseRef = useRef<Phase>("idle");
  const drag = useRef<{ last: number; time: number; v: number } | null>(null);
  const under = useRef(-1);
  const soundRef = useRef(sound);
  soundRef.current = sound;
  phaseRef.current = phase;

  // One animation loop: idle drift, spin-up while the server picks, then a smooth stop on the prize
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let prev = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const p = plan.current;
      if (p) {
        const t = Math.min(1, (now - p.start) / p.dur);
        angle.current = p.from + p.dist * (1 - (1 - t) ** 3);
        if (t === 1) {
          plan.current = null;
          p.done();
        }
      } else if (waiting.current && !reduce) {
        speed.current = Math.min(TOP_SPEED, speed.current + 1400 * dt);
        angle.current += speed.current * dt;
      } else if (!drag.current && !reduce && phaseRef.current !== "spinning") {
        angle.current += 6 * dt;
      }
      wheel.current?.setAttribute("transform", `rotate(${angle.current.toFixed(2)})`);
      // A click and a flick of the pointer each time a slice edge passes it
      const i = Math.floor(mod(-angle.current, 360) / size);
      if (i !== under.current) {
        if (under.current !== -1 && (p || waiting.current || drag.current)) {
          soundRef.current.tick();
          pointer.current?.animate([{ transform: "rotate(-22deg)" }, { transform: "rotate(0)" }], { duration: 140, easing: "ease-out" });
        }
        under.current = i;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [size]);

  // No sign-up: spins are counted per browser
  useEffect(() => {
    let id = localStorage.getItem(PLAYER_KEY);
    if (!isPlayerId(id)) localStorage.setItem(PLAYER_KEY, (id = `anon:${crypto.randomUUID()}`));
    void askWheel({ contact: id, check: true }).then((reply) => {
      if ("error" in reply) return setError(reply.error);
      if ("left" in reply) setLeft(reply.left);
      setContact(id);
    });
  }, []);

  /** Glide from the current angle to `to` (mod 360), starting at the wheel's current speed */
  const glide = (land: number, done: () => void) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const v = Math.max(speed.current, 300);
    let dist = mod(-land - angle.current, 360);
    if (reduce) return (plan.current = { from: angle.current, dist, start: performance.now(), dur: 700, done });
    while (dist < v * 1.6) dist += 360;
    // Ease-out cubic starts at 3 × dist / dur: matching the current speed means no jolt
    plan.current = { from: angle.current, dist, start: performance.now(), dur: (3 * dist * 1000) / v, done };
  };

  const spin = async (flick = 0) => {
    if (phaseRef.current === "spinning") return;
    if (!contact) return;
    if (left === 0) return setError("You've used all your spins. Thanks for playing!");
    setPhase("spinning");
    phaseRef.current = "spinning";
    setWinner(null);
    setResult("");
    setError("");
    speed.current = Math.max(flick, 200);
    waiting.current = true;
    soundRef.current.whoosh();
    const [won] = await Promise.all([askWheel({ contact }), sleep(700)]);
    waiting.current = false;
    if ("error" in won || !("id" in won)) {
      const message = "error" in won ? won.error : "The wheel got stuck. Try again.";
      if ("code" in won && won.code === "no_spins") setLeft(0);
      plan.current = { from: angle.current, dist: speed.current * 0.6, start: performance.now(), dur: 1800, done: () => {
        setError(message);
        setPhase("idle");
        soundRef.current.miss();
      } };
      return;
    }
    const index = slices.findIndex((s) => s.id === won.id);
    // A prize added after this page loaded isn't drawn: land anywhere and say what they won
    const land = index < 0 ? 0 : index * size + size / 2 + (Math.random() - 0.5) * size * 0.7;
    glide(land, () => {
      setLeft(won.left);
      setWinner(index < 0 ? null : index);
      setResult(won.label);
      setHistory((h) => [won.label, ...h].slice(0, 6));
      const lost = NO_PRIZE.test(won.label);
      setNoPrize(lost);
      setPhase("won");
      if (lost) {
        soundRef.current.sorry();
        navigator.vibrate?.(120);
      } else {
        soundRef.current.win();
        navigator.vibrate?.([30, 40, 60]);
      }
      if (!lost && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        confetti({ particleCount: 160, spread: 90, origin: { y: 0.55 }, colors: ["#0052CC", "#66A9FF", "#FFB800", "#FFFFFF"] });
      }
    });
  };

  // Drag the wheel round; let go with a flick to spin it
  const pointerAngle = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const onDown = (e: React.PointerEvent) => {
    if (phaseRef.current === "spinning" || !contact || left === 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { last: pointerAngle(e), time: performance.now(), v: 0 };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const a = pointerAngle(e);
    const now = performance.now();
    const delta = mod(a - d.last + 180, 360) - 180;
    angle.current += delta;
    d.v = d.v * 0.5 + (delta / Math.max(1, now - d.time)) * 1000 * 0.5;
    d.last = a;
    d.time = now;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && Math.abs(d.v) > 240 && performance.now() - d.time < 120) spin(Math.min(TOP_SPEED, Math.abs(d.v)));
  };

  return (
    <div className="spin-root flex flex-col items-center gap-6 w-full" data-phase={phase}>
      <style>{`
        .spin-root .bulb { fill: #FFB800; animation: spin-blink 1.2s steps(1) infinite; }
        .spin-root .bulb.odd { animation-delay: -0.6s; }
        .spin-root[data-phase="spinning"] .bulb { animation-duration: 0.24s; }
        .spin-root[data-phase="spinning"] .bulb.odd { animation-delay: -0.12s; }
        .spin-root[data-phase="won"] .bulb { animation-duration: 0.4s; animation-delay: 0s; }
        @keyframes spin-blink { 0% { fill: #FFB800; } 50% { fill: #FFF3CC; } }
        .spin-root .slice { transition: opacity 400ms; }
        .spin-root .win-edge { animation: spin-pulse 0.8s ease-in-out infinite alternate; }
        @keyframes spin-pulse { from { stroke-width: 2; } to { stroke-width: 5; } }
        .spin-root .reveal { animation: spin-pop 500ms cubic-bezier(0.2, 1.6, 0.4, 1); }
        @keyframes spin-pop { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .spin-root .bulb, .spin-root .win-edge, .spin-root .reveal { animation: none; }
        }
      `}</style>

      <div className="relative w-full max-w-[min(88vw,440px)] aspect-square select-none">
        {/* The pointer: flicks as each slice passes */}
        <svg ref={pointer} viewBox="0 0 40 48" className="absolute left-1/2 -top-4 z-10 w-11 h-14 -ml-[22px] drop-shadow-[0_3px_0_#1A1A1A]" style={{ transformOrigin: "50% 20%" }} aria-hidden>
          <path d="M20 46 L5 12 A15 15 0 1 1 35 12 Z" fill="#FFB800" stroke="#1A1A1A" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="20" cy="15" r="5" fill="#1A1A1A" />
        </svg>

        <svg
          viewBox="-120 -120 240 240"
          className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          role="img"
          aria-label={`A prize wheel with ${slices.length} prizes: ${slices.map((s) => s.label).join(", ")}`}
        >
          <defs>
            <radialGradient id="spin-gloss" cx="35%" cy="25%" r="80%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
            </radialGradient>
          </defs>
          {/* Rim and lights */}
          <circle r="117" fill="#1A1A1A" />
          <circle r="110" fill="#0B3D91" />
          {Array.from({ length: BULBS }, (_, i) => {
            const [x, y] = at((i * 360) / BULBS, 110).split(" ");
            return <circle key={i} cx={x} cy={y} r="3.6" className={`bulb${i % 2 ? " odd" : ""}`} stroke="#1A1A1A" strokeWidth="1" />;
          })}
          <circle r="102" fill="#1A1A1A" />

          <g ref={wheel}>
            {slices.map((s, i) => {
              const from = i * size;
              const dim = winner !== null && winner !== i;
              const d = slices.length === 1 ? undefined : `M0 0 L${at(from, 100)} A100 100 0 ${size > 180 ? 1 : 0} 1 ${at(from + size, 100)} Z`;
              return (
                <g key={s.id} className="slice" style={{ opacity: dim ? 0.35 : 1 }}>
                  {d ? <path d={d} fill={s.color} stroke="#1A1A1A" strokeWidth="1.2" /> : <circle r="100" fill={s.color} />}
                  {winner === i && d && <path d={d} fill="none" stroke="#FFB800" className="win-edge" strokeLinejoin="round" />}
                  <text
                    transform={`rotate(${from + size / 2 - 90}) translate(90 0)`}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fill={textOn(s.color)}
                    fontSize={slices.length > 10 ? 7 : 9}
                    fontWeight={800}
                    style={{ fontFamily: "var(--font-space-grotesk), sans-serif" }}
                  >
                    {s.label.length > 16 ? `${s.label.slice(0, 15)}…` : s.label}
                  </text>
                </g>
              );
            })}
          </g>
          <circle r="100" fill="url(#spin-gloss)" pointerEvents="none" />

          {/* The hub: tap it to spin too (the Spin button is the keyboard way) */}
          <g onClick={() => spin()} className={phase === "spinning" ? "" : "cursor-pointer"} aria-hidden>
            <circle r="25" fill="#1A1A1A" />
            <circle r="21" fill="#FFB800" />
            <text textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight={900} fill="#1A1A1A" style={{ fontFamily: "var(--font-space-grotesk), sans-serif" }}>
              SPIN
            </text>
          </g>
        </svg>
      </div>

      {!contact ? (
        !error && <p className="text-sm font-semibold text-white/90 -mt-2">Getting the wheel ready…</p>
      ) : (
        <>
          <p className="text-sm font-semibold text-white/90 -mt-2">
            {left === 0 ? "You've used all your spins. Thanks for playing!" : `${left} ${left === 1 ? "spin" : "spins"} left · tap spin, or flick the wheel`}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => spin()}
              disabled={phase === "spinning" || left === 0}
              className={`min-h-14 px-8 sm:px-12 whitespace-nowrap rounded-full ${left === 0 ? "bg-platinum" : "bg-amber-flame"} text-carbon-black text-xl font-black uppercase tracking-wide border-4 border-carbon-black shadow-[4px_4px_0_#1A1A1A] transition-transform hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:shadow-none disabled:translate-x-1 disabled:translate-y-1 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white`}
            >
              {phase === "spinning" ? "Spinning…" : left === 0 ? "No spins left" : phase === "won" ? "Spin again" : "Spin"}
            </button>
            <button
              type="button"
              onClick={sound.toggle}
              aria-pressed={sound.on}
              aria-label="Sound"
              className="w-14 h-14 rounded-full bg-white text-carbon-black border-4 border-carbon-black text-xl flex items-center justify-center focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span aria-hidden>{sound.on ? "🔊" : "🔇"}</span>
            </button>
          </div>
        </>
      )}

      <div className="min-h-[104px] w-full flex justify-center">
        <div role="status" aria-live="polite" className="contents">
          {result && (
            <div key={history.length} className="reveal w-full max-w-sm rounded-3xl bg-white text-carbon-black border-4 border-carbon-black shadow-[6px_6px_0_#1A1A1A] px-6 py-4 text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-sapphire">{noPrize ? "So close!" : "You got"}</p>
              <p className="font-display text-3xl font-black leading-tight break-words">{result}</p>
            </div>
          )}
        </div>
        {error && <p role="alert" className="self-start font-semibold text-center text-carbon-black bg-white rounded-xl px-4 py-3 border-2 border-carbon-black">{error}</p>}
      </div>

      {history.length > 1 && (
        <div className="w-full text-center">
          <h2 className="text-sm font-bold uppercase tracking-widest text-white/90 mb-2">Your spins</h2>
          <ul className="flex flex-wrap justify-center gap-2">
            {history.map((h, i) => (
              <li key={`${i}-${h}`} className={`rounded-full px-3 py-1 text-sm font-bold border-2 border-carbon-black ${i === 0 ? "bg-amber-flame text-carbon-black" : "bg-white/90 text-carbon-black"}`}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
