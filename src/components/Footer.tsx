import { MEDIA_ASSETS } from '../config/site';
import { useAuth } from '../context/AuthContext';
import type { RouteKey } from '../types/retro';

interface FooterProps {
  onNavigate: (route: RouteKey) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { siteConfig, isAdmin } = useAuth();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.06] bg-[#0a0a1c]/40 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={MEDIA_ASSETS.officialLogo}
                alt="Logo oficial de Retro State"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-md object-cover ring-1 ring-[#AEE8FB]/15 shrink-0"
              />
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

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#7E89A6]">
          <p>© {year} RETRO STATE. Todos los derechos reservados.</p>
          <p>
            {siteConfig.instagramHandle ? `Instagram: ${siteConfig.instagramHandle}` : 'Redes configurables desde administración'}
          </p>
        </div>
      </div>
    </footer>
  );
}
