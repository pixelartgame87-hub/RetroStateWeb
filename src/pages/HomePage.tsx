import { ArrowRight, Cpu, ShieldCheck, Store, Users, Wrench } from 'lucide-react';
import { formatArs, formatDateShort, MEDIA_ASSETS } from '../config/site';
import { WhatsAppAction } from '../components/ActionControls';
import { SafeImage } from '../components/SafeImage';
import type { ForumPost, RepairRecord, RouteKey, StoreProduct } from '../types/retro';
import { timestampToDate } from '../types/retro';

interface HomePageProps {
  products: StoreProduct[];
  repairs: RepairRecord[];
  forumPosts: ForumPost[];
  onNavigate: (route: RouteKey, slug?: string) => void;
}

export function HomePage({ products, repairs, forumPosts, onNavigate }: HomePageProps) {
  const featuredProducts = products.slice(0, 3);
  const latestRepairs = repairs.slice(0, 3);
  const recentPosts = forumPosts.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative border-b border-[#262B35] overflow-hidden">
        <div className="crt-scanlines pointer-events-none absolute inset-0 z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-5">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 28 28"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect x="2" y="4" width="24" height="18" rx="2" stroke="#39D98A" strokeWidth="1.8" />
                  <rect x="5" y="7" width="14" height="12" fill="#121418" />
                  <line x1="7" y1="11" x2="17" y2="11" stroke="#39D98A" strokeWidth="1.3" />
                  <line x1="7" y1="14.5" x2="13" y2="14.5" stroke="#F97316" strokeWidth="1.3" />
                  <rect x="21" y="8" width="2.5" height="2.5" fill="#F97316" />
                  <rect x="21" y="13" width="2.5" height="2.5" fill="#39D98A" />
                </svg>
                <span className="text-xs font-mono text-[#39D98A] tracking-wide">
                  Taller especializado · Tienda · Comunidad
                </span>
              </div>

              <h1
                className="font-display font-extrabold text-[#F1F3F5] leading-[1.05] tracking-tight mb-5"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)' }}
              >
                El retro nunca muere. Lo mantenemos vivo.
              </h1>

              <p className="text-base sm:text-lg text-[#A0A8B5] leading-relaxed max-w-xl mb-8">
                Reparación electrónica y restauración real de consolas clásicas de los 80, 90 y
                2000. Equipamiento verificado en banco CRT, marketplace entre coleccionistas y foro
                técnico abierto.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('inquiries')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md hover:bg-[#2FC57B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D98A]"
                >
                  <span>Solicitar reparación</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('store')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#181B21] text-[#F1F3F5] border border-[#262B35] rounded-md hover:border-[#39D98A]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explorar tienda
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#F97316] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ir a Mercado Retro
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-lg overflow-hidden border border-[#262B35] bg-[#121418]">
                <img
                  src={MEDIA_ASSETS.heroWorkbench}
                  alt="Banco de trabajo técnico de RETRO STATE con consola clásica y monitor Sony PVM CRT calibrado"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0A0B0D]/80 via-[#0A0B0D]/20 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 text-xs text-[#F1F3F5]">
                  <span className="font-medium">Banco de diagnóstico RGB / CRT</span>
                  <span className="font-mono text-[#39D98A]">Sistemas 8 a 128 bits</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Specialization Strip */}
          <div className="mt-12 pt-8 border-t border-[#262B35] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <Cpu className="w-5 h-5 text-[#39D98A] mb-2.5" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#F1F3F5] mb-1">Electrónica a nivel componente</h2>
              <p className="text-xs text-[#A0A8B5] leading-relaxed">
                Reconstrucción de pistas, recap completo, reguladores y microsoldadura SMD.
              </p>
            </div>
            <div>
              <ShieldCheck className="w-5 h-5 text-[#39D98A] mb-2.5" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#F1F3F5] mb-1">Pruebas reales en CRT</h2>
              <p className="text-xs text-[#A0A8B5] leading-relaxed">
                Cada consola se evalúa en imagen compuesta, S-Video y RGB antes de entregarse.
              </p>
            </div>
            <div>
              <Store className="w-5 h-5 text-[#F97316] mb-2.5" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#F1F3F5] mb-1">Tienda y Mercado Retro</h2>
              <p className="text-xs text-[#A0A8B5] leading-relaxed">
                Diferenciación clara entre stock oficial de taller y publicaciones de particulares.
              </p>
            </div>
            <div>
              <Users className="w-5 h-5 text-[#39D98A] mb-2.5" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#F1F3F5] mb-1">Conocimiento compartido</h2>
              <p className="text-xs text-[#A0A8B5] leading-relaxed">
                Foro técnico abierto con soluciones validadas, tutoriales y perfiles con reputación.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Repairs Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#262B35]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono text-[#39D98A] mb-2">Trabajo documentado</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F3F5]">
              Últimas reparaciones en banco
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('repairs')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#39D98A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Ver galería completa</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestRepairs.map((repair) => (
            <article
              key={repair.id}
              onClick={() => onNavigate('repairs', repair.slug)}
              className="group cursor-pointer bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden hover:border-[#39D98A]/50 transition-colors flex flex-col"
            >
              <SafeImage
                src={repair.afterImageUrl || repair.beforeImageUrl}
                alt={repair.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-[#A0A8B5] mb-2">
                  <span>{repair.manufacturer}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{repair.consoleModel}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="text-[#39D98A]">{repair.status}</span>
                </p>
                <h3 className="text-base font-semibold text-[#F1F3F5] mb-2 group-hover:text-[#39D98A] transition-colors">
                  {repair.title}
                </h3>
                <p className="text-xs text-[#A0A8B5] line-clamp-2 leading-relaxed mt-auto">
                  {repair.diagnosis}
                </p>
                <p className="text-[11px] font-mono text-[#727B8A] mt-4">
                  {repair.publishedDate}
                  {repair.isReference ? ' · Registro base' : ''}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Store Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#262B35]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono text-[#F97316] mb-2">Tienda oficial RETRO STATE</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F3F5]">
              Equipos y repuestos destacados
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('store')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F97316] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Explorar catálogo</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <article
              key={product.id}
              onClick={() => onNavigate('store', product.slug)}
              className="group cursor-pointer bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden hover:border-[#F97316]/60 transition-colors flex flex-col"
            >
              <SafeImage
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-[#A0A8B5] mb-1.5">
                  <span>{product.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{product.condition}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{product.availability}</span>
                </p>
                <h3 className="text-base font-semibold text-[#F1F3F5] mb-3 group-hover:text-[#F97316] transition-colors">
                  {product.name}
                </h3>
                <div className="mt-auto flex items-baseline justify-between gap-3 pt-3 border-t border-[#262B35]">
                  <span className="font-mono text-base font-semibold text-[#F1F3F5] tabular-nums">
                    {formatArs(product.priceArs)}
                  </span>
                  <span className="text-[11px] text-[#727B8A]">
                    {product.isReference ? 'Referencia' : 'RETRO STATE'}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Community + Direct WhatsApp Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-mono text-[#39D98A] mb-1.5">Foro técnico</p>
                <h2 className="text-2xl font-bold text-[#F1F3F5]">Publicaciones recientes</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="text-sm font-medium text-[#39D98A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                Entrar al foro
              </button>
            </div>

            <div className="divide-y divide-[#262B35] border-t border-b border-[#262B35]">
              {recentPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onNavigate('community', post.slug)}
                  className="py-5 cursor-pointer group"
                >
                  <p className="text-xs text-[#A0A8B5] mb-1.5">
                    <span className="font-mono text-[#39D98A]">{post.tag}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.consoleModel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{formatDateShort(timestampToDate(post.createdAt))}</span>
                  </p>
                  <h3 className="text-base font-semibold text-[#F1F3F5] group-hover:text-[#39D98A] transition-colors mb-1.5">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[#A0A8B5] line-clamp-2 leading-relaxed">
                    {post.content}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full bg-[#121418] border border-[#262B35] rounded-lg p-7 flex flex-col justify-between">
              <div>
                <Wrench className="w-6 h-6 text-[#F97316] mb-4" aria-hidden="true" />
                <p className="text-xs font-mono text-[#F97316] mb-2">Atención directa</p>
                <h2 className="text-2xl font-bold text-[#F1F3F5] mb-3">
                  ¿Tenés una consola con fallas o querés cotizar un trabajo?
                </h2>
                <p className="text-sm text-[#A0A8B5] leading-relaxed mb-6">
                  Envianos el modelo, el síntoma que presenta y fotos de la placa o carcasa.
                  Respondemos con diagnóstico inicial y próximos pasos de ingreso al taller.
                </p>
              </div>
              <div className="flex flex-col items-start gap-3">
                <WhatsAppAction
                  message="Hola RETRO STATE, quiero consultar por el servicio técnico de una consola retro."
                  label="Hablar por WhatsApp"
                />
                <button
                  type="button"
                  onClick={() => onNavigate('inquiries')}
                  className="text-xs font-medium text-[#A0A8B5] hover:text-[#F1F3F5] underline underline-offset-4 cursor-pointer"
                >
                  O cargar consulta técnica en el formulario web
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
