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
            text: 'Discover Technology. Experience Innovation. Enjoy Free Express Shipping on orders over ₹2,999!',
            linkUrl: '/shop',
            linkText: 'Explore Collection',
          });
        }
      })
      .catch((e) => {
        if (isMounted) {
          setAnnouncement({
            text: 'Discover Technology. Experience Innovation. Enjoy Free Express Shipping on orders over ₹2,999!',
            linkUrl: '/shop',
            linkText: 'Explore Collection',
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!isVisible || !announcement) return null;

  return (
    <aside aria-label="Special announcements and offers" className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white text-xs sm:text-sm py-2 px-4 transition-all relative border-b border-white/10">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex-1 flex items-center justify-center gap-2 text-center overflow-hidden">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse hidden sm:inline-block" />
          <span className="font-medium text-slate-200 truncate">
            {announcement.text}
          </span>
          {announcement.linkUrl && (
            <Link
              to={announcement.linkUrl}
              className="inline-flex items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-4 shrink-0 transition-colors ml-1"
            >
              <span>{announcement.linkText || 'Shop Now'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <button
          onClick={() => setIsVisible(false)}
          className="text-slate-400 hover:text-white p-1 rounded-md transition-colors shrink-0"
          aria-label="Dismiss announcement banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}

