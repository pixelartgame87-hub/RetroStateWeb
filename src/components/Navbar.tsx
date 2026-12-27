import { Bell, LogOut, Menu, Shield, User as UserIcon, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { RouteKey } from '../types/retro';

interface NavbarProps {
  currentRoute: RouteKey;
  onNavigate: (route: RouteKey, slug?: string) => void;
}

const NAV_LINKS: { route: RouteKey; label: string }[] = [
  { route: 'home', label: 'Inicio' },
  { route: 'service', label: 'Servicio' },
  { route: 'repairs', label: 'Reparaciones' },
  { route: 'store', label: 'Tienda' },
  { route: 'marketplace', label: 'Mercado' },
  { route: 'community', label: 'Comunidad' },
  { route: 'contact', label: 'Contacto' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const { user, isAdmin, unreadCount, signIn, signOut, authError, clearAuthError } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const go = (route: RouteKey) => {
    onNavigate(route);
    setMobileOpen(false);
    setAccountOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0d0d22]/38 backdrop-blur-md border-b border-white/[0.07] shadow-[inset_0_-1px_0_rgba(174,232,251,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => go('home')}
          className="font-display font-extrabold text-lg tracking-tight text-[#F1F3F5] hover:text-[#39D98A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D98A] rounded"
        >
          RETRO STATE
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const active =
              currentRoute === item.route ||
              (item.route === 'service' && currentRoute === 'inquiries');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => go(item.route)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D98A] rounded ${
                  active ? 'text-[#39D98A]' : 'text-[#A0A8B5] hover:text-[#F1F3F5]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-gradient-to-r from-[#39D98A]/60 via-[#39D98A] to-[#AEE8FB]/80 shadow-[0_0_12px_rgba(57,217,138,0.55)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={signIn}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md hover:bg-[#2FC57B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D98A]"
            >
              Acceder
            </button>
          ) : (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#F1F3F5] bg-[#12142c]/75 border border-white/[0.12] rounded-md hover:border-[#AEE8FB]/55 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-expanded={accountOpen}
              >
                <UserIcon className="w-3.5 h-3.5 text-[#39D98A]" aria-hidden="true" />
                <span className="max-w-[110px] truncate">
                  {user.displayName?.split(' ')[0] || 'Mi cuenta'}
                </span>
                {unreadCount > 0 && (
                  <span className="font-mono text-[11px] text-[#F97316] tabular-nums">
                    ({unreadCount})
                  </span>
                )}
              </button>

              {accountOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setAccountOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 w-56 z-20 bg-[#101228]/92 backdrop-blur-xl border border-white/[0.1] rounded-lg py-1.5 shadow-2xl">
                    <div className="px-3.5 py-2 border-b border-white/[0.08]">
                      <p className="text-xs font-semibold text-[#F1F3F5] truncate">
                        {user.displayName || 'Usuario'}
                      </p>
                      <p className="text-[11px] text-[#A0A8B5] truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => go('profile')}
                      className="w-full px-3.5 py-2 text-left text-xs text-[#F1F3F5] hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                    >
                      <Bell className="w-3.5 h-3.5 text-[#A0A8B5]" aria-hidden="true" />
                      <span>Mi perfil y avisos</span>
                      {unreadCount > 0 && (
                        <span className="ml-auto font-mono text-[#F97316] tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => go('inquiries')}
                      className="w-full px-3.5 py-2 text-left text-xs text-[#F1F3F5] hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5 text-[#A0A8B5]" aria-hidden="true" />
                      <span>Consultas técnicas</span>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => go('admin')}
                        className="w-full px-3.5 py-2 text-left text-xs text-[#39D98A] hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Panel de administración</span>
                      </button>
                    )}
                    <div className="my-1 border-t border-white/[0.08]" />
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        signOut();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs text-[#A0A8B5] hover:text-[#F1F3F5] hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#F1F3F5] bg-[#12142c]/70 border border-white/[0.12] rounded-md cursor-pointer"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {authError && (
        <div className="bg-[#181B21] border-t border-[#F97316]/40 px-4 py-2 text-xs text-[#F97316] flex items-center justify-between gap-4 max-w-7xl mx-auto">
          <span>{authError}</span>
          <button
            type="button"
            onClick={clearAuthError}
            className="underline cursor-pointer shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0e1026]/92 backdrop-blur-xl border-b border-white/[0.08] px-4 py-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => go(item.route)}
              className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer ${
                currentRoute === item.route
                  ? 'bg-white/[0.07] text-[#39D98A]'
                  : 'text-[#F1F3F5] hover:bg-white/[0.05]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => go('inquiries')}
            className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer ${
              currentRoute === 'inquiries'
                ? 'bg-white/[0.07] text-[#39D98A]'
                : 'text-[#F1F3F5] hover:bg-white/[0.05]'
            }`}
          >
            Consultas técnicas
          </button>
          <div className="pt-3 mt-3 border-t border-white/[0.08] space-y-2">
            {!user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  signIn();
                }}
                className="w-full px-4 py-2.5 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer"
              >
                Acceder con Google
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => go('profile')}
                  className="block w-full text-left px-3 py-2 text-sm text-[#F1F3F5] hover:bg-white/[0.05] rounded-md cursor-pointer"
                >
                  Mi perfil {unreadCount > 0 ? `(${unreadCount})` : ''}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => go('admin')}
                    className="block w-full text-left px-3 py-2 text-sm text-[#39D98A] hover:bg-white/[0.05] rounded-md cursor-pointer"
                  >
                    Panel de administración
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="block w-full text-left px-3 py-2 text-sm text-[#A0A8B5] hover:bg-white/[0.05] rounded-md cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
