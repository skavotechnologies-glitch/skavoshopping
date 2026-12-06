import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bannerApi } from '../../services/api';
import { Sparkles, ArrowRight, X } from 'lucide-react';

export default function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let isMounted = true;
    bannerApi
      .getBanners()
      .then((banners) => {
        if (!isMounted) return;
        const bannerList = Array.isArray(banners) ? banners : (Array.isArray(banners?.content) ? banners.content : []);
        const bar = bannerList.find((b) => (b.type === 'ANNOUNCEMENT_BAR' || b.position === 'ANNOUNCEMENT_BAR') && b.active);
        if (bar) {
          setAnnouncement(bar);
        } else {
          setAnnouncement({
            text: "AURELIUS SARTORIAL • Free Express Garment Delivery Over ₹2,999 • Razorpay & Cash on Delivery Available",
            linkUrl: '/shop',
            linkText: 'Shop Lookbook',
          });
        }
      })
      .catch(() => {
        if (isMounted) {
          setAnnouncement({
            text: "AURELIUS SARTORIAL • Free Express Garment Delivery Over ₹2,999 • Razorpay & Cash on Delivery Available",
            linkUrl: '/shop',
            linkText: 'Shop Lookbook',
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!isVisible || !announcement) return null;

  return (
    <aside aria-label="Special announcements and offers" className="bg-yellow-400 text-black text-[11px] sm:text-sm py-2 px-3 sm:px-4 transition-all relative border-b border-yellow-500 font-bold">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex-1 min-w-0 flex items-center justify-center gap-1.5 sm:gap-2 text-center overflow-hidden">
          <Sparkles className="w-4 h-4 text-black shrink-0 hidden sm:inline-block" />
          <span className="truncate tracking-wide">
            {announcement.text}
          </span>
          {announcement.linkUrl && (
            <Link
              to={announcement.linkUrl}
              className="inline-flex items-center gap-1 font-extrabold text-black bg-black/10 hover:bg-black hover:text-yellow-400 px-2 sm:px-2.5 py-0.5 rounded-full shrink-0 transition-colors ml-0.5 sm:ml-1 text-[11px] sm:text-xs"
            >
              <span>{announcement.linkText || 'Shop Now'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <button
          onClick={() => setIsVisible(false)}
          className="text-black/70 hover:text-black p-1 rounded-md transition-colors shrink-0"
          aria-label="Dismiss announcement banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
