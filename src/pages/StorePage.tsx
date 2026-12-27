import { ArrowLeft, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ShareLinkButton, WhatsAppAction } from '../components/ActionControls';
import { SafeImage } from '../components/SafeImage';
import { formatArs } from '../config/site';
import { STORE_CATEGORIES } from '../data/referenceCatalog';
import { buildShareUrl } from '../lib/router';
import type { RouteKey, StoreProduct } from '../types/retro';

interface StorePageProps {
  products: StoreProduct[];
  selectedSlug?: string;
  onNavigate: (route: RouteKey, slug?: string) => void;
}

export function StorePage({ products, selectedSlug, onNavigate }: StorePageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [availability, setAvailability] = useState('Todas');

  const selectedProduct = selectedSlug
    ? products.find((p) => p.slug === selectedSlug || p.id === selectedSlug)
    : undefined;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'Todas' || p.category === category;
      const matchAvail = availability === 'Todas' || p.availability === availability;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.manufacturer.toLowerCase().includes(q);
      return matchCat && matchAvail && matchQuery;
    });
  }, [products, search, category, availability]);

  if (selectedProduct) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          type="button"
          onClick={() => onNavigate('store')}
          className="inline-flex items-center gap-1.5 text-sm text-[#A0A8B5] hover:text-[#F1F3F5] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a la tienda</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden">
            <SafeImage src={selectedProduct.imageUrl} alt={selectedProduct.name} />
          </div>

          <div className="lg:col-span-5 bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-[#39D98A]">Producto oficial RETRO STATE</span>
              <ShareLinkButton
                url={buildShareUrl('store', selectedProduct.slug)}
                title={selectedProduct.name}
              />
            </div>

            <div>
              <p className="text-xs text-[#A0A8B5] mb-1.5">
                {selectedProduct.manufacturer} · {selectedProduct.category} ·{' '}
                {selectedProduct.condition}
              </p>
              <h1 className="text-2xl font-extrabold text-[#F1F3F5]">{selectedProduct.name}</h1>
            </div>

            <div className="pt-4 border-t border-[#262B35]">
              <p className="font-mono text-3xl font-semibold text-[#F1F3F5] tabular-nums">
                {formatArs(selectedProduct.priceArs)}
              </p>
              <p className="text-xs text-[#A0A8B5] mt-1">
                Pesos argentinos · Disponibilidad: <span className="text-[#39D98A]">{selectedProduct.availability}</span>
              </p>
              {selectedProduct.isReference && (
                <p className="text-[11px] text-[#727B8A] mt-1">
                  Ítem de referencia inicial. El administrador puede editar o cargar stock real en el panel.
                </p>
              )}
            </div>

            <p className="text-sm text-[#A0A8B5] leading-relaxed">{selectedProduct.description}</p>

            <div className="pt-4 border-t border-[#262B35] space-y-3">
              <WhatsAppAction
                className="w-full"
                label="Consultar disponibilidad por WhatsApp"
                message={`Hola RETRO STATE, quiero consultar por el producto "${selectedProduct.name}" (${formatArs(selectedProduct.priceArs)}).`}
              />
              <p className="text-[11px] text-[#727B8A] leading-snug">
                No realizamos cobros automáticos desde la web. Coordinamos medios de pago, envío o
                retiro directamente con el taller.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#F97316] mb-2">Tienda oficial RETRO STATE</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F1F3F5] mb-3">
            Consolas restauradas, juegos y repuestos seleccionados
          </h1>
          <p className="text-base text-[#A0A8B5] leading-relaxed">
            Todos los equipos de nuestra tienda pasan por revisión en banco técnico antes de
            publicarse. Para publicaciones entre particulares, visitá Mercado Retro.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('marketplace')}
          className="self-start px-4 py-2.5 text-xs font-medium bg-[#181B21] border border-[#262B35] text-[#F1F3F5] rounded-md hover:border-[#39D98A]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ver Mercado Retro (particulares)
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#727B8A] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar consola, juego, repuesto o marca..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#F97316]"
          />
        </div>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          aria-label="Filtrar por disponibilidad"
          className="px-3.5 py-2.5 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#F97316]"
        >
          <option value="Todas">Toda disponibilidad</option>
          <option value="En stock">En stock</option>
          <option value="Última unidad">Última unidad</option>
          <option value="Bajo pedido">Bajo pedido</option>
          <option value="Sin stock">Sin stock</option>
        </select>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#262B35]">
        {['Todas', ...STORE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-[#F97316] text-[#0A0B0D]'
                : 'bg-[#121418] border border-[#262B35] text-[#A0A8B5] hover:text-[#F1F3F5]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-12 text-center">
          <p className="text-sm text-[#A0A8B5] mb-4">
            No encontramos productos con los filtros seleccionados.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('Todas');
              setAvailability('Todas');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#181B21] border border-[#262B35] rounded-md text-[#F1F3F5] cursor-pointer"
          >
            Mostrar todo el catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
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
                <h2 className="text-base font-bold text-[#F1F3F5] mb-2 group-hover:text-[#F97316] transition-colors">
                  {product.name}
                </h2>
                <p className="text-xs text-[#A0A8B5] line-clamp-2 leading-relaxed mb-4">
                  {product.description}
                </p>
                <div className="mt-auto pt-3 border-t border-[#262B35] flex items-center justify-between gap-3">
                  <span className="font-mono text-base font-semibold text-[#F1F3F5] tabular-nums">
                    {formatArs(product.priceArs)}
                  </span>
                  <span className="text-[11px] font-medium text-[#39D98A]">
                    {product.isReference ? 'Referencia' : 'Oficial'}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
