import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { GravitationalItem } from '../components/BlackHoleField';
import { SeamlessLogo } from '../components/SeamlessLogo';
import { MEDIA_ASSETS } from '../config/site';
import type { ForumPost, RepairRecord, RouteKey, StoreProduct } from '../types/retro';

interface HomePageProps {
  products: StoreProduct[];
  repairs: RepairRecord[];
  forumPosts: ForumPost[];
  onNavigate: (route: RouteKey, slug?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center overflow-x-clip">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* LEFT SECTOR: Official Logo seamlessly inlaid into the unified PCB layer */}
          <div className="lg:col-span-5 xl:col-span-6 flex items-center justify-center lg:justify-start animate-hero-rise">
            <GravitationalItem
              disableLighting
              radius={440}
              strength={0.55}
              maxPull={11}
              maxTilt={6}
              maxSink={22}
              maxSkew={0.7}
              className="relative w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[460px] xl:max-w-[500px] flex items-center justify-center"
            >
              <SeamlessLogo
                src={MEDIA_ASSETS.officialLogo}
                alt="Logo oficial de Retro State"
              />
            </GravitationalItem>
          </div>

          {/* RIGHT SECTOR: Commercial Headline with Functional Interactive Links */}
          <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-center text-center lg:text-left">
            <h1 className="font-display font-extrabold tracking-tight leading-[1.03] uppercase mb-7 animate-hero-delay-1">
              <span
                className="block"
                style={{ fontSize: 'clamp(2.25rem, 4.45vw, 4.15rem)' }}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('service')}
                  className="hero-link-underline hero-link-mint text-[#F1F3F5] hover:text-[#39D98A] transition-colors duration-200 cursor-pointer uppercase font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AEE8FB] rounded-sm"
                  aria-label="Ir a Servicio técnico de reparación"
                >
                  REPARACIÓN
                </button>
                <span className="text-[#F1F3F5]/90">,</span>
              </span>

              <span
                className="block mt-2"
                style={{ fontSize: 'clamp(2.4rem, 4.85vw, 4.5rem)' }}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('store')}
                  className="hero-link-underline hero-link-cyan text-[#AEE8FB] hover:text-white transition-all duration-200 cursor-pointer uppercase font-extrabold drop-shadow-[0_0_26px_rgba(174,232,251,0.26)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AEE8FB] rounded-sm"
                  aria-label="Ir a Tienda Retro para comprar"
                >
                  COMPRA
                </button>
                <span className="text-[#AEE8FB]/85 mx-2.5">Y</span>
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="hero-link-underline hero-link-orange text-[#AEE8FB] hover:text-[#F97316] transition-all duration-200 cursor-pointer uppercase font-extrabold drop-shadow-[0_0_26px_rgba(174,232,251,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AEE8FB] rounded-sm"
                  aria-label="Ir a Mercado Retro para vender o publicar"
                >
                  VENTA
                </button>
              </span>

              <span
                className="block text-[#F1F3F5] mt-3.5"
                style={{ fontSize: 'clamp(1.65rem, 3.05vw, 2.85rem)' }}
              >
                DE CONSOLAS DE VIDEOJUEGOS
              </span>

              <span
                className="block text-[#F97316] mt-1.5 drop-shadow-[0_0_24px_rgba(249,115,22,0.18)]"
                style={{ fontSize: 'clamp(1.85rem, 3.4vw, 3.15rem)' }}
              >
                Y MUCHO MÁS.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#C4CCE0]/95 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-9 animate-hero-delay-2">
              Servicio técnico, restauración, videojuegos, consolas, accesorios y tecnología para
              los amantes del gaming.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3.5 animate-hero-delay-3">
              <button
                type="button"
                onClick={() => onNavigate('inquiries')}
                className="cta-specular-sweep group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-bold tracking-wide bg-[#39D98A] text-[#06090F] rounded-md hover:bg-[#4EE59B] active:scale-[0.985] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_8px_32px_rgba(57,217,138,0.24),inset_0_1px_0_rgba(255,255,255,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AEE8FB]"
              >
                <span>SOLICITAR REPARACIÓN</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold tracking-wide bg-[#141634]/50 backdrop-blur-md text-[#F1F3F5] border border-white/15 rounded-md hover:border-[#AEE8FB]/75 hover:bg-[#1a1f4a]/65 hover:text-[#AEE8FB] active:scale-[0.985] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AEE8FB]"
              >
                <span>EXPLORAR TIENDA</span>
              </button>
            </div>

            <div className="mt-6 flex justify-center lg:justify-start animate-hero-delay-3">
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wide text-[#AEE8FB]/90 hover:text-[#F97316] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AEE8FB] rounded-sm"
              >
                <span className="border-b border-[#AEE8FB]/30 group-hover:border-[#F97316]/70 pb-0.5 transition-colors">
                  EXPLORAR MERCADO RETRO
                </span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
