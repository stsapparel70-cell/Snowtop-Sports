import React from 'react';

export const DEFAULT_SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/share/1CYNjRzK7C/?mibextid=wwXIfr',
  instagram: 'https://www.instagram.com/snowtop_sports?lqvp=MWs0eXhtbnVzc3I0Yw%3D%3D&utm_source=qr',
  threads: 'https://www.threads.com/@snowtop_sports?igshid=NTc4MTIwNjQ2YQ==',
  email: 'snowtopsports@gmail.com',
  contact: '+923040999605'
};

export function resolveContactInfo(settings = {}) {
  const email = (settings.email && settings.email !== 'orders@snowtopsports.com')
    ? settings.email
    : DEFAULT_SOCIAL_LINKS.email;
  const phone = settings.phone || settings.whatsapp || DEFAULT_SOCIAL_LINKS.contact;
  const whatsapp = settings.whatsapp || settings.phone || DEFAULT_SOCIAL_LINKS.contact;
  const waDigits = String(whatsapp).replace(/[^\d]/g, '');
  const telDigits = String(phone).replace(/[^\d+]/g, '');
  return { email, phone, whatsapp, waDigits, telDigits };
}

export function buildSocialLinks(settings = {}) {
  return [
    {
      id: 'facebook',
      label: 'Facebook',
      handle: 'Snowtop Sports',
      href: settings.facebook_url || DEFAULT_SOCIAL_LINKS.facebook,
      Icon: FacebookIcon,
      hoverClass: 'hover:border-[#1877F2] hover:text-[#1877F2]'
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@snowtop_sports',
      href: settings.instagram_url || DEFAULT_SOCIAL_LINKS.instagram,
      Icon: InstagramIcon,
      hoverClass: 'hover:border-[#E4405F] hover:text-[#E4405F]'
    },
    {
      id: 'threads',
      label: 'Threads',
      handle: '@snowtop_sports',
      href: settings.threads_url || DEFAULT_SOCIAL_LINKS.threads,
      Icon: ThreadsIcon,
      hoverClass: 'hover:border-pure-white hover:text-pure-white'
    }
  ].filter((item) => Boolean(item.href));
}

export function buildChatChannels(settings = {}) {
  const contactInfo = resolveContactInfo(settings);
  const siteName = settings.site_name || 'Snowtop Sports';
  const socialById = Object.fromEntries(buildSocialLinks(settings).map((item) => [item.id, item]));

  const whatsapp = contactInfo.waDigits
    ? {
        id: 'whatsapp',
        label: 'WhatsApp',
        handle: contactInfo.whatsapp,
        href: `https://wa.me/${contactInfo.waDigits}?text=${encodeURIComponent(
          `Hello ${siteName} Team! I would like to inquire about a custom teamwear order.`
        )}`,
        Icon: WhatsAppIcon,
        accentBg: 'bg-[#25D366]/15 text-[#25D366]'
      }
    : null;

  const instagram = socialById.instagram
    ? { ...socialById.instagram, accentBg: 'bg-[#E4405F]/15 text-[#E4405F]' }
    : null;
  const facebook = socialById.facebook
    ? { ...socialById.facebook, accentBg: 'bg-[#1877F2]/15 text-[#1877F2]' }
    : null;
  const threads = socialById.threads
    ? { ...socialById.threads, accentBg: 'bg-pure-white/10 text-pure-white' }
    : null;

  return [threads, instagram, facebook, whatsapp].filter(Boolean);
}

export function WhatsAppIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.26-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.77 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.24.6.82 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.78 1.28 1.67 2.07 1.15 1.02 2.12 1.34 2.42 1.49.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.72-.16 1.4Z" />
    </svg>
  );
}

export function FacebookIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9v-2.89h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12Z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ThreadsIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.563c-1.108-4.02-4.122-6.012-8.299-6.038-2.927.02-5.134.962-6.56 2.8-1.33 1.714-2.018 4.132-2.044 7.185.026 3.053.714 5.47 2.044 7.185 1.427 1.838 3.634 2.78 6.56 2.8 2.662-.019 4.53-.657 5.88-2.008 1.482-1.48 1.44-3.326.953-4.46-.351-.815-1.019-1.482-1.933-1.933-.22 1.622-.726 2.885-1.515 3.767-.968 1.084-2.313 1.662-3.997 1.72-1.368.046-2.66-.277-3.635-.91-1.077-.698-1.737-1.747-1.81-2.878-.076-1.17.39-2.297 1.277-3.095.849-.763 2.046-1.213 3.46-1.302 1.073-.068 2.078-.027 2.999.115-.126-.73-.368-1.304-.724-1.714-.489-.562-1.241-.854-2.238-.867-.03 0-.06 0-.09 0-.897 0-1.693.311-2.184.853l-1.56-1.414c.887-.978 2.187-1.529 3.744-1.529h.11c2.88.042 4.573 1.681 4.787 4.626.103.043.204.088.304.135 1.41.664 2.417 1.715 2.912 3.038.68 1.82.616 4.467-1.448 6.53-1.744 1.742-4.104 2.578-7.434 2.601l-.01.003zm-1.116-8.445c-.942.06-2.181.364-2.118 1.495.041.737.756 1.54 2.382 1.485 1.805-.062 2.948-.987 3.244-2.797-.804-.171-1.669-.244-2.576-.244-.316 0-.629.02-.932.061z" />
    </svg>
  );
}

export function EmailIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

export function PhoneIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
