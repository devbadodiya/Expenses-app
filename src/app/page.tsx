"use client";

import { Authenticated, Unauthenticated } from "convex/react";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, CheckCircle2, TrendingUp, Shield, Zap, LayoutGrid, Globe2 } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

function RedirectToDashboard() {
  const router = useRouter();
  useEffect(() => {
    router.push("/dashboard");
  }, [router]);
  return null;
}

export default function Home() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 100]);
  const y2 = useTransform(scrollY, [0, 500], [0, -100]);

  return (
    <>
      <Authenticated>
        <RedirectToDashboard />
      </Authenticated>
      <Unauthenticated>
        <div className="min-h-screen bg-[#FAFAFA] text-[#111] font-sans selection:bg-[#111] selection:text-white">

          {/* Grid Background */}
          <div className="fixed inset-0 z-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#E5E5E5 1px, transparent 1px), linear-gradient(90deg, #E5E5E5 1px, transparent 1px)', backgroundSize: '40px 40px', opacity: 0.5 }}></div>

          {/* Navigation - Floating Pill */}
          <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center">
            <div className="bg-white/80 backdrop-blur-md border border-black/5 rounded-full px-2 py-2 flex items-center gap-1 shadow-sm">
              <Link href="/" className="flex items-center gap-2 px-4 py-2 hover:bg-black/5 rounded-full transition-colors">
                <div className="w-5 h-5 bg-black rounded-full"></div>
                <span className="font-bold text-sm tracking-tight text-black">Flowly</span>
              </Link>
              <div className="h-4 w-px bg-black/10 mx-2"></div>
              <nav className="flex items-center gap-1">
                {['Product', 'Solutions', 'Pricing'].map(item => (
                  <a key={item} href="#" className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-black hover:bg-black/5 rounded-full transition-colors">
                    {item}
                  </a>
                ))}
              </nav>
              <Link href="/auth" className="ml-2 px-5 py-2 bg-[#111] text-white text-sm font-medium rounded-full hover:bg-black hover:scale-105 transition-all flex items-center gap-2">
                Start Building <ArrowRight size={14} />
              </Link>
            </div>
          </nav>

          {/* Hero Section - Swiss Design Style */}
          <main className="relative pt-48 pb-24 px-6 z-10">
            <div className="max-w-[1400px] mx-auto">
              <div className="grid grid-cols-12 gap-6">

                {/* Hero Text */}
                <div className="col-span-12 lg:col-span-7 flex flex-col justify-center">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-black/10 rounded-full text-xs font-mono mb-8 uppercase tracking-wider text-gray-500 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                      System Operational v2.4
                    </div>
                    <h1 className="text-7xl md:text-8xl lg:text-[7rem] font-bold tracking-tighter leading-[0.9] text-[#111] mb-8">
                      Financial <br className="hidden md:block" />
                      <span className="text-gray-400">Operating</span> <br className="hidden md:block" />
                      System.
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-600 max-w-xl leading-relaxed mb-10 font-light">
                      <span className="text-black font-medium">No fluff. Just finance.</span> Precision engineered invoicing and expense tracking for teams that demand control.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                      <Link href="/auth" className="group h-14 px-8 bg-[#111] text-white rounded-full flex items-center justify-center gap-3 text-lg font-medium hover:bg-black transition-all hover:pr-10 relative overflow-hidden">
                        <span className="relative z-10">Create account</span>
                        <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                      <div className="h-14 px-6 bg-white border border-black/10 rounded-full flex items-center justify-center gap-3 text-base font-mono text-gray-600">
                        <span className="text-gray-400">$</span>
                        <span>npm install flowly-cli</span>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Generative Visual */}
                <div className="col-span-12 lg:col-span-5 relative mt-16 lg:mt-0 h-[600px] lg:h-auto">
                  <motion.div style={{ y: y1 }} className="absolute top-10 right-10 w-64 h-80 bg-white border border-black/10 shadow-2xl rounded-2xl p-6 z-20">
                    <div className="flex justify-between items-center mb-8">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center"><Zap size={20} /></div>
                      <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">PENDING</span>
                    </div>
                    <h3 className="text-gray-500 text-sm mb-1 font-mono">Total Balance</h3>
                    <p className="text-4xl font-bold tracking-tight mb-8">$124,500<span className="text-gray-300">.00</span></p>
                    <div className="space-y-3">
                      <div className="h-1 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-black w-[70%]"></div></div>
                      <div className="flex justify-between text-xs font-mono text-gray-400"><span>USAGE</span><span>70%</span></div>
                    </div>
                  </motion.div>

                  <motion.div style={{ y: y2 }} className="absolute bottom-20 left-10 w-72 h-auto bg-[#111] text-white shadow-2xl rounded-2xl p-6 z-30">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="font-mono text-xs text-gray-400">LIVE FEED</span>
                    </div>
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-white/10 last:border-0">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded bg-white/10"></div>
                            <div className="flex flex-col">
                              <span className="text-xs font-bold">INV-00{i}</span>
                              <span className="text-[10px] text-gray-500">Stripe Inc</span>
                            </div>
                          </div>
                          <span className="font-mono text-sm">+$2,400</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </main>

          {/* Marquee Separator */}
          <div className="border-y border-black text-black py-4 overflow-hidden bg-white">
            <div className="flex w-max animate-marquee font-mono text-sm font-bold tracking-tight">
              {[...Array(10)].map((_, i) => (
                <span key={i} className="mx-8 uppercase flex items-center gap-4">
                  Secure Domain Access <span className="w-2 h-2 bg-black rounded-full"></span>
                  Real-time Sync <span className="w-2 h-2 bg-black rounded-full"></span>
                  AI Powered <span className="w-2 h-2 bg-black rounded-full"></span>
                </span>
              ))}
            </div>
          </div>

          {/* Bento Grid layout */}
          <section className="py-32 px-6 bg-white border-b border-black">
            <div className="max-w-[1400px] mx-auto">
              <div className="mb-24">
                <h2 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 max-w-3xl">Not just another <br />dashboard.</h2>
                <p className="text-xl text-gray-500 max-w-2xl">We stripped away the clutter. What remains is pure functionality designed for high-velocity teams.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-gray-200 border border-gray-200">
                {[
                  { title: "Team Sync", desc: "Collaborate in real-time with granular permissions.", icon: <Globe2 strokeWidth={1} /> },
                  { title: "Smart Invoices", desc: "Automated billing cycles with AI detection.", icon: <CheckCircle2 strokeWidth={1} /> },
                  { title: "Data Viz", desc: "Interactive charts that actually make sense.", icon: <TrendingUp strokeWidth={1} /> },
                  { title: "Bank Grade", desc: "256-bit encryption for all data transit.", icon: <Shield strokeWidth={1} /> },
                  { title: "Fast API", desc: "Built on top of Convex for sub-ms latency.", icon: <Zap strokeWidth={1} /> },
                  { title: "Modular", desc: "Turn features on/off as you scale.", icon: <LayoutGrid strokeWidth={1} /> },
                ].map((feature, i) => (
                  <div key={i} className="bg-white p-12 hover:bg-gray-50 transition-colors group cursor-default">
                    <div className="w-12 h-12 rounded-full border border-black/10 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition-all duration-300">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-3 tracking-tight">{feature.title}</h3>
                    <p className="text-gray-500 leading-relaxed text-sm">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Large CTA */}
          <section className="bg-[#111] text-white py-48 px-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at center, #333 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
            <div className="relative z-10 max-w-4xl mx-auto">
              <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8 leading-tight">
                Ready to take control?
              </h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <Link href="/auth" className="h-16 px-10 bg-white text-black rounded-full flex items-center gap-3 text-lg font-bold hover:bg-gray-200 transition-colors">
                  Get Started Now
                </Link>
                <a href="#" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors underline decoration-1 underline-offset-4">
                  Read definitions
                </a>
              </div>
            </div>
          </section>

          <footer className="py-12 px-6 border-t border-black bg-white">
            <div className="max-w-[1400px] mx-auto flex justify-between items-end">
              <div>
                <h2 className="text-[12vw] leading-none font-bold tracking-tighter opacity-10 select-none">FLOWLY</h2>
              </div>
              <div className="flex gap-8 text-sm font-mono text-black uppercase tracking-widest mb-4">
                <a href="#">Twitter</a>
                <a href="#">Instagram</a>
                <a href="#">Email</a>
              </div>
            </div>
          </footer>

        </div>
      </Unauthenticated>
    </>
  );
}
