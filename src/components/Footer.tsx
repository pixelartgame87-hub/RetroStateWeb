import { useAuth } from '../context/AuthContext';
import type { RouteKey } from '../types/retro';

interface FooterProps {
  onNavigate: (route: RouteKey) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { siteConfig, isAdmin } = useAuth();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#262B35] bg-[#0A0B0D] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect x="2" y="4" width="24" height="18" rx="2" stroke="#39D98A" strokeWidth="1.75" />
                <rect x="5" y="7" width="14" height="12" fill="#121418" stroke="#262B35" strokeWidth="1" />
                <line x1="7" y1="11" x2="17" y2="11" stroke="#39D98A" strokeWidth="1.25" />
                <line x1="7" y1="14.5" x2="13" y2="14.5" stroke="#F97316" strokeWidth="1.25" />
                <rect x="21" y="8" width="2.5" height="2.5" fill="#F97316" />
                <rect x="21" y="13" width="2.5" height="2.5" fill="#39D98A" />
                <line x1="9" y1="24" x2="19" y2="24" stroke="#A0A8B5" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
              <span className="font-display font-extrabold text-xl tracking-tight text-[#F1F3F5]">
                RETRO STATE
              </span>
            </div>
            <p className="text-sm text-[#A0A8B5] leading-relaxed max-w-sm mb-3">
              El retro nunca muere. Lo mantenemos vivo. Servicio técnico especializado en consolas
              clásicas, tienda verificada, compraventa entre usuarios y comunidad técnica.
            </p>
            <p className="text-xs text-[#727B8A]">
              {siteConfig.workshopLocation} · {siteConfig.serviceHours}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#F1F3F5] mb-4 tracking-wide">Plataforma</h3>
            <ul className="space-y-2.5 text-sm text-[#A0A8B5]">
              <li>
                <button onClick={() => onNavigate('service')} className="hover:text-[#39D98A] transition-colors cursor-pointer">
                  Servicio técnico
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('repairs')} className="hover:text-[#39D98A] transition-colors cursor-pointer">
                  Galería de reparaciones
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('store')} className="hover:text-[#39D98A] transition-colors cursor-pointer">
                  Tienda retro
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('marketplace')} className="hover:text-[#39D98A] transition-colors cursor-pointer">
                  Mercado Retro
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[#F1F3F5] mb-4 tracking-wide">Comunidad y taller</h3>
            <ul className="space-y-2.5 text-sm text-[#A0A8B5]">
              <li>
                <button onClick={() => onNavigate('community')} className="hover:text-[#39D98A] transition-colors cursor-pointer">
                  Foro técnico y guías
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('inquiries')} className="hover:text-[#39D98A] transition-colors cursor-pointer">
                  Consultas técnicas
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-[#39D98A] transition-colors cursor-pointer">
                  Contacto
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button onClick={() => onNavigate('admin')} className="text-[#39D98A] hover:underline cursor-pointer">
                    Panel de administración
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#262B35] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#727B8A]">
          <p>© {year} RETRO STATE. Todos los derechos reservados.</p>
          <p>
            {siteConfig.instagramHandle ? `Instagram: ${siteConfig.instagramHandle}` : 'Redes configurables desde administración'}
          </p>
        </div>
      </div>
    </footer>
  );
}
