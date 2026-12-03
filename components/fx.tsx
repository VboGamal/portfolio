"use client"

import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react"
import Lenis from "lenis"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/*  Smooth scroll (Lenis) – also handles #anchor links                 */
/* ------------------------------------------------------------------ */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    document.documentElement.style.scrollBehavior = "auto"
    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -72 }, wheelMultiplier: 1 })
    let id = 0
    const raf = (t: number) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
      document.documentElement.style.scrollBehavior = ""
    }
  }, [])
  return null
}

/* ------------------------------------------------------------------ */
/*  Neon scroll progress bar                                           */
/* ------------------------------------------------------------------ */
export function NeonProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-primary via-accent to-[hsl(var(--neon-pink))] shadow-[0_0_12px_hsl(var(--primary))]"
    />
  )
}

/* ------------------------------------------------------------------ */
/*  Neon cursor (desktop / fine pointers only)                         */
/* ------------------------------------------------------------------ */
export function NeonCursor() {
  const [enabled, setEnabled] = useState(false)
  const [hover, setHover] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 350, damping: 30, mass: 0.4 })
  const ry = useSpring(y, { stiffness: 350, damping: 30, mass: 0.4 })

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fine || reduced) return
    setEnabled(true)
    document.documentElement.classList.add("has-neon-cursor")
    const move = (e: globalThis.PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const t = e.target as HTMLElement | null
      setHover(!!t?.closest("a,button,[data-cursor='hover'],input,textarea,select,label"))
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => {
      window.removeEventListener("pointermove", move)
      document.documentElement.classList.remove("has-neon-cursor")
    }
  }, [x, y])

  if (!enabled) return null
  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ x, y }}
        className="pointer-events-none fixed left-0 top-0 z-[100] -ml-1 -mt-1 size-2 rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary))]"
      />
      <motion.div
        aria-hidden="true"
        style={{ x: rx, y: ry }}
        animate={{ scale: hover ? 1.9 : 1, opacity: hover ? 1 : 0.55 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="pointer-events-none fixed left-0 top-0 z-[100] -ml-5 -mt-5 size-10 rounded-full border border-primary/70 mix-blend-screen shadow-[0_0_18px_hsl(var(--primary)/.45),inset_0_0_12px_hsl(var(--accent)/.35)]"
      />
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  3D tilt card with holographic glare                                */
/* ------------------------------------------------------------------ */
type TiltProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children: ReactNode
  max?: number
  className?: string
  glare?: boolean
}

export function TiltCard({ children, max = 10, className, glare = true, ...rest }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 180, damping: 18 })
  const sy = useSpring(py, { stiffness: 180, damping: 18 })
  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const gx = useTransform(sx, (v) => `${v * 100}%`)
  const gy = useTransform(sy, (v) => `${v * 100}%`)
  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, hsl(var(--primary) / .22), hsl(var(--accent) / .12) 35%, transparent 60%)`

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const reset = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div className="[perspective:1100px]">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={cn("relative will-change-transform", className)}
        {...rest}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 [.group:hover_&]:opacity-100"
          />
        )}
      </motion.div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  3D letter-flip reveal for headings                                 */
/* ------------------------------------------------------------------ */
export function FlipText({
  text,
  className,
  delay = 0,
  as = "span",
}: {
  text: string
  className?: string
  delay?: number
  as?: "span" | "div"
}) {
  const Tag = as === "div" ? motion.div : motion.span
  return (
    <Tag
      className={cn("inline-block [perspective:800px]", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: 0.035, delayChildren: delay }}
      aria-label={text}
    >
      {text.split(" ").map((word, wi) => (
        <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {Array.from(word).map((ch, ci) => (
            <motion.span
              key={ci}
              className="inline-block origin-bottom [transform-style:preserve-3d]"
              variants={{
                hidden: { opacity: 0, rotateX: -95, y: "0.4em", filter: "blur(6px)" },
                show: { opacity: 1, rotateX: 0, y: 0, filter: "blur(0px)", transition: { type: "spring", damping: 14, stiffness: 140 } },
              }}
            >
              {ch}
            </motion.span>
          ))}
          {wi < text.split(" ").length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  )
}

/* ------------------------------------------------------------------ */
/*  Section wrapper that tilts in from depth as it enters              */
/* ------------------------------------------------------------------ */
export function DepthSection({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1])
  const y = useTransform(scrollYProgress, [0, 1], [80, 0])
  return (
    <section ref={ref} id={id} className="relative [perspective:1400px]">
      <motion.div style={{ rotateX, scale, opacity, y, transformOrigin: "50% 0%" }} className={className}>
        {children}
      </motion.div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Infinite neon marquee                                              */
/* ------------------------------------------------------------------ */
export function Marquee({ items, reverse = false, className }: { items: string[]; reverse?: boolean; className?: string }) {
  const row = [...items, ...items]
  return (
    <div className={cn("marquee group relative flex overflow-hidden", className)}>
      <div className={cn("marquee-track flex shrink-0 items-center gap-10 pr-10", reverse && "[animation-direction:reverse]")}>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            <span>{t}</span>
            <span className="text-primary">✦</span>
          </span>
        ))}
      </div>
      <div aria-hidden="true" className={cn("marquee-track flex shrink-0 items-center gap-10 pr-10", reverse && "[animation-direction:reverse]")}>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            <span>{t}</span>
            <span className="text-primary">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Magnetic button wrapper                                            */
/* ------------------------------------------------------------------ */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(0, { stiffness: 200, damping: 15 })
  const y = useSpring(0, { stiffness: 200, damping: 15 })
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className="inline-block"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}
