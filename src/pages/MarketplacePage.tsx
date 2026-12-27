import { ArrowLeft, CheckCircle2, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { ShareLinkButton } from '../components/ActionControls';
import { SafeImage } from '../components/SafeImage';
import { formatArs, formatDateShort } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { MANUFACTURERS } from '../data/referenceCatalog';
import {
  createMarketplaceListing,
  deleteMarketplaceListing,
  updateMarketplaceListing,
} from '../lib/firestoreService';
import { buildShareUrl } from '../lib/router';
import type {
  MarketCondition,
  MarketplaceListing,
  MarketStatus,
  RouteKey,
} from '../types/retro';
import { timestampToDate } from '../types/retro';

interface MarketplacePageProps {
  listings: MarketplaceListing[];
  selectedSlug?: string;
  onRefresh: () => Promise<void>;
  onNavigate: (route: RouteKey, slug?: string) => void;
}

const GENERATIONS = [
  'Todas',
  '2da/3ra Generación (8-bit)',
  '4ta Generación (16-bit)',
  '5ta Generación (32/64-bit)',
  '6ta Generación (128-bit)',
  'Portátiles',
  'Accesorios / Juegos',
];

const MARKET_CONDITIONS: MarketCondition[] = [
  'Nuevo',
  'Como nuevo',
  'Muy bueno',
  'Bueno',
  'Para reparar',
];

export function MarketplacePage({
  listings,
  selectedSlug,
  onRefresh,
  onNavigate,
}: MarketplacePageProps) {
  const { user, isAdmin, signIn } = useAuth();
  const [search, setSearch] = useState('');
  const [manufacturer, setManufacturer] = useState('Todos');
  const [generation, setGeneration] = useState('Todas');
  const [condition, setCondition] = useState('Todos');
  const [originFilter, setOriginFilter] = useState<'all' | 'official' | 'user'>('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formMan, setFormMan] = useState<string>(MANUFACTURERS[0]);
  const [formModel, setFormModel] = useState('');
  const [formGen, setFormGen] = useState(GENERATIONS[2]);
  const [formCat, setFormCat] = useState('Consolas');
  const [formCond, setFormCond] = useState<MarketCondition>('Muy bueno');
  const [formLocation, setFormLocation] = useState('');
  const [formContact, setFormContact] = useState('');
  const [photoInput, setPhotoInput] = useState('');
  const [formImages, setFormImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedListing = selectedSlug
    ? listings.find((l) => l.slug === selectedSlug || l.id === selectedSlug)
    : undefined;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const priceCap = maxPrice ? Number(maxPrice) : Infinity;

    return listings.filter((item) => {
      if (originFilter === 'official' && !item.isOfficial) return false;
      if (originFilter === 'user' && item.isOfficial) return false;
      if (manufacturer !== 'Todos' && item.manufacturer !== manufacturer) return false;
      if (generation !== 'Todas' && item.generation !== generation) return false;
      if (condition !== 'Todos' && item.condition !== condition) return false;
      if (item.priceArs > priceCap) return false;
      if (loc && !item.location.toLowerCase().includes(loc)) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.consoleModel.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [listings, originFilter, manufacturer, generation, condition, maxPrice, locationFilter, search]);

  const resetForm = () => {
    setEditingId(null);
    setFormTitle('');
    setFormDesc('');
    setFormPrice('');
    setFormMan(MANUFACTURERS[0]);
    setFormModel('');
    setFormGen(GENERATIONS[2]);
    setFormCat('Consolas');
    setFormCond('Muy bueno');
    setFormLocation('');
    setFormContact('');
    setPhotoInput('');
    setFormImages([]);
    setFormError(null);
  };

  const openEdit = (item: MarketplaceListing) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormDesc(item.description);
    setFormPrice(String(item.priceArs));
    setFormMan(item.manufacturer);
    setFormModel(item.consoleModel);
    setFormGen(item.generation);
    setFormCat(item.category);
    setFormCond(item.condition);
    setFormLocation(item.location);
    setFormContact(item.contactInfo);
    setFormImages(item.imageUrls || []);
    setShowForm(true);
    setFormError(null);
    onNavigate('marketplace');
  };

  const addImage = () => {
    const val = photoInput.trim();
    if (!val) return;
    if (!val.startsWith('http://') && !val.startsWith('https://')) {
      setFormError('Ingresá una URL de imagen válida (https://...).');
      return;
    }
    if (formImages.length >= 5) {
      setFormError('Podés incluir hasta 5 fotografías por publicación.');
      return;
    }
    setFormError(null);
    setFormImages((prev) => [...prev, val]);
    setPhotoInput('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);

    if (
      formTitle.trim().length < 4 ||
      formDesc.trim().length < 10 ||
      formModel.trim().length < 1 ||
      formLocation.trim().length < 2 ||
      formContact.trim().length < 3
    ) {
      setFormError('Completá todos los campos requeridos con información clara.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formTitle,
        description: formDesc,
        priceArs: Number(formPrice) || 0,
        manufacturer: formMan,
        consoleModel: formModel,
        generation: formGen,
        category: formCat,
        condition: formCond,
        location: formLocation,
        contactInfo: formContact,
        imageUrls: formImages,
      };
      if (editingId) {
        await updateMarketplaceListing(editingId, payload);
        setFeedback('Publicación actualizada correctamente.');
      } else {
        await createMarketplaceListing(
          user.uid,
          user.displayName || user.email?.split('@')[0] || 'Usuario',
          isAdmin,
          payload
        );
        setFeedback('Tu publicación ya está activa en Mercado Retro.');
      }
      await onRefresh();
      resetForm();
      setShowForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No pudimos guardar la publicación.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: MarketStatus) => {
    await updateMarketplaceListing(id, { status });
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await deleteMarketplaceListing(id);
    await onRefresh();
    onNavigate('marketplace');
  };

  if (selectedListing) {
    const canManage =
      !selectedListing.isReference &&
      Boolean(user && (isAdmin || user.uid === selectedListing.sellerId));
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          type="button"
          onClick={() => onNavigate('marketplace')}
          className="inline-flex items-center gap-1.5 text-sm text-[#A0A8B5] hover:text-[#F1F3F5] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a Mercado Retro</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden">
              <SafeImage
                src={selectedListing.imageUrls[0]}
                alt={selectedListing.title}
                label={selectedListing.consoleModel}
              />
            </div>
            {selectedListing.imageUrls.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {selectedListing.imageUrls.slice(1).map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="bg-[#121418] border border-[#262B35] rounded-md overflow-hidden"
                  >
                    <SafeImage src={url} alt={`${selectedListing.title} foto ${idx + 2}`} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <span
                className={`text-xs font-mono ${
                  selectedListing.isOfficial ? 'text-[#39D98A]' : 'text-[#F97316]'
                }`}
              >
                {selectedListing.isOfficial ? 'Oficial RETRO STATE' : 'Publicación de particular'}
              </span>
              <ShareLinkButton
                url={buildShareUrl('marketplace', selectedListing.slug)}
                title={selectedListing.title}
              />
            </div>

            <div>
              <p className="text-xs text-[#A0A8B5] mb-1.5">
                {selectedListing.manufacturer} · {selectedListing.consoleModel} ·{' '}
                {selectedListing.condition}
              </p>
              <h1 className="text-2xl font-extrabold text-[#F1F3F5]">{selectedListing.title}</h1>
            </div>

            <div className="pt-4 border-t border-[#262B35]">
              <p className="font-mono text-3xl font-semibold text-[#F1F3F5] tabular-nums">
                {formatArs(selectedListing.priceArs)}
              </p>
              <p className="text-xs text-[#A0A8B5] mt-1">
                Estado: <span className="text-[#39D98A]">{selectedListing.status}</span> ·{' '}
                {selectedListing.location}
              </p>
            </div>

            <p className="text-sm text-[#A0A8B5] leading-relaxed whitespace-pre-line">
              {selectedListing.description}
            </p>

            <div className="pt-4 border-t border-[#262B35] space-y-2 text-xs text-[#A0A8B5]">
              <p>
                <span className="text-[#727B8A]">Vendedor:</span>{' '}
                <span className="text-[#F1F3F5] font-medium">{selectedListing.sellerName}</span>
              </p>
              <p>
                <span className="text-[#727B8A]">Generación:</span> {selectedListing.generation}
              </p>
              <p>
                <span className="text-[#727B8A]">Contacto indicado:</span>{' '}
                <span className="text-[#F1F3F5]">{selectedListing.contactInfo}</span>
              </p>
              <p>
                <span className="text-[#727B8A]">Publicado:</span>{' '}
                {formatDateShort(timestampToDate(selectedListing.createdAt))}
              </p>
            </div>

            {canManage && (
              <div className="pt-4 border-t border-[#262B35] flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(selectedListing)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#181B21] border border-[#262B35] text-[#F1F3F5] rounded-md cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Editar</span>
                </button>
                {selectedListing.status !== 'Vendido' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedListing.id, 'Vendido')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Marcar vendido</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(selectedListing.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F97316] border border-[#F97316]/40 rounded-md cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Eliminar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#39D98A] mb-2">Mercado Retro · Compraventa</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F1F3F5] mb-3">
            Publicaciones entre coleccionistas y equipos verificados
          </h1>
          <p className="text-base text-[#A0A8B5] leading-relaxed">
            Diferenciamos claramente los equipos revisados por RETRO STATE de las publicaciones
            creadas por particulares. Iniciá sesión para publicar, editar o marcar tus ventas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!user) {
              signIn();
              return;
            }
            resetForm();
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-2 self-start px-5 py-2.5 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md hover:bg-[#2FC57B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showForm ? 'Cerrar formulario' : 'Publicar equipo'}</span>
        </button>
      </div>

      {feedback && (
        <div className="mb-6 bg-[#121418] border border-[#39D98A]/50 text-[#39D98A] px-4 py-3 rounded-md text-xs flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="underline cursor-pointer">
            Ocultar
          </button>
        </div>
      )}

      {/* Listing Create/Edit Form */}
      {showForm && user && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-lg font-bold text-[#F1F3F5]">
            {editingId ? 'Editar publicación' : 'Nueva publicación en Mercado Retro'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs text-[#A0A8B5] mb-1">Título</label>
              <input
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                maxLength={120}
                placeholder="Ej: Nintendo 64 completa con dos mandos"
                className="w-full px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Precio (ARS)</label>
              <input
                required
                type="number"
                min={0}
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                placeholder="120000"
                className="w-full px-3.5 py-2 text-sm font-mono bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Fabricante</label>
              <select
                value={formMan}
                onChange={(e) => setFormMan(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              >
                {MANUFACTURERS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Modelo</label>
              <input
                required
                value={formModel}
                onChange={(e) => setFormModel(e.target.value)}
                maxLength={80}
                placeholder="Ej: SNES / Genesis / PS2"
                className="w-full px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Generación</label>
              <select
                value={formGen}
                onChange={(e) => setFormGen(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              >
                {GENERATIONS.filter((g) => g !== 'Todas').map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Categoría</label>
              <select
                value={formCat}
                onChange={(e) => setFormCat(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              >
                {['Consolas', 'Videojuegos', 'Mandos', 'Accesorios', 'Repuestos', 'Lotes'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Estado del producto</label>
              <select
                value={formCond}
                onChange={(e) => setFormCond(e.target.value as MarketCondition)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              >
                {MARKET_CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Ubicación</label>
              <input
                required
                value={formLocation}
                onChange={(e) => setFormLocation(e.target.value)}
                maxLength={80}
                placeholder="Ej: CABA / Córdoba / Rosario"
                className="w-full px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">
              Medio de contacto para interesados
            </label>
            <input
              required
              value={formContact}
              onChange={(e) => setFormContact(e.target.value)}
              maxLength={120}
              placeholder="Ej: Instagram @usuario o email de contacto"
              className="w-full px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Descripción detallada</label>
            <textarea
              required
              rows={3}
              maxLength={2000}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Incluí estado estético, si fue reparada, accesorios que entrega y condiciones de retiro o envío."
              className="w-full px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">
              Fotografías (URLs https://, hasta 5)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={photoInput}
                onChange={(e) => setPhotoInput(e.target.value)}
                placeholder="https://..."
                className="flex-1 px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
              <button
                type="button"
                onClick={addImage}
                className="px-3.5 py-2 text-xs bg-[#181B21] border border-[#262B35] text-[#F1F3F5] rounded-md cursor-pointer"
              >
                Agregar foto
              </button>
            </div>
            {formImages.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {formImages.map((u, idx) => (
                  <div
                    key={`${u}-${idx}`}
                    className="flex items-center gap-2 text-xs bg-[#0A0B0D] border border-[#262B35] px-2.5 py-1 rounded"
                  >
                    <span className="max-w-[180px] truncate text-[#A0A8B5]">{u}</span>
                    <button
                      type="button"
                      onClick={() => setFormImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[#F97316] cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {formError && <p className="text-xs text-[#F97316]">{formError}</p>}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Publicar en Mercado Retro'}
            </button>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="px-4 py-2.5 text-sm text-[#A0A8B5] hover:text-[#F1F3F5] cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Origin Tabs & Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {[
          { id: 'all', label: 'Todas' },
          { id: 'official', label: 'Oficial RETRO STATE' },
          { id: 'user', label: 'Particulares' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setOriginFilter(tab.id as 'all' | 'official' | 'user')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              originFilter === tab.id
                ? 'bg-[#39D98A] text-[#0A0B0D]'
                : 'bg-[#121418] border border-[#262B35] text-[#A0A8B5] hover:text-[#F1F3F5]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-8 pb-6 border-b border-[#262B35]">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#727B8A] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar modelo o título..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
          />
        </div>
        <select
          value={manufacturer}
          onChange={(e) => setManufacturer(e.target.value)}
          className="px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
        >
          <option value="Todos">Fabricante</option>
          {MANUFACTURERS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={generation}
          onChange={(e) => setGeneration(e.target.value)}
          className="px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
        >
          {GENERATIONS.map((g) => (
            <option key={g} value={g}>
              {g === 'Todas' ? 'Generación' : g}
            </option>
          ))}
        </select>
        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className="px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
        >
          <option value="Todos">Estado</option>
          {MARKET_CONDITIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          placeholder="Ubicación"
          className="px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
        />
      </div>

      <div className="mb-8 flex items-center gap-3 text-xs text-[#A0A8B5]">
        <label htmlFor="max-price">Precio máximo (ARS):</label>
        <input
          id="max-price"
          type="number"
          min={0}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Sin límite"
          className="w-36 px-3 py-1.5 text-xs font-mono bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-12 text-center">
          <p className="text-sm text-[#A0A8B5] mb-4">
            No hay publicaciones que coincidan con tus filtros en Mercado Retro.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setManufacturer('Todos');
              setGeneration('Todas');
              setCondition('Todos');
              setOriginFilter('all');
              setMaxPrice('');
              setLocationFilter('');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#181B21] border border-[#262B35] rounded-md text-[#F1F3F5] cursor-pointer"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              onClick={() => onNavigate('marketplace', item.slug)}
              className="group cursor-pointer bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden hover:border-[#39D98A]/60 transition-colors flex flex-col"
            >
              <SafeImage
                src={item.imageUrls[0]}
                alt={item.title}
                label={item.consoleModel}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs mb-1.5">
                  <span
                    className={`font-mono ${
                      item.isOfficial ? 'text-[#39D98A]' : 'text-[#F97316]'
                    }`}
                  >
                    {item.isOfficial ? 'Oficial' : 'Particular'}
                  </span>
                  <span className="text-[#A0A8B5]">
                    {' '}
                    · {item.condition} · {item.status}
                  </span>
                </p>
                <h2 className="text-base font-bold text-[#F1F3F5] mb-1.5 group-hover:text-[#39D98A] transition-colors">
                  {item.title}
                </h2>
                <p className="text-xs text-[#A0A8B5] mb-4">
                  {item.manufacturer} · {item.consoleModel} · {item.location}
                </p>
                <div className="mt-auto pt-3 border-t border-[#262B35] flex items-center justify-between">
                  <span className="font-mono text-base font-semibold text-[#F1F3F5] tabular-nums">
                    {formatArs(item.priceArs)}
                  </span>
                  <span className="text-[11px] text-[#727B8A] truncate max-w-[140px]">
                    {item.sellerName}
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
