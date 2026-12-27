import { Clock, Mail, MapPin } from 'lucide-react';
import { WhatsAppAction } from '../components/ActionControls';
import { useAuth } from '../context/AuthContext';
import type { RouteKey } from '../types/retro';

export function ContactPage({ onNavigate }: { onNavigate: (route: RouteKey) => void }) {
  const { siteConfig } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-mono text-[#39D98A] mb-2">Contacto</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F1F3F5] mb-3">
          Hablá con el taller de RETRO STATE
        </h1>
        <p className="text-base text-[#A0A8B5] leading-relaxed">
          Coordinamos recepción de equipos, presupuestos técnicos y consultas sobre productos
          oficiales de la tienda.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-7 space-y-5">
          <div>
            <MapPin className="w-5 h-5 text-[#39D98A] mb-2" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#F1F3F5] mb-1">Ubicación y envíos</h2>
            <p className="text-sm text-[#A0A8B5]">{siteConfig.workshopLocation}</p>
          </div>
          <div className="pt-4 border-t border-[#262B35]">
            <Clock className="w-5 h-5 text-[#39D98A] mb-2" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#F1F3F5] mb-1">Horarios de atención</h2>
            <p className="text-sm text-[#A0A8B5]">{siteConfig.serviceHours}</p>
          </div>
          <div className="pt-4 border-t border-[#262B35]">
            <Mail className="w-5 h-5 text-[#F97316] mb-2" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#F1F3F5] mb-1">Correo electrónico</h2>
            <p className="text-sm text-[#A0A8B5]">
              {siteConfig.contactEmail || 'Pendiente de configurar en el panel de administración'}
            </p>
          </div>
        </div>

        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-7 flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs font-mono text-[#F97316] mb-2">Canal directo</p>
            <h2 className="text-xl font-bold text-[#F1F3F5] mb-3">Consultas por WhatsApp</h2>
            <p className="text-sm text-[#A0A8B5] leading-relaxed">
              El número real se administra desde la variable{' '}
              <code className="font-mono text-xs text-[#F1F3F5]">VITE_WHATSAPP_NUMBER</code> o
              desde el Panel de Administración. No mostramos teléfonos ficticios.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <WhatsAppAction message="Hola RETRO STATE, quiero hacer una consulta." />
            <button
              type="button"
              onClick={() => onNavigate('inquiries')}
              className="text-xs font-medium text-[#39D98A] hover:underline underline-offset-4 cursor-pointer"
            >
              Ir al formulario de consultas técnicas
            </button>
          </div>
        </div>
      </div>

      {(siteConfig.instagramHandle || siteConfig.youtubeHandle) && (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-6 text-sm text-[#A0A8B5] flex flex-wrap gap-6">
          {siteConfig.instagramHandle && (
            <span>
              Instagram: <strong className="text-[#F1F3F5]">{siteConfig.instagramHandle}</strong>
            </span>
          )}
          {siteConfig.youtubeHandle && (
            <span>
              YouTube: <strong className="text-[#F1F3F5]">{siteConfig.youtubeHandle}</strong>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
