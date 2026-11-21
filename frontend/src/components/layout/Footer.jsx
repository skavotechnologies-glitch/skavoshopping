import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Crown,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Send,
  CreditCard,
  CheckCircle2,
  Scissors,
} from 'lucide-react';
import { toast } from '../../store/useToastStore';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      setSubscribed(true);
      toast.success('Welcome to the AURELIUS SARTORIAL private circle. Exclusive seasonal lookbooks will be delivered to your inbox.');
      setEmail('');
    } else {
      toast.error('Please enter a valid email address');
    }
  };

  return (
    <footer className="bg-stone-950 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-16 border-b border-stone-800">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-stone-900 to-amber-900/60 flex items-center justify-center text-amber-400 shadow-lg border border-amber-500/20">
                <Crown className="w-5 h-5 fill-amber-400 text-amber-400" />
              </div>
              <span className="text-2xl font-serif font-black tracking-wider text-white uppercase">
                AURELIUS <span className="text-amber-400 font-sans font-light text-base tracking-widest">SARTORIAL</span>
              </span>
            </Link>
            <p className="text-sm text-stone-400 max-w-sm leading-relaxed">
              Purveyors of contemporary menswear, Italian suiting, French linen essentials, and artisanal leather footwear. Tailored to perfection for the modern gentleman.
            </p>

            <div className="pt-2">
              <p className="text-xs font-semibold text-stone-300 uppercase tracking-wider mb-2">
                Join the Atelier Private Client Circle
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-md">
                <div className="relative flex-1">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-semibold text-sm text-stone-950 bg-amber-400 hover:bg-amber-300 transition-all flex items-center gap-1.5 shrink-0"
                >
                  <span>Subscribe</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/shop?category=suits-blazers" className="hover:text-amber-400 transition-colors">
                  Suits & Blazers
                </Link>
              </li>
              <li>
                <Link to="/shop?category=shirts-polos" className="hover:text-amber-400 transition-colors">
                  Fine Shirts & Polos
                </Link>
              </li>
              <li>
                <Link to="/shop?category=trousers-chinos" className="hover:text-amber-400 transition-colors">
                  Trousers & Chinos
                </Link>
              </li>
              <li>
                <Link to="/shop?category=footwear" className="hover:text-amber-400 transition-colors">
                  Handcrafted Footwear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=outerwear" className="hover:text-amber-400 transition-colors">
                  Overcoats & Outerwear
                </Link>
              </li>
              <li>
                <Link to="/shop?deals=true" className="text-amber-400 hover:underline font-medium">
                  Seasonal Lookbook Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service & Tailoring */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">
              Bespoke Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/orders" className="hover:text-amber-400 transition-colors">
                  Track Your Delivery
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-amber-400 transition-colors">
                  Size Guide & Fit Assistance
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-amber-400 transition-colors">
                  Garment-Bag Delivery Policy
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-amber-400 transition-colors">
                  7-Day Try-at-Home & Exchanges
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-amber-400 transition-colors">
                  Client Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-amber-400 transition-colors">
                  Terms of Sartorial Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact & Concierge */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">
              Atelier Concierge
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-stone-400">
                  AURELIUS Sartorial Flagship, Indiranagar 100ft Road, Bangalore 560038
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <a href="tel:+918005558900" className="hover:text-white transition-colors">
                  1800-555-8900 (Concierge Desk)
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href="mailto:concierge@aurelius-sartorial.com" className="hover:text-white transition-colors">
                  concierge@aurelius-sartorial.com
                </a>
              </li>
              <li className="pt-2">
                <a
                  href="https://wa.me/919876543210?text=Hi%20AURELIUS%20SARTORIAL,%20I%20would%20like%20styling%20advice"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 text-xs font-semibold transition-colors"
                >
                  <Scissors className="w-4 h-4" />
                  <span>WhatsApp Stylist Concierge</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} AURELIUS SARTORIAL Inc. All rights reserved. Handcrafted menswear & bespoke suiting.</p>
          <div className="flex items-center gap-4 text-stone-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Razorpay Verified 256-Bit SSL</span>
            </span>
            <span className="text-stone-700">|</span>
            <span>Business UPI • Cash on Delivery • Cards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

