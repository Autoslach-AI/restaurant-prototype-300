import type { Business } from '@/lib/types';

export interface SiteHeroConfig {
  title: string;
  eyebrow: string;
  subtitle: string;
  primary_label: string;
  secondary_label: string;
  quote_message: string;
  video_url?: string;
  poster_url?: string;
}

export function getSiteHero(business?: Business | null): SiteHeroConfig {
  const hero = business?.config?.site?.hero;
  return {
    title: hero?.title || business?.name || '',
    eyebrow: hero?.eyebrow || '',
    subtitle: hero?.subtitle || '',
    primary_label: hero?.primary_label || 'Demander un devis',
    secondary_label: hero?.secondary_label || 'Commander',
    quote_message: hero?.quote_message || 'Bonjour, je souhaite un devis pour un événement.',
    video_url: hero?.video_url,
    poster_url: hero?.poster_url,
  };
}

export function buildWhatsappUrl(
  number?: string | null,
  message?: string | null
): string | null {
  const digits = (number || '').replace(/\D/g, '');
  if (!digits) {
    return null;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message || '')}`;
}
