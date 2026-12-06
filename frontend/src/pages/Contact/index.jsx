import React, { useState } from 'react';
import { toast } from '../../store/useToastStore';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Clock,
  Send,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order Enquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast.success('Your message has been sent to our customer engineering team.');
      setFormData({ name: '', email: '', phone: '', subject: 'Order Enquiry', message: '' });
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-xl mx-auto">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
          WE ARE HERE TO HELP
        </span>
        <h1 className="text-3xl font-black text-slate-900 mt-1">Get in Touch</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2">
          Have an enquiry regarding technical specifications, bulk institutional orders, or order tracking? Contact our specialists.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Info (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-stone-950 text-stone-300 rounded-3xl p-8 border border-stone-800 space-y-6">
            <h3 className="text-lg font-serif font-bold text-white">Atelier Concierge</h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm mb-0.5">Sartorial Flagship Atelier</strong>
                  <p className="text-stone-400 leading-relaxed">
                    AURELIUS SARTORIAL Flagship, Indiranagar 100ft Road, Bengaluru, Karnataka 560038
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm mb-0.5">Toll-Free Concierge Service</strong>
                  <a href="tel:+918005558900" className="text-stone-300 hover:text-amber-400 transition-colors">
                    1800-555-8900 (Mon - Sat, 10 AM - 8 PM IST)
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block text-sm mb-0.5">Styling & Concierge Email</strong>
                  <a href="mailto:concierge@aurelius-sartorial.com" className="text-stone-300 hover:text-amber-400 transition-colors">
                    concierge@aurelius-sartorial.com
                  </a>
                </div>
              </div>
            </div>

            {/* WhatsApp Link Card */}
            <div className="pt-4 border-t border-stone-800">
              <a
                href="https://wa.me/919876543210?text=Hello%20AURELIUS%20SARTORIAL,%20I%20would%20like%20styling%20advice"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 font-bold text-xs transition-all shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat Instantly with an Atelier Stylist</span>
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-900">Send an Electronic Enquiry</h3>

          {submitted && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Thank you! Your inquiry has been registered. Ticket #TN-{Math.floor(10000 + Math.random() * 90000)} generated.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Palani"
                  className="input-field"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="input-field"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Enquiry Department</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="input-field"
                >
                  <option value="Order Tracking">Order Tracking & Delivery</option>
                  <option value="Product Specifications">Hardware Specifications</option>
                  <option value="Warranty & Service">Warranty & Service Claim</option>
                  <option value="Corporate Bulk Purchase">Corporate & Bulk Purchasing</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Message Details</label>
              <textarea
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="How can our technical support desk assist you today?"
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:w-auto py-3 px-8 text-xs font-bold"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Transmitting...' : 'Submit Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

