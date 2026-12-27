export const MEDIA_ASSETS = {
  officialLogo: '/assets/aistudio/Sin_t_tulo5_53609d3e.jpg',
  heroWorkbench: '/src/assets/images/hero_retro_workbench_1798333628947.jpg',
  repairPcb: '/src/assets/images/repair_pcb_recap_1798333628773.jpg',
  storeSnes: '/src/assets/images/store_snes_restored_1798333629228.jpg',
  storePs1: '/src/assets/images/store_ps1_bundle_1798333629584.jpg',
  storeGameboy: '/src/assets/images/store_gameboy_restored_1798333629989.jpg',
  marketSegaCrt: '/src/assets/images/market_sega_crt_1798333630198.jpg',
} as const;

export const ADMIN_EMAIL = 'pixelartgame87@gmail.com';

export const DEFAULT_SITE_CONFIG = {
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim() || '',
  contactEmail: '',
  workshopLocation: 'Argentina · Envíos a todo el país',
  serviceHours: 'Lunes a viernes · Coordinación previa',
  instagramHandle: '',
  youtubeHandle: '',
};

export function sanitizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(number: string, message: string): string | null {
  const digits = sanitizeWhatsAppNumber(number);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatArs(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value);
}

export function toSlug(input: string): string {
  const normalized = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return normalized || 'item';
}

export function formatDateShort(value: Date | string | null | undefined): string {
  if (!value) return 'Reciente';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return 'Reciente';
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
