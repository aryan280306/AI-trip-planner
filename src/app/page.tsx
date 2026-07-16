'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Compass, Sparkles, MapPin, CloudSun, Map, Share2, ShieldCheck, HelpCircle, ArrowRight, Star } from 'lucide-react';
import Navbar from '@/components/Navbar';
import AnimatedGlobe from '@/components/AnimatedGlobe';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const destinations = [
    { name: 'Leh Ladakh', country: 'India', img: '🏔️', tag: 'Adventure' },
    { name: 'Jaipur', country: 'India', img: '🏰', tag: 'Cultural' },
    { name: 'Kyoto', country: 'Japan', img: '🌸', tag: 'Serene' },
    { name: 'Paris', country: 'France', img: '🗼', tag: 'Romantic' },
  ];

  const features = [
    {
      title: 'AI Smart Chat Extraction',
      description: 'Simply tell the AI your travel ideas in natural language. Our chat agent automatically extracts destination, source, duration, budget, and interests.',
      icon: Sparkles,
    },
    {
      title: 'Live Google Places Integration',
      description: 'No hardcoded places. Every hotel and restaurant comes directly from Google Places API with actual ratings, address, website links, and photos.',
      icon: MapPin,
    },
    {
      title: 'Real-time OpenWeather Forecasts',
      description: 'Get live current temperature, humidity, wind conditions, and a 5-day daily forecast for your chosen destination instantly.',
      icon: CloudSun,
    },
    {
      title: 'Interactive Google Mapping',
      description: 'Visualize your entire trip timeline on a dynamic Google Map with customized markers and driving polylines connecting your path.',
      icon: Map,
    },
  ];

  const faqs = [
    {
      q: 'How does the AI extract travel details?',
      a: 'Our chat is built using Gemini 2.5 Flash. As you converse, the AI extracts parameters like source, destination, budget, duration, and interests behind the scenes. You don\'t have to fill out annoying multi-step forms.',
    },
    {
      q: 'Is the data live or hardcoded?',
      a: 'The data is 100% live. Hotels and restaurants are fetched directly from the Google Places API, and weather forecasts are retrieved in real-time from OpenWeather. There is zero mock data.',
    },
    {
      q: 'Can I share my generated trip with friends?',
      a: 'Yes! Every trip you generate can be marked as shared. This creates a public shareable URL that you can send to anyone. They will be able to view the map and itinerary without registering.',
    },
    {
      q: 'Can I duplicate or customize my trips?',
      a: 'Absolutely. From your dashboard, you can edit the trip itinerary, favorite it for quick access, duplicate it to plan alternative routes, or delete it.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      {/* Global Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-32">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-100 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Introducing Next-Gen AI Trip Planning
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Smarter travel plans <br className="hidden md:inline" />
              generated in <span className="text-primary relative">seconds.</span>
            </h1>
            
            <p className="text-base md:text-lg text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              A production-ready SaaS travel planner. Converse with our AI assistant, extract your parameters automatically, and get custom itineraries with live Google Places hotels, restaurants, and weather forecasts.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link href="/login?tab=signup">
                <Button size="lg" className="w-full sm:w-auto shadow-md">
                  Start Planning Free <ArrowRight className="h-4.5 w-4.5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  View Demo Dashboard
                </Button>
              </Link>
            </div>

            {/* Micro stats */}
            <div className="pt-8 grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0 border-t border-slate-100">
              <div>
                <p className="text-2xl font-extrabold text-slate-800">100%</p>
                <p className="text-xs text-slate-400 font-medium uppercase mt-0.5">Live API Data</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-800">Gemini</p>
                <p className="text-xs text-slate-400 font-medium uppercase mt-0.5">Powered AI</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-800">Google</p>
                <p className="text-xs text-slate-400 font-medium uppercase mt-0.5">Maps & Places</p>
              </div>
            </div>
          </div>

          {/* Right Globe Visualization */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="relative w-full max-w-[450px]">
              {/* Globe component */}
              <AnimatedGlobe />

              {/* Float Card 1 */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="absolute top-4 -left-6 glass-panel rounded-2xl p-3 flex items-center gap-3 shadow-lg"
              >
                <div className="h-8 w-8 rounded-full bg-emerald-50 flex items-center justify-center text-sm">🏔️</div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Leh Ladakh</p>
                  <p className="text-[10px] text-emerald-600 font-semibold">10-Day Plan Ready</p>
                </div>
              </motion.div>

              {/* Float Card 2 */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="absolute bottom-10 -right-6 glass-panel rounded-2xl p-3 flex items-center gap-3 shadow-lg"
              >
                <div className="h-8 w-8 rounded-full bg-amber-50 flex items-center justify-center text-sm">🏨</div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Grand Palace Hotel</p>
                  <p className="text-[10px] text-slate-400">Google Places Sourced</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="bg-white py-20 border-y border-slate-100">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Popular Destinations</h2>
            <p className="text-slate-500 font-medium">Discover some of the incredible places designed beautifully with customized day-by-day itineraries.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((d, i) => (
              <div
                key={i}
                className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/50 p-6 flex flex-col justify-between h-44 cursor-pointer hover:bg-sky-50/30 hover:border-sky-100 transition-all duration-300"
              >
                <div>
                  <span className="text-3xl block mb-2">{d.img}</span>
                  <h3 className="text-lg font-bold text-slate-800">{d.name}</h3>
                  <p className="text-xs text-slate-400 font-medium">{d.country}</p>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-[10px] font-bold text-slate-500 bg-white border border-slate-100 px-2 py-0.5 rounded-full">
                    {d.tag}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-slate-50/40">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <div className="text-xs font-bold text-primary tracking-widest uppercase">Features</div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Everything a premium SaaS needs</h2>
            <p className="text-slate-500 font-medium">Built using a state-of-the-art tech stack. No dummy arrays, no hardcoded details.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <Card key={i} className="glass-panel border-slate-100 shadow-sm p-6 hover:shadow-md transition-all">
                  <CardContent className="p-0 flex gap-4">
                    <div className="bg-sky-50 h-10 w-10 rounded-xl flex items-center justify-center text-primary shrink-0 border border-sky-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-base font-bold text-slate-800">{f.title}</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{f.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="bg-white py-20 border-y border-slate-100">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Loved by travelers</h2>
            <p className="text-slate-500 font-medium">Here\'s how users are designing their journeys with VoyageAI.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                text: "I typed '10 days in Leh Ladakh with a moderate budget' and this app generated a complete plan with real guesthouses. The Google Map integration route polyline was perfect for our road trip!",
                user: "Aryan Garg",
                role: "Software Intern",
              },
              {
                text: "The budget estimation is surprisingly accurate. I was able to customize the food, accommodation, and transport ranges. Sourcing places from Google Places made it so simple to navigate.",
                user: "Emily Watson",
                role: "Travel Blogger",
              },
              {
                text: "I love the shareable links. I planned a trip to Kyoto, marked it public, and sent it to my family. They could see all the hotel recommendations and weather without creating an account.",
                user: "Kenji Sato",
                role: "Product Designer",
              },
            ].map((t, i) => (
              <Card key={i} className="border-slate-100 bg-slate-50/30 p-6 flex flex-col justify-between">
                <CardContent className="p-0 space-y-4">
                  <div className="flex gap-0.5 text-amber-400">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 italic leading-relaxed">"{t.text}"</p>
                </CardContent>
                <div className="flex items-center gap-3 mt-6 border-t border-slate-100 pt-4">
                  <div className="h-9 w-9 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                    {t.user.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{t.user}</h4>
                    <p className="text-[10px] text-slate-400 font-medium">{t.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50/40">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <div className="text-xs font-bold text-primary tracking-widest uppercase">Pricing Plans</div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Flexible plans for everyone</h2>
            <p className="text-slate-500 font-medium">Start planning for free or unlock the full SaaS suite.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free Tier */}
            <Card className="border-slate-100 bg-white/70 p-8 flex flex-col justify-between hover:shadow-md transition-all">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Basic Explorer</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">Perfect to test out AI planning.</p>
                </div>
                <div className="flex items-baseline text-slate-900">
                  <span className="text-4xl font-extrabold tracking-tight">$0</span>
                  <span className="ml-1 text-sm font-semibold text-slate-400">/ forever</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    Create up to 3 AI Trips
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    AI Parameter Extraction Chat
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    Standard 3-Day Itinerary Generation
                  </li>
                  <li className="flex items-center gap-2 text-slate-300 line-through">
                    Google Places live hotels & cafes
                  </li>
                  <li className="flex items-center gap-2 text-slate-300 line-through">
                    Interactive Maps with Polylines
                  </li>
                </ul>
              </div>
              <Link href="/login?tab=signup" className="mt-8">
                <Button variant="outline" className="w-full">
                  Sign Up Free
                </Button>
              </Link>
            </Card>

            {/* Pro Tier */}
            <Card className="border-sky-100 bg-white/90 p-8 flex flex-col justify-between ring-2 ring-primary/20 shadow-lg hover:shadow-xl transition-all relative">
              <div className="absolute -top-3 right-6 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Popular
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Pro Globetrotter</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">Complete access to live data & maps.</p>
                </div>
                <div className="flex items-baseline text-slate-900">
                  <span className="text-4xl font-extrabold tracking-tight">$9</span>
                  <span className="ml-1 text-sm font-semibold text-slate-400">/ month</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    <strong>Unlimited</strong> AI trip generations
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    Google Places hotels & restaurants details
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    OpenWeather 5-day daily forecast updates
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    Interactive Maps with customized markers
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-primary shrink-0" />
                    Create shareable public links
                  </li>
                </ul>
              </div>
              
              <Link href="/login?tab=signup" className="mt-8">
                <Button className="w-full">
                  Upgrade to Pro
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-white py-20 border-y border-slate-100">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-16 space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Frequently Asked Questions</h2>
            <p className="text-slate-500 font-medium">Have questions? We have answers.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/20"
              >
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex justify-between items-center p-5 text-left font-bold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="h-4.5 w-4.5 text-primary shrink-0" />
                    {faq.q}
                  </span>
                  <span className="text-slate-400 font-light text-xl">
                    {activeFaq === i ? '−' : '+'}
                  </span>
                </button>
                {activeFaq === i && (
                  <div className="p-5 pt-0 text-sm text-slate-500 leading-relaxed border-t border-slate-50/55 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-slate-800 pb-8">
          <div className="flex items-center gap-2">
            <Compass className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg text-white tracking-tight">
              Voyage<span className="text-primary">AI</span>
            </span>
          </div>
          <div className="flex gap-8 text-sm font-medium">
            <button onClick={() => scrollToSection('features')} className="hover:text-white transition">Features</button>
            <button onClick={() => scrollToSection('testimonials')} className="hover:text-white transition">Testimonials</button>
            <button onClick={() => scrollToSection('pricing')} className="hover:text-white transition">Pricing</button>
            <button onClick={() => scrollToSection('faq')} className="hover:text-white transition">FAQ</button>
          </div>
        </div>
        <div className="container mx-auto px-6 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs gap-4">
          <p>© {new Date().getFullYear()} VoyageAI. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
export const runtime = 'nodejs';
