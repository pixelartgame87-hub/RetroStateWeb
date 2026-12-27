import { useCallback, useEffect, useState } from 'react';
import type { RouteKey, RouteState } from '../types/retro';

const SEGMENT_TO_ROUTE: Record<string, RouteKey> = {
  '': 'home',
  inicio: 'home',
  'servicio-tecnico': 'service',
  reparaciones: 'repairs',
  tienda: 'store',
  'mercado-retro': 'marketplace',
  comunidad: 'community',
  'consultas-tecnicas': 'inquiries',
  contacto: 'contact',
  perfil: 'profile',
  admin: 'admin',
};

const ROUTE_TO_SEGMENT: Record<RouteKey, string> = {
  home: '',
  service: 'servicio-tecnico',
  repairs: 'reparaciones',
  store: 'tienda',
  marketplace: 'mercado-retro',
  community: 'comunidad',
  inquiries: 'consultas-tecnicas',
  contact: 'contacto',
  profile: 'perfil',
  admin: 'admin',
};

export function parseHashRoute(): RouteState {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home' };
  const [segment, ...rest] = raw.split('/');
  const route = SEGMENT_TO_ROUTE[segment] || 'home';
  const slug = rest.join('/') || undefined;
  return { route, slug };
}

export function buildRouteHash(route: RouteKey, slug?: string): string {
  const seg = ROUTE_TO_SEGMENT[route];
  if (!seg) return '#/';
  return slug ? `#/${seg}/${slug}` : `#/${seg}`;
}

export function buildShareUrl(route: RouteKey, slug?: string): string {
  return `${window.location.origin}${window.location.pathname}${buildRouteHash(route, slug)}`;
}

export function useHashRouter() {
  const [state, setState] = useState<RouteState>(() => parseHashRoute());

  useEffect(() => {
    const onHashChange = () => {
      setState(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((route: RouteKey, slug?: string) => {
    const nextHash = buildRouteHash(route, slug);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setState({ route, slug });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return { state, navigate };
}

export function updateDocumentMeta(title: string, description: string) {
  document.title = title;
  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);
}
