'use client'

import Link from 'next/link'
import { Home, Sparkles, ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-alabaster">
      <header className="fixed top-0 left-0 right-0 z-50 bg-alabaster/95 backdrop-blur-sm border-b border-stone">
        <nav className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-display font-medium text-xl text-charcoal">
            <Home className="h-6 w-6 text-terracotta" />
            <span>RoomCraft AI</span>
          </Link>
          <Link href="/studio" className="btn btn-primary">
            <Sparkles className="h-4 w-4" />
            Start Designing
          </Link>
        </nav>
      </header>

      <main id="main-content">
        <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32">
          <div className="container relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="font-display font-medium text-display-xl text-charcoal mb-6">
                Design Your Perfect Space
                <br />
                <span className="text-terracotta">With Precision & Style</span>
              </h1>
              <p className="text-body-lg text-warm-gray mb-8 max-w-2xl mx-auto">
                Upload photos, configure real-world dimensions, specify furniture requirements, 
                and generate an ergonomic placement plan paired with an interactive 2D floor plan canvas.
              </p>
              <p className="mb-8 text-sm text-warm-gray">Your projects are saved privately in this browser.</p>
              <Link href="/studio" className="btn btn-primary text-base px-8 py-3 inline-flex">
                <Sparkles className="h-5 w-5" />
                Launch Studio
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-stone border-t border-stone-dark py-12">
        <div className="container text-center">
          <p className="text-caption text-warm-gray">© 2024 RoomCraft AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}