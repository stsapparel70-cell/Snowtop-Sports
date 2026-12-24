import React, { useState, useEffect, useRef } from 'react';
import { buildChatChannels } from './SocialContactIcons';

/**
 * Persistent bottom-right chat launcher expanding on click to reveal
 * Threads, Instagram, Facebook, and WhatsApp channels across all storefront pages.
 */
export default function FloatingChatMenu({ settings = {}, defaultOpen = false }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const containerRef = useRef(null);
  const channels = buildChatChannels(settings);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (channels.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2.5"
    >
      {open && (
        <div
          id="floating-chat-menu"
          role="menu"
          aria-label="Social and WhatsApp chat options"
          className="w-60 sm:w-64 rounded-2xl bg-surface-dark border border-outline-dark shadow-2xl p-2.5 flex flex-col gap-1.5 backdrop-blur-md"
        >
          <div className="px-2 py-1 border-b border-outline-dark flex items-center justify-between">
            <span className="font-label text-[10px] uppercase tracking-widest text-primary-container font-bold">
              Chat With {settings.site_name || 'Snowtop'}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat options"
              className="text-on-surface-dark-variant hover:text-pure-white p-0.5 rounded transition-colors"
            >
              <span className="material-symbols-outlined text-sm leading-none">close</span>
            </button>
          </div>

          {channels.map(({ id, label, handle, href, Icon, accentBg }) => (
            <a
              key={id}
              role="menuitem"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-surface-dark-elevated border border-transparent hover:border-outline-dark transition-all group"
            >
              <span className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 ${accentBg}`}>
                <Icon className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block font-label text-xs font-bold uppercase tracking-wider text-on-surface-dark group-hover:text-pure-white">
                  {label}
                </span>
                {handle && (
                  <span className="block text-[11px] font-mono text-on-surface-dark-variant truncate">
                    {handle}
                  </span>
                )}
              </span>
              <span className="material-symbols-outlined text-sm text-on-surface-dark-variant group-hover:text-primary transition-colors">
                arrow_outward
              </span>
            </a>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="floating-chat-menu"
        aria-label={open ? 'Close chat options' : 'Open chat options'}
        className="inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-full bg-primary hover:bg-dark-red text-pure-white font-label text-xs uppercase font-bold tracking-wider shadow-2xl border border-pure-white/15 hover:scale-105 transition-all cursor-pointer"
      >
        <span className="material-symbols-outlined text-lg leading-none">
          {open ? 'close' : 'chat'}
        </span>
        <span className="hidden md:inline">{open ? 'Close' : 'Chat'}</span>
      </button>
    </div>
  );
}
