'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronRight,
  Compass, Layers3, Move3D, Palette, Ruler, Sparkles, WandSparkles,
} from 'lucide-react'

const rise = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] } },
}

const features = [
  { icon: Ruler, number: '01', title: 'Space that makes sense', text: 'Plan with real dimensions, clearances and thoughtful furniture placement — not guesswork.' },
  { icon: Move3D, number: '02', title: 'See it from every angle', text: 'Move between a precise 2D blueprint and an immersive 3D room that stays in sync.' },
  { icon: Palette, number: '03', title: 'Make it unmistakably yours', text: 'Explore wall colours, flooring, textures and finishes until every detail feels right.' },
]

const steps = [
  { n: '01', title: 'Set your space', text: 'Choose a room or start with a blank canvas. Add dimensions, doors and windows.' },
  { n: '02', title: 'Shape the layout', text: 'Place, move and rotate furniture. Generate a considered starting arrangement.' },
  { n: '03', title: 'Bring it to life', text: 'Fine-tune materials, explore in 3D and export your plan when it feels just right.' },
]

export default function HomePage() {
  const reduceMotion = useReducedMotion()
  const reveal = reduceMotion ? {} : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.18 } }

  return (
    <main id="main-content" className="overflow-hidden bg-[#f7f5f0] text-[#24241f]">
      <header className="site-header">
        <nav className="container flex h-[82px] items-center justify-between">
          <Link href="/" className="group flex items-center gap-3" aria-label="RoomCraft AI home">
            <span className="brand-mark"><Layers3 size={19} strokeWidth={1.6} /></span>
            <span className="font-display text-[22px] tracking-[-0.04em]">roomcraft<span className="text-[#a36f50]">.</span></span>
          </Link>
          <div className="hidden items-center gap-9 text-[13px] font-medium text-[#77766e] md:flex">
            <a href="#studio" className="nav-link">The studio</a>
            <a href="#features" className="nav-link">What you can do</a>
            <a href="#process" className="nav-link">How it works</a>
          </div>
          <Link href="/studio" className="nav-cta">Open studio <ArrowUpRight size={15} /></Link>
        </nav>
      </header>

      <section className="hero-section relative">
        <div className="hero-grain" />
        <div className="container relative z-10 grid min-h-[690px] items-center gap-12 py-16 lg:grid-cols-[0.92fr_1.08fr] lg:py-20">
          <motion.div {...(reduceMotion ? {} : { initial: 'hidden', animate: 'visible', variants: rise })} className="max-w-[590px]">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR SPACE. REIMAGINED.</div>
            <h1 className="hero-title mt-7">A room should feel<br />like <em>you.</em></h1>
            <p className="mt-7 max-w-[465px] text-[16px] leading-[1.9] text-[#77766e]">
              Thoughtful interiors start with a good plan. Design your space, find the right fit and see your ideas take shape — in 2D and 3D.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/studio" className="primary-cta">Start creating <ArrowUpRight size={17} /></Link>
              <a href="#features" className="quiet-link">Explore the possibilities <ArrowDownRight size={16} /></a>
            </div>
            <div className="mt-12 flex items-center gap-5 border-t border-[#dedbd2] pt-6 text-[11px] uppercase tracking-[0.14em] text-[#8c8a80]">
              <span className="flex items-center gap-2"><Check size={13} className="text-[#a36f50]" /> Real dimensions</span>
              <span className="h-3 w-px bg-[#d8d4ca]" />
              <span className="flex items-center gap-2"><Check size={13} className="text-[#a36f50]" /> Live 3D preview</span>
            </div>
          </motion.div>

          <motion.div {...(reduceMotion ? {} : { initial: { opacity: 0, y: 35, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 1, delay: 0.18, ease: [0.22, 1, 0.36, 1] } })} className="hero-visual-wrap">
            <div className="hero-image" role="img" aria-label="Warm minimalist living room with natural textures and soft daylight" />
            <div className="image-shade" />
            <div className="image-caption"><span>01 / THE LIVING EDIT</span><span>Warm minimalism</span></div>
            <motion.div className="floating-note" animate={reduceMotion ? undefined : { y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
              <span className="note-icon"><WandSparkles size={17} /></span>
              <div><strong>Make room for better ideas.</strong><small>Your design journey starts here.</small></div>
            </motion.div>
            <div className="visual-index">RC — 001</div>
          </motion.div>
        </div>
        <div className="hero-bottom container"><span>DESIGN WITH INTENTION</span><span className="scroll-line" /><span>SCROLL TO DISCOVER</span></div>
      </section>

      <section id="studio" className="intro-section py-24 md:py-32">
        <div className="container grid gap-12 md:grid-cols-[0.7fr_1.3fr] md:gap-24">
          <motion.div {...reveal} variants={rise}>
            <div className="eyebrow"><span className="eyebrow-dot" /> A MORE CONSIDERED WAY TO DESIGN</div>
            <p className="mt-6 font-display text-[clamp(32px,4vw,51px)] leading-[1.15] tracking-[-0.045em]">Less imagining.<br /><em className="text-[#a36f50]">More seeing.</em></p>
          </motion.div>
          <motion.div {...reveal} variants={rise} className="md:pt-8">
            <p className="max-w-[650px] text-[19px] leading-[1.85] text-[#696961]">RoomCraft brings the practical and the creative together. It gives you a place to experiment freely, while keeping the details grounded in the real dimensions of your home.</p>
            <div className="mt-9 flex flex-wrap gap-x-12 gap-y-5 border-t border-[#dedbd2] pt-6">
              <div><strong className="font-display text-3xl font-normal">2D <span className="text-[#a36f50]">+</span> 3D</strong><p className="mt-1 text-xs text-[#89877e]">One connected workspace</p></div>
              <div><strong className="font-display text-3xl font-normal">Real</strong><p className="mt-1 text-xs text-[#89877e]">Room dimensions & clearances</p></div>
              <div><strong className="font-display text-3xl font-normal">Yours</strong><p className="mt-1 text-xs text-[#89877e]">Projects saved in your browser</p></div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="features-section py-24 md:py-32">
        <div className="container">
          <motion.div {...reveal} variants={rise} className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> THE ROOMCRAFT TOOLKIT</div><h2 className="section-title mt-6 text-[#f7f5f0]">Good design is in<br /><em>the details.</em></h2></div>
            <p className="max-w-[310px] pb-2 text-sm leading-7 text-[#b7b4a9]">Everything you need to go from an empty room to a space that feels considered, comfortable and completely yours.</p>
          </motion.div>
          <div className="grid gap-px bg-[#55554d] md:grid-cols-3">
            {features.map((feature, i) => {
              const Icon = feature.icon
              return <motion.article key={feature.number} {...reveal} variants={rise} transition={{ delay: i * 0.08 }} className="feature-card group">
                <div className="flex items-start justify-between"><span className="feature-number">{feature.number}</span><span className="feature-icon"><Icon size={21} strokeWidth={1.4} /></span></div>
                <h3 className="mt-16 font-display text-[27px] leading-tight tracking-[-0.03em] text-[#f7f5f0]">{feature.title}</h3>
                <p className="mt-4 max-w-[290px] text-[13px] leading-7 text-[#b7b4a9]">{feature.text}</p>
                <div className="mt-9 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#c69a7b]">Explore the studio <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></div>
              </motion.article>
            })}
          </div>
        </div>
      </section>

      <section id="process" className="process-section py-24 md:py-32">
        <div className="container">
          <motion.div {...reveal} variants={rise} className="text-center">
            <div className="eyebrow justify-center"><span className="eyebrow-dot" /> FROM FIRST IDEA TO FLOOR PLAN</div>
            <h2 className="section-title mt-6">Your space, <em>your pace.</em></h2>
            <p className="mx-auto mt-5 max-w-[480px] text-sm leading-7 text-[#77766e]">A simple, flexible process that leaves the creative decisions where they belong — with you.</p>
          </motion.div>
          <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-14">
            {steps.map((step, i) => <motion.div key={step.n} {...reveal} variants={rise} transition={{ delay: i * 0.1 }} className="process-step">
              <div className="flex items-center gap-4"><span className="process-number">{step.n}</span><span className="h-px flex-1 bg-[#d9d5ca]" /></div>
              <h3 className="mt-7 font-display text-[26px] tracking-[-0.03em]">{step.title}</h3>
              <p className="mt-3 max-w-[300px] text-[13px] leading-7 text-[#77766e]">{step.text}</p>
            </motion.div>)}
          </div>
        </div>
      </section>

      <section className="closing-section relative overflow-hidden py-24 md:py-32">
        <div className="closing-orb" />
        <div className="container relative z-10 text-center">
          <motion.div {...reveal} variants={rise}>
            <div className="eyebrow eyebrow-light justify-center"><span className="eyebrow-dot" /> READY WHEN YOU ARE</div>
            <h2 className="mx-auto mt-7 max-w-[760px] font-display text-[clamp(42px,7vw,82px)] leading-[1.03] tracking-[-0.055em] text-[#f7f5f0]">Make space for<br /><em className="text-[#d3a889]">what matters.</em></h2>
            <p className="mx-auto mt-6 max-w-[410px] text-sm leading-7 text-[#c0bdb3]">Your next favourite room is closer than you think. Start with an idea and let it grow.</p>
            <Link href="/studio" className="light-cta mt-9">Enter RoomCraft <ArrowUpRight size={17} /></Link>
          </motion.div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container flex flex-col items-center justify-between gap-5 py-8 text-center sm:flex-row sm:text-left">
          <Link href="/" className="font-display text-xl tracking-[-0.04em] text-[#f7f5f0]">roomcraft<span className="text-[#c69a7b]">.</span></Link>
          <p className="text-[11px] tracking-[0.04em] text-[#9c9b91]">A little more intention in every corner. © {new Date().getFullYear()} RoomCraft AI.</p>
          <Link href="/studio" className="flex items-center gap-2 text-xs text-[#d3a889] transition-colors hover:text-white">Open the studio <ChevronRight size={14} /></Link>
        </div>
      </footer>
    </main>
  )
}
