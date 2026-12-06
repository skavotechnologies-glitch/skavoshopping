import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Crown,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Send,
  Scissors,
} from 'lucide-react';
import { toast } from '../../store/useToastStore';

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      toast.success('Welcome to the AURELIUS SARTORIAL private circle. Exclusive seasonal lookbooks will be delivered to your inbox.');
      setEmail('');
    } else {
      toast.error('Please enter a valid email address');
    }
  };

  return (
    <footer className="bg-white text-zinc-700 pt-16 pb-12 border-t border-yellow-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-16 border-b border-yellow-200">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center text-black shadow-md border border-yellow-500/40">
                <Crown className="w-5 h-5 fill-black text-black" />
              </div>
              <span className="text-2xl font-serif font-black tracking-wider text-zinc-950 uppercase">
                AURELIUS <span className="text-yellow-600 font-sans font-semibold text-base tracking-widest">SARTORIAL</span>
              </span>
            </Link>
            <p className="text-sm text-zinc-600 max-w-sm leading-relaxed">
              Purveyors of contemporary menswear, Italian suiting, French linen essentials, and artisanal leather footwear. Tailored to perfection for the modern gentleman.
            </p>

            <div className="pt-2">
              <p className="text-xs font-bold text-yellow-800 uppercase tracking-wider mb-2">
                Join the Atelier Private Client Circle
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md">
                <div className="relative flex-1">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-yellow-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-yellow-500 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-sm text-black bg-yellow-400 hover:bg-yellow-300 transition-all flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                >
                  <span>Subscribe</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-zinc-950 font-bold text-sm tracking-wider uppercase mb-4">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/shop?category=suits-blazers" className="hover:text-yellow-700 transition-colors">Suits &amp; Blazers</Link></li>
              <li><Link to="/shop?category=shirts-polos" className="hover:text-yellow-700 transition-colors">Fine Shirts &amp; Polos</Link></li>
              <li><Link to="/shop?category=trousers-chinos" className="hover:text-yellow-700 transition-colors">Trousers &amp; Chinos</Link></li>
              <li><Link to="/shop?category=footwear" className="hover:text-yellow-700 transition-colors">Handcrafted Footwear</Link></li>
              <li><Link to="/shop?category=outerwear" className="hover:text-yellow-700 transition-colors">Overcoats &amp; Outerwear</Link></li>
              <li><Link to="/shop?deals=true" className="text-yellow-700 hover:underline font-bold">Seasonal Lookbook Offers</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-zinc-950 font-bold text-sm tracking-wider uppercase mb-4">
              Bespoke Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/orders" className="hover:text-yellow-700 transition-colors">Track Your Delivery</Link></li>
              <li><Link to="/faq" className="hover:text-yellow-700 transition-colors">Size Guide &amp; Fit Assistance</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-yellow-700 transition-colors">Garment-Bag Delivery Policy</Link></li>
              <li><Link to="/return-policy" className="hover:text-yellow-700 transition-colors">7-Day Try-at-Home &amp; Exchanges</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-yellow-700 transition-colors">Client Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-yellow-700 transition-colors">Terms of Sartorial Service</Link></li>
              <li>
                <a
                  href={import.meta.env.VITE_ADMIN_URL || 'https://skavoshopping-8thw.vercel.app'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-zinc-950 hover:text-yellow-700 transition-colors"
                >
                  Admin Operations Portal
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-zinc-950 font-bold text-sm tracking-wider uppercase mb-4">
              Atelier Concierge
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                <span className="text-zinc-600">
                  AURELIUS Sartorial Flagship, Indiranagar 100ft Road, Bangalore 560038
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-yellow-600 shrink-0" />
                <a href="tel:+918005558900" className="hover:text-zinc-950 transition-colors">
                  1800-555-8900 (Concierge Desk)
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-yellow-600 shrink-0" />
                <a href="mailto:concierge@aurelius-sartorial.com" className="hover:text-zinc-950 transition-colors">
                  concierge@aurelius-sartorial.com
                </a>
              </li>
              <li className="pt-2">
                <a
                  href="https://wa.me/919876543210?text=Hi%20AURELIUS%20SARTORIAL,%20I%20would%20like%20styling%20advice"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-yellow-400 text-black hover:bg-yellow-300 text-xs font-bold transition-colors shadow-sm"
                >
                  <Scissors className="w-4 h-4" />
                  <span>WhatsApp Stylist Concierge</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 text-center sm:text-left">
          <p>© {new Date().getFullYear()} AURELIUS SARTORIAL Inc. All rights reserved. Handcrafted menswear &amp; bespoke suiting.</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-4 text-zinc-700 font-medium">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-yellow-600" />
              <span>Razorpay Verified 256-Bit SSL</span>
            </span>
            <a
              href={import.meta.env.VITE_ADMIN_URL || 'https://skavoshopping-8thw.vercel.app'}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 rounded-lg bg-zinc-950 text-yellow-400 hover:bg-zinc-800 text-[11px] font-bold transition-colors"
            >
              Admin Console
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
