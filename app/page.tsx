"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BriefcaseBusiness,
  Compass,
  Download,
  ExternalLink,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MonitorPlay,
  Phone,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react"
import { useState } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { ROICalculator } from "@/components/roi-calculator"
import { Testimonials } from "@/components/testimonials"
import { ShowcaseStack } from "@/components/showcase-stack"
import { ContactForm } from "@/components/contact-form"
import { DepthSection, FlipText, Magnetic, Marquee, TiltCard } from "@/components/fx"

const navItems = [
  ["About", "about"],
  ["Vision", "vision"],
  ["Services", "services"],
  ["Portfolio", "portfolio"],
  ["Contact", "contact"],
]

const services = [
  { icon: Target, number: "01", title: "Performance Marketing & Ads", text: "Campaign systems built around clear objectives, sharp creative, and measurable growth." },
  { icon: BarChart3, number: "02", title: "Full-Funnel Media Buying", text: "From first touch to final conversion, I connect the journey so every step works harder." },
  { icon: Instagram, number: "03", title: "Social Media Management", text: "Brand worlds that stay consistent, relevant, and impossible to scroll past." },
  { icon: Search, number: "04", title: "Local SEO & Digital Profiling", text: "Make the right local customers find, trust, and choose your business." },
  { icon: Compass, number: "05", title: "Marketing Consultant", text: "Practical strategy, positioning, and frameworks to turn scattered ideas into momentum." },
  { icon: MonitorPlay, number: "06", title: "Video Editing & 3D Ads", text: "Cinematic motion and CGI product stories designed to make attention stick." },
]

const experience = [
  { year: "2025 — Present", role: "Co-Founder & Digital Marketing Strategist", company: "Optix Media", detail: "Built the agency identity, service systems, client proposals, and a collaborative 4-person workflow." },
  { year: "2025 — Present", role: "Social Media & Ads Manager", company: "Abdelbary Photography", detail: "Managed the brand presence, content distribution, and paid campaigns to drive awareness and bookings." },
  { year: "2024 — Present", role: "Business Development Member", company: "SPE CUFE Student Chapter", detail: "Created media partnership proposals and supported strategic planning for large-scale student initiatives." },
]

const strategySkills = ["Meta Ads", "TikTok Ads", "Local SEO", "SOSTAC", "SCQA Frameworks", "B2B Development"]
const creativeSkills = ["3D CGI Commercials", "Blender & Cycles", "DaVinci Resolve", "Adobe Premiere Pro", "Python", "HTML / CSS"]
const marqueeA = ["Performance Marketing", "Meta Ads", "TikTok Ads", "3D CGI Commercials", "Local SEO", "Media Buying", "Brand Strategy"]
const marqueeB = ["Blender & Cycles", "DaVinci Resolve", "Color Grading", "SOSTAC", "Full-Funnel", "Social Media", "Optix Media"]

function HudCorners() {
  return (
    <>
      <span className="hud-corner left-0 top-0 border-l border-t" />
      <span className="hud-corner right-0 top-0 border-r border-t" />
      <span className="hud-corner bottom-0 left-0 border-b border-l" />
      <span className="hud-corner bottom-0 right-0 border-b border-r" />
    </>
  )
}

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)

  return (
    <main className="min-h-screen overflow-x-clip text-foreground">
      {/* ============================== HEADER ============================== */}
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto mt-3 flex max-w-7xl items-center justify-between gap-4 border border-foreground/10 bg-background/55 px-4 py-3 backdrop-blur-xl sm:mx-4 lg:mx-auto lg:px-6 hud-clip">
          <Link href="#top" className="group flex items-center gap-3" onClick={() => setMenuOpen(false)}>
            <span className="relative grid size-9 place-items-center bg-gradient-to-br from-primary to-accent font-mono text-sm font-bold text-primary-foreground shadow-[0_0_20px_hsl(var(--primary)/.6)] transition-transform duration-500 group-hover:rotate-[360deg]">AG</span>
            <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-[0.22em] sm:block">Ahmad Gamal Eldin</span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
            {navItems.map(([label, id]) => (
              <Link key={id} href={`#${id}`} className="group relative font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/60 transition-colors hover:text-primary">
                {label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-primary shadow-[0_0_8px_hsl(var(--primary))] transition-transform group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-5 md:flex">
            <ThemeToggle />
            <a href="./AHMED_GAMAL_ELDIN_CV.pdf" target="_blank" className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/70 hover:text-primary">CV <Download className="size-4" /></a>
            <Link href="#contact" className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-primary neon-text">Let&apos;s talk <ArrowUpRight className="size-4" /></Link>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <a href="./AHMED_GAMAL_ELDIN_CV.pdf" target="_blank" className="grid size-10 place-items-center border border-foreground/15 transition-colors hover:border-primary hover:text-primary" aria-label="Download CV"><Download className="size-4" /></a>
            <ThemeToggle />
            <button className="grid size-10 place-items-center border border-foreground/15" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menuOpen && (
          <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass mx-4 mt-2 flex flex-col gap-5 px-5 py-6 md:hidden">
            {navItems.map(([label, id], i) => (
              <Link key={id} href={`#${id}`} onClick={() => setMenuOpen(false)} className="font-mono text-sm uppercase tracking-[0.2em] text-foreground/75 hover:text-primary">
                <span className="mr-3 text-primary">0{i + 1}</span>{label}
              </Link>
            ))}
          </motion.nav>
        )}
      </header>

      {/* ============================== HERO ============================== */}
      <section id="top" className="relative flex min-h-[100svh] items-center px-5 pb-20 pt-32 lg:px-10">
        <div className="mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="mb-7 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
              <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-primary" /></span>
              Digital marketing <span className="text-foreground/30">//</span> 01
            </motion.div>
            <h1 className="max-w-4xl text-5xl font-bold leading-[.95] tracking-[-.06em] sm:text-7xl lg:text-[6.4rem]">
              <FlipText as="div" text="Hello, everyone." />
              <div>
                <FlipText text="I am" delay={0.35} />{" "}
                <FlipText text="Ahmad" delay={0.5} className="text-gradient neon-text" />
              </div>
              <FlipText as="div" text="Gamal Eldin" delay={0.7} />
            </h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.6 }} className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/65">
              Digital Marketing Strategist <span className="text-primary">&amp;</span> Co-founder of Optix Media
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.6 }} className="mt-10 flex flex-wrap gap-4">
              <Magnetic><Link href="#contact" className="btn-neon group">Let&apos;s work together <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" /></Link></Magnetic>
              <Magnetic><Link href="#portfolio" className="btn-ghost">Explore work <ArrowDownRight className="size-4" /></Link></Magnetic>
              <Magnetic><a href="https://wa.me/201020004809" target="_blank" rel="noreferrer" className="btn-ghost !border-[#25D366]/40 !text-[#25D366] hover:!bg-[#25D366]/10"><MessageCircle className="size-4" /> WhatsApp</a></Magnetic>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="mt-14 grid max-w-lg grid-cols-3 gap-px overflow-hidden border border-foreground/10 bg-foreground/10 font-mono">
              {[["360°", "Solutions"], ["3D", "Storytelling"], ["ROI", "Focused"]].map(([v, l]) => (
                <div key={l} className="bg-background/60 px-4 py-3 backdrop-blur">
                  <p className="text-xl font-bold text-gradient">{v}</p>
                  <p className="text-[10px] uppercase tracking-[.18em] text-foreground/45">{l}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* right column: the blob lives here (rendered by the fixed 3D layer) */}
          <div className="relative hidden h-[560px] lg:block" aria-hidden="true">
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.4 }} className="absolute right-0 top-6 font-mono text-[10px] uppercase tracking-[.25em] text-foreground/50">
              <span className="text-primary">●</span> AG / 2026 <span className="mx-2 text-foreground/25">|</span> render: live
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7 }} className="glass hud-clip absolute bottom-10 left-0 max-w-[230px] p-5">
              <p className="font-mono text-[10px] uppercase tracking-[.22em] text-primary">// manifesto</p>
              <p className="mt-2 text-2xl font-bold leading-none tracking-[-.04em]">Precision<br /><span className="text-gradient">meets</span><br />storytelling.</p>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }} className="absolute bottom-16 right-0 text-right font-mono text-[10px] uppercase tracking-[.22em] text-foreground/45 animate-flicker">
              Optix Media<br /><span className="text-accent">move your cursor ↗</span>
            </motion.div>
          </div>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[.3em] text-foreground/40">
          scroll
          <span className="relative h-10 w-px overflow-hidden bg-foreground/15"><motion.span animate={{ y: ["-100%", "100%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} className="absolute inset-x-0 h-1/2 bg-primary shadow-[0_0_8px_hsl(var(--primary))]" /></span>
        </motion.div>
      </section>

      {/* ============================== MARQUEE + QUOTE ============================== */}
      <section className="relative -rotate-1 border-y border-primary/30 bg-background/70 py-5 backdrop-blur-md">
        <Marquee items={marqueeA} className="font-mono text-sm uppercase tracking-[.2em] text-foreground/80 sm:text-base" />
        <Marquee items={marqueeB} reverse className="mt-3 text-2xl font-bold tracking-[-.03em] text-foreground/25 sm:text-4xl" />
      </section>
      <section className="px-5 py-16 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="max-w-3xl text-2xl font-bold leading-tight tracking-[-.03em] sm:text-4xl">“Marketing doesn&apos;t create demand; <span className="text-gradient">it earns it.</span>”</p>
          <span className="font-mono text-[11px] uppercase tracking-[.25em] text-primary">Clarity / Confidence / Belief</span>
        </div>
      </section>

      {/* ============================== ABOUT ============================== */}
      <DepthSection id="about" className="mx-auto max-w-7xl px-5 py-24 lg:px-10 lg:py-32">
        <div className="glass relative grid gap-14 p-8 sm:p-12 lg:grid-cols-[.7fr_1.3fr]">
          <HudCorners />
          <div>
            <p className="eyebrow">02 / Introduction</p>
            <h2 className="section-title mt-5"><FlipText text="The bigger" /><br /><FlipText text="picture." className="text-gradient" delay={0.2} /></h2>
          </div>
          <div>
            <p className="max-w-3xl text-2xl font-medium leading-tight tracking-[-.03em] text-foreground/90 sm:text-4xl">I build high-converting, comprehensive marketing machines where media buying is just one piece of the bigger picture.</p>
            <p className="mt-8 max-w-2xl text-base leading-8 text-foreground/55">I bridge the gap between creative production and performance marketing. From crafting business strategies and optimizing local SEO, to rendering cinematic CGI product commercials and scaling ad campaigns across Meta and TikTok, I blend engineering precision with high-end storytelling to deliver measurable ROI across the entire funnel.</p>
            <div className="mt-12 grid max-w-xl grid-cols-2 gap-8 border-t border-foreground/15 pt-6 sm:grid-cols-4">
              <div><p className="stat">360°</p><p className="stat-label">Solutions</p></div>
              <div><p className="stat">3D</p><p className="stat-label">Storytelling</p></div>
              <div><p className="stat">ROI</p><p className="stat-label">Focused</p></div>
              <div><p className="stat">01</p><p className="stat-label">Mission</p></div>
            </div>
          </div>
        </div>
      </DepthSection>

      {/* ============================== VISION ============================== */}
      <DepthSection id="vision" className="px-5 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="eyebrow">03 / Work vision</p>
            <div className="mt-8 flex items-center gap-4 text-primary"><Sparkles className="size-8 drop-shadow-[0_0_10px_hsl(var(--primary))]" /><span className="font-mono text-[11px] uppercase tracking-[.22em]">Think beyond the click</span></div>
          </div>
          <div>
            <h2 className="max-w-4xl text-4xl font-bold leading-[.95] tracking-[-.05em] sm:text-6xl"><FlipText text="Engineering precision." /><br /><FlipText text="Cinematic impact." className="text-gradient" delay={0.3} /></h2>
            <p className="mt-9 max-w-2xl text-lg leading-8 text-foreground/60">My vision is to redefine digital marketing by seamlessly merging engineering precision with cinematic visual storytelling. I aim to build data-driven marketing ecosystems and hyper-realistic CGI experiences that empower brands to not just reach their audience, but to leave a lasting, measurable impact.</p>
          </div>
        </div>
      </DepthSection>

      {/* ============================== SERVICES ============================== */}
      <section id="services" className="mx-auto max-w-7xl px-5 py-24 lg:px-10 lg:py-32">
        <div className="mb-14 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">04 / Services offered</p>
            <h2 className="section-title mt-5"><FlipText text="Built to" /><br /><FlipText text="perform." className="text-gradient" delay={0.2} /></h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-foreground/55">A focused set of services for brands that want strategy and execution working as one.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(({ icon: Icon, number, title, text }, i) => (
            <motion.div key={number} initial={{ opacity: 0, y: 40, rotateX: 25 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: i * 0.08, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformPerspective: 1000 }}>
              <TiltCard className="group glass h-full min-h-[260px] overflow-hidden p-7 transition-colors duration-500 hover:border-primary/60">
                <div className="absolute -right-16 -top-16 size-40 rounded-full bg-primary/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative flex items-start justify-between [transform:translateZ(40px)]">
                  <span className="grid size-12 place-items-center border border-primary/40 bg-primary/10 text-primary shadow-[0_0_18px_-4px_hsl(var(--primary))] transition-all duration-500 group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="size-6" /></span>
                  <span className="font-mono text-xs text-foreground/35 group-hover:text-primary">{number}</span>
                </div>
                <h3 className="relative mt-12 max-w-[240px] text-xl font-bold leading-tight tracking-[-.03em] [transform:translateZ(30px)]">{title}</h3>
                <p className="relative mt-4 text-sm leading-6 text-foreground/55 [transform:translateZ(20px)]">{text}</p>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ============================== SHOWCASE ============================== */}
      <section className="px-5 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Visual Case Studies</p>
              <h2 className="section-title mt-5 text-4xl sm:text-6xl"><FlipText text="From concept" /><br /><FlipText text="to" />{" "}<FlipText text="reality." className="text-gradient" delay={0.2} /></h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-foreground/55">Interactive before &amp; after breakdowns across 3D CGI commercial rendering, color grading, and luxury product modeling.</p>
          </div>
          <ShowcaseStack />
        </div>
      </section>

      {/* ============================== PORTFOLIO ============================== */}
      <section id="portfolio" className="px-5 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">05 / Selected work</p>
              <h2 className="section-title mt-5"><FlipText text="Creative" /> <span className="text-gradient">+</span><br /><FlipText text="strategy." delay={0.2} /></h2>
            </div>
            <div className="max-w-md">
              <p className="text-sm leading-6 text-foreground/60">Visual systems and strategic frameworks that turn attention into action.</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[.16em]">
                <a href="https://www.behance.net/gallery/254072341/Dior-Sauvage-CGI-Concept-Commercial" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-foreground/70 transition hover:text-primary">Dior on Behance <ExternalLink className="size-3" /></a>
                <a href="https://www.behance.net/gallery/254073347/Fine-Jewelry-Concept-3D-Ring-Commercial" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-foreground/70 transition hover:text-primary">Ring on Behance <ExternalLink className="size-3" /></a>
                <a href="https://www.behance.net/Ahmed-gamal" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary transition hover:text-accent">More creatives <ExternalLink className="size-3" /></a>
              </div>
            </div>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <TiltCard max={7} onClick={() => setSelectedProject("Sauvage / Dior")} className="portfolio-tile group glass cursor-pointer" data-cursor="hover">
              <div className="tile-art tile-art-sauvage">
                <div className="sauvage-gallery">
                  <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/0007-upscaled.png-wrBu7NVJYVDbO53WsdEMq4VTasQ6O0.jpeg" alt="Sauvage Dior bottle lit in deep blue" />
                  <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/0120-upscaled.png-BUZeicet55wlVNaAYsMwLTHWPrOMLR.jpeg" alt="Sauvage Dior bottle on illuminated rocks" />
                  <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Untitled2-upscaled.png-0P3eNcGMa70ydW8Y6ZQ3O5LOXEALex.jpeg" alt="Sauvage Dior bottle with warm and cool lighting" />
                  <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Untitled6-mGLBEYkBmX2pbE6mCSs71rtS6KrKSR.png" alt="Close-up of a water-dropped Sauvage Dior bottle" />
                  <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Untitled4-udn7cJKq0TW8lKUQMg0h1SKjle74Su.png" alt="Monochrome close-up of Sauvage Dior packaging" />
                  <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202026-08-10%20145613-rYhlhN7bgMhnaMXc0myb6Zga8gY2Iz.png" alt="Sauvage Dior 3D bottle wireframe study" />
                </div>
                <div className="sauvage-overlay"><span>SAUVAGE / DIOR</span><span>Creative study — 2026</span></div>
              </div>
              <div className="flex items-end justify-between p-6">
                <div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">3D / Product visual</p><h3 className="mt-2 text-2xl font-bold tracking-[-.04em]">Sauvage Dior</h3></div>
                <ArrowUpRight className="size-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
              </div>
            </TiltCard>
            <TiltCard max={7} onClick={() => setSelectedProject("Ring Modeling")} className="portfolio-tile group glass cursor-pointer" data-cursor="hover">
              <div className="tile-art tile-art-ring ring-gallery"><div className="ring-art" /></div>
              <div className="flex items-end justify-between p-6">
                <div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">3D / Jewelry study</p><h3 className="mt-2 text-2xl font-bold tracking-[-.04em]">Ring Modeling</h3></div>
                <ArrowUpRight className="size-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
              </div>
            </TiltCard>
            <div className="md:col-span-2">
              <TiltCard max={4} onClick={() => setSelectedProject("Notion Workflows")} className="portfolio-tile group glass cursor-pointer" data-cursor="hover">
                <div className="tile-art tile-art-notion notion-gallery" />
                <div className="flex items-end justify-between p-6">
                  <div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">Systems / Management</p><h3 className="mt-2 text-2xl font-bold tracking-[-.04em]">Notion Workflows</h3></div>
                  <ArrowUpRight className="size-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== EXPERIENCE / SKILLS ============================== */}
      <DepthSection className="mx-auto max-w-7xl px-5 py-24 lg:px-10 lg:py-32">
        <div className="grid gap-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow">06 / Experience</p>
            <h2 className="section-title mt-5"><FlipText text="Proof in" /><br /><FlipText text="motion." className="text-gradient" delay={0.2} /></h2>
            <div className="relative mt-12 flex flex-col border-l border-foreground/15 pl-8">
              {experience.map((item, i) => (
                <motion.article key={item.company} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.6 }} className="relative py-7">
                  <span className="absolute -left-[37px] top-9 size-3 rounded-full border-2 border-primary bg-background shadow-[0_0_12px_hsl(var(--primary))]" />
                  <p className="font-mono text-[11px] uppercase tracking-[.18em] text-primary">{item.year}</p>
                  <h3 className="mt-3 text-xl font-bold tracking-[-.03em]">{item.role}</h3>
                  <p className="mt-1 text-sm font-semibold text-accent">{item.company}</p>
                  <p className="mt-4 max-w-lg text-sm leading-6 text-foreground/55">{item.detail}</p>
                </motion.article>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow">07 / Education &amp; skills</p>
            <div className="glass relative mt-12 p-7">
              <HudCorners />
              <div className="pb-7">
                <p className="font-mono text-[11px] uppercase tracking-[.18em] text-primary">Education</p>
                <div className="mt-5 flex gap-4"><BriefcaseBusiness className="mt-1 size-5 shrink-0 text-accent" /><div><h3 className="font-bold">B.Sc. Electrical Power Engineering</h3><p className="mt-1 text-sm text-foreground/55">Cairo University / Expected 2030</p></div></div>
                <div className="mt-5 flex gap-4"><Sparkles className="mt-1 size-5 shrink-0 text-accent" /><div><h3 className="font-bold">Digital Marketing Track</h3><p className="mt-1 text-sm text-foreground/55">Digital Egypt Pioneers Initiative / Scholarship</p></div></div>
              </div>
              <div className="border-t border-foreground/15 py-7"><p className="font-mono text-[11px] uppercase tracking-[.18em] text-primary">Strategy skills</p><div className="mt-5 flex flex-wrap gap-2">{strategySkills.map((skill) => <span key={skill} className="skill-chip">{skill}</span>)}</div></div>
              <div className="border-t border-foreground/15 pt-7"><p className="font-mono text-[11px] uppercase tracking-[.18em] text-primary">Creative &amp; tech</p><div className="mt-5 flex flex-wrap gap-2">{creativeSkills.map((skill) => <span key={skill} className="skill-chip">{skill}</span>)}</div></div>
            </div>
          </div>
        </div>
      </DepthSection>

      {/* ============================== TESTIMONIALS ============================== */}
      <section className="px-5 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14"><p className="eyebrow">Client Feedback</p><h2 className="section-title mt-5 text-4xl sm:text-6xl"><FlipText text="What they" /> <FlipText text="say." className="text-gradient" delay={0.2} /></h2></div>
          <Testimonials />
        </div>
      </section>

      {/* ============================== ROI ============================== */}
      <section className="px-5 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-14 lg:grid-cols-[1fr_1fr]">
            <div className="flex flex-col justify-center">
              <p className="eyebrow">Estimator</p>
              <h2 className="section-title mt-5 text-4xl sm:text-6xl"><FlipText text="Numbers that" /> <FlipText text="make sense." className="text-gradient" delay={0.2} /></h2>
              <p className="mt-6 max-w-md text-lg leading-7 text-foreground/60">Based on industry standards and past performance, use this calculator to estimate the potential returns on your monthly ad spend.</p>
            </div>
            <TiltCard max={5} glare={false}><ROICalculator /></TiltCard>
          </div>
        </div>
      </section>

      {/* ============================== CONTACT ============================== */}
      <section id="contact" className="px-5 py-24 lg:px-10 lg:py-32">
        <div className="glass neon-border relative mx-auto max-w-7xl overflow-hidden p-8 sm:p-12">
          <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-primary/25 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-accent/25 blur-[120px]" />
          <div className="relative grid gap-14 lg:grid-cols-[1fr_.8fr_1.2fr]">
            <div>
              <p className="eyebrow">08 / More information</p>
              <h2 className="mt-6 max-w-2xl text-6xl font-bold leading-[.92] tracking-[-.06em] sm:text-7xl lg:text-6xl xl:text-7xl"><FlipText as="div" text="Let's make" /><span className="whitespace-nowrap"><FlipText text="it matter" className="text-gradient" delay={0.25} /><span className="text-primary">.</span></span></h2>
              <p className="mt-8 max-w-md text-lg leading-7 text-foreground/70">Have a brand, product, or ambitious idea that deserves attention? Let&apos;s build the machine behind it.</p>
            </div>
            <div className="flex flex-col justify-end gap-6 border-t border-foreground/15 pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <a className="contact-link" href="mailto:ahmad.m.gamaleldeen@gmail.com"><Mail className="text-primary" /> ahmad.m.gamaleldeen@gmail.com</a>
              <a className="contact-link" href="https://linktr.ee/AhmadGamal3d" target="_blank" rel="noreferrer"><ExternalLink className="text-primary" /> linktr.ee/AhmadGamal3d</a>
              <a className="contact-link" href="https://www.linkedin.com/in/vhmad-gamal/" target="_blank" rel="noreferrer"><Linkedin className="text-primary" /> linkedin.com/in/vhmad-gamal</a>
              <a className="contact-link" href="tel:+201020004809"><Phone className="text-primary" /> +20 102 000 4809</a>
              <a className="contact-link !text-[#25D366]" href="https://wa.me/201020004809" target="_blank" rel="noreferrer"><MessageCircle /> Chat on WhatsApp</a>
              <p className="contact-link mt-4"><MapPin className="text-primary" /> Giza, Egypt</p>
            </div>
            <div className="lg:pl-4"><ContactForm /></div>
          </div>
        </div>
      </section>

      {/* ============================== PROJECT MODAL ============================== */}
      {selectedProject && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-background/70 p-5 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={`${selectedProject} details`} onClick={() => setSelectedProject(null)}>
          <motion.div initial={{ opacity: 0, y: 30, rotateX: 20, scale: 0.94 }} animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} transition={{ type: "spring", damping: 18 }} style={{ transformPerspective: 1000 }} className="glass neon-border relative w-full max-w-lg p-8" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label="Close project details" onClick={() => setSelectedProject(null)} className="absolute right-5 top-5 grid size-9 place-items-center border border-foreground/20 text-foreground/60 transition hover:border-primary hover:text-primary"><X className="size-4" /></button>
            <p className="eyebrow">Selected work</p>
            <h2 className="mt-5 text-4xl font-bold tracking-[-.05em]">{selectedProject}</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-foreground/60">A closer look at the creative system, process, and visual direction behind this project.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={selectedProject.includes("Sauvage") ? "https://www.behance.net/gallery/254072341/Dior-Sauvage-CGI-Concept-Commercial" : selectedProject.includes("Ring") ? "https://www.behance.net/gallery/254073347/Fine-Jewelry-Concept-3D-Ring-Commercial" : "https://www.behance.net/Ahmed-gamal"} target="_blank" rel="noreferrer" className="btn-ghost !py-3">View on Behance <ExternalLink className="size-4" /></a>
              <a href="https://www.behance.net/Ahmed-gamal" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-2 py-3 font-mono text-[11px] uppercase tracking-[.16em] text-foreground/60 transition hover:text-primary">More creatives <ArrowUpRight className="size-4" /></a>
            </div>
            <Link href="#contact" onClick={() => setSelectedProject(null)} className="btn-neon mt-8 !py-3">Start a project <ArrowUpRight className="size-4" /></Link>
          </motion.div>
        </div>
      )}

      <footer className="relative border-t border-foreground/10 bg-background/70 px-5 py-8 font-mono text-[11px] uppercase tracking-[.18em] text-foreground/45 backdrop-blur lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <span>Ahmad G. Eldin / Optix Media</span>
          <span>Thank you for your attention.</span>
          <Link href="#top" className="text-primary neon-text">Back to top ↑</Link>
        </div>
      </footer>
    </main>
  )
}
