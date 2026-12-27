import { CheckCircle2, Database, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { formatArs, MEDIA_ASSETS } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { MANUFACTURERS, STORE_CATEGORIES } from '../data/referenceCatalog';
import {
  createCategory,
  createRepair,
  createStoreProduct,
  deleteCategory,
  deleteForumPost,
  deleteMarketplaceListing,
  deleteRepair,
  deleteStoreProduct,
  fetchAllInquiries,
  fetchCategories,
  saveSiteConfig,
  seedStarterCatalog,
  updateForumPostAdmin,
  updateInquiryAdmin,
  updateMarketplaceListing,
} from '../lib/firestoreService';
import type {
  ForumCategoryItem,
  ForumPost,
  InquiryStatus,
  MarketplaceListing,
  ProductAvailability,
  ProductCondition,
  PublicProfile,
  RepairRecord,
  RepairStatus,
  SiteConfig,
  StoreCategory,
  StoreProduct,
  TechnicalInquiry,
} from '../types/retro';

interface AdminPageProps {
  products: StoreProduct[];
  repairs: RepairRecord[];
  listings: MarketplaceListing[];
  posts: ForumPost[];
  users: PublicProfile[];
  hasRealData: {
    products: boolean;
    repairs: boolean;
    listings: boolean;
    posts: boolean;
  };
  onRefreshAll: () => Promise<void>;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'repairs'
  | 'inquiries'
  | 'marketplace'
  | 'forum'
  | 'users'
  | 'categories'
  | 'settings';

export function AdminPage({
  products,
  repairs,
  listings,
  posts,
  users,
  hasRealData,
  onRefreshAll,
}: AdminPageProps) {
  const { user, isAdmin, siteConfig, refreshSiteConfig, signIn } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [inquiries, setInquiries] = useState<TechnicalInquiry[]>([]);
  const [categories, setCategories] = useState<ForumCategoryItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Store form
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCat, setPCat] = useState<StoreCategory>('Restauradas');
  const [pMan, setPMan] = useState<string>(MANUFACTURERS[0]);
  const [pCond, setPCond] = useState<ProductCondition>('Restaurado');
  const [pAvail, setPAvail] = useState<ProductAvailability>('En stock');
  const [pImg, setPImg] = useState<string>(MEDIA_ASSETS.storeSnes);
  const [pFeat, setPFeat] = useState(true);

  // Repair form
  const [rTitle, setRTitle] = useState('');
  const [rMan, setRMan] = useState<string>(MANUFACTURERS[0]);
  const [rModel, setRModel] = useState('');
  const [rType, setRType] = useState('Placas y recap');
  const [rProb, setRProb] = useState('');
  const [rDiag, setRDiag] = useState('');
  const [rWork, setRWork] = useState('');
  const [rStatus, setRStatus] = useState<RepairStatus>('Completada');
  const [rBefore, setRBefore] = useState<string>(MEDIA_ASSETS.repairPcb);
  const [rAfter, setRAfter] = useState<string>(MEDIA_ASSETS.storeSnes);

  // Category form
  const [cName, setCName] = useState('');
  const [cScope, setCScope] = useState<'store' | 'forum' | 'repair'>('forum');
  const [cDesc, setCDesc] = useState('');

  // Settings form
  const [cfg, setCfg] = useState<SiteConfig>(siteConfig);

  useEffect(() => {
    setCfg(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchAllInquiries().then(setInquiries).catch(() => setInquiries([]));
    fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, [isAdmin]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#F1F3F5] mb-3">Acceso administrativo</h1>
        <p className="text-sm text-[#A0A8B5] mb-6">
          Iniciá sesión con tu cuenta de administrador para gestionar el contenido de RETRO STATE.
        </p>
        <button
          type="button"
          onClick={signIn}
          className="px-5 py-2.5 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer"
        >
          Acceder con Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#F1F3F5] mb-3">Acceso restringido</h1>
        <p className="text-sm text-[#A0A8B5]">
          Tu cuenta no tiene permisos de administración sobre esta plataforma.
        </p>
      </div>
    );
  }

  const notify = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedStarterCatalog(user.uid);
      await onRefreshAll();
      notify(`Catálogo base cargado en Firestore (${res.added} documentos creados).`);
    } finally {
      setSeeding(false);
    }
  };

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    await createStoreProduct(user.uid, {
      name: pName,
      description: pDesc,
      priceArs: Number(pPrice) || 0,
      category: pCat,
      manufacturer: pMan,
      condition: pCond,
      availability: pAvail,
      imageUrl: pImg,
      featured: pFeat,
    });
    setPName('');
    setPDesc('');
    setPPrice('');
    await onRefreshAll();
    notify('Producto publicado en la tienda oficial.');
  };

  const handleAddRepair = async (e: FormEvent) => {
    e.preventDefault();
    await createRepair(user.uid, {
      title: rTitle,
      manufacturer: rMan,
      consoleModel: rModel,
      repairType: rType,
      initialProblem: rProb,
      diagnosis: rDiag,
      workPerformed: rWork,
      status: rStatus,
      beforeImageUrl: rBefore,
      afterImageUrl: rAfter,
      publishedDate: new Date().toISOString().slice(0, 10),
      featured: true,
    });
    setRTitle('');
    setRModel('');
    setRProb('');
    setRDiag('');
    setRWork('');
    await onRefreshAll();
    notify('Reparación agregada a la galería.');
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    await saveSiteConfig(cfg);
    await refreshSiteConfig();
    notify('Configuración del sitio guardada.');
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    await createCategory({ name: cName, scope: cScope, description: cDesc, order: categories.length });
    setCName('');
    setCDesc('');
    const list = await fetchCategories();
    setCategories(list);
    notify('Categoría creada.');
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Resumen' },
    { id: 'products', label: 'Tienda' },
    { id: 'repairs', label: 'Reparaciones' },
    { id: 'inquiries', label: 'Consultas' },
    { id: 'marketplace', label: 'Mercado' },
    { id: 'forum', label: 'Foro' },
    { id: 'users', label: 'Usuarios' },
    { id: 'categories', label: 'Categorías' },
    { id: 'settings', label: 'Configuración' },
  ];

  const realProducts = hasRealData.products ? products : [];
  const realRepairs = hasRealData.repairs ? repairs : [];
  const realListings = hasRealData.listings ? listings : [];
  const realPosts = hasRealData.posts ? posts : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-mono text-[#39D98A] mb-1">Panel interno · RETRO STATE</p>
          <h1 className="text-3xl font-extrabold text-[#F1F3F5]">Administración</h1>
        </div>
        {statusMsg && (
          <p className="inline-flex items-center gap-1.5 text-xs text-[#39D98A]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{statusMsg}</span>
          </p>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 border-b border-[#262B35]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id
                ? 'bg-[#39D98A] text-[#0A0B0D]'
                : 'bg-[#121418] border border-[#262B35] text-[#A0A8B5] hover:text-[#F1F3F5]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Productos DB', value: realProducts.length },
              { label: 'Reparaciones DB', value: realRepairs.length },
              { label: 'Consultas DB', value: inquiries.length },
              { label: 'Publicaciones DB', value: realListings.length },
              { label: 'Temas foro DB', value: realPosts.length },
              { label: 'Usuarios DB', value: users.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-[#121418] border border-[#262B35] rounded-lg p-4"
              >
                <p className="text-xs text-[#A0A8B5] mb-1">{stat.label}</p>
                <p className="font-mono text-2xl font-bold text-[#F1F3F5] tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-[#121418] border border-[#262B35] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#F1F3F5] mb-1 flex items-center gap-2">
                <Database className="w-4 h-4 text-[#39D98A]" aria-hidden="true" />
                <span>Inicializar colecciones con catálogo base</span>
              </h2>
              <p className="text-xs text-[#A0A8B5] max-w-2xl">
                Carga únicamente en colecciones vacías los registros iniciales de muestra para
                poder editarlos o borrarlos desde este panel (8 documentos como máximo).
              </p>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="px-4 py-2 text-xs font-semibold bg-[#F97316] text-[#0A0B0D] rounded-md whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {seeding ? 'Cargando...' : 'Cargar catálogo base'}
            </button>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddProduct}
            className="lg:col-span-5 bg-[#121418] border border-[#262B35] rounded-lg p-6 space-y-3 h-fit"
          >
            <h2 className="text-base font-bold text-[#F1F3F5]">Nuevo producto oficial</h2>
            <input required placeholder="Nombre" value={pName} onChange={(e) => setPName(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <textarea required rows={3} placeholder="Descripción (mínimo 10 caracteres)" value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" min={0} placeholder="Precio ARS" value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="w-full px-3 py-2 text-sm font-mono bg-[#0A0B0D] border border-[#262B35] rounded-md" />
              <select value={pCat} onChange={(e) => setPCat(e.target.value as StoreCategory)} className="px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md">
                {STORE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={pMan} onChange={(e) => setPMan(e.target.value)} className="px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md">
                {MANUFACTURERS.map((m) => <option key={m}>{m}</option>)}
              </select>
              <select value={pCond} onChange={(e) => setPCond(e.target.value as ProductCondition)} className="px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md">
                {['Nuevo', 'Restaurado', 'Excelente', 'Muy bueno', 'Usado'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <select value={pAvail} onChange={(e) => setPAvail(e.target.value as ProductAvailability)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md">
              {['En stock', 'Última unidad', 'Bajo pedido', 'Sin stock'].map((a) => <option key={a}>{a}</option>)}
            </select>
            <input required value={pImg} onChange={(e) => setPImg(e.target.value)} placeholder="URL imagen" className="w-full px-3 py-2 text-xs bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <label className="flex items-center gap-2 text-xs text-[#A0A8B5]">
              <input type="checkbox" checked={pFeat} onChange={(e) => setPFeat(e.target.checked)} />
              Destacar en inicio
            </label>
            <button type="submit" className="w-full py-2.5 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer">
              Publicar producto
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#121418] border border-[#262B35] rounded-lg p-6">
            <h2 className="text-base font-bold text-[#F1F3F5] mb-4">Productos en Firestore ({realProducts.length})</h2>
            <div className="divide-y divide-[#262B35]">
              {realProducts.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F1F3F5] truncate">{p.name}</p>
                    <p className="text-xs font-mono text-[#A0A8B5]">{formatArs(p.priceArs)} · {p.availability}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteStoreProduct(p.id);
                      await onRefreshAll();
                      notify('Producto eliminado.');
                    }}
                    className="text-[#F97316] p-1.5 cursor-pointer"
                    aria-label="Eliminar producto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {realProducts.length === 0 && (
                <p className="text-xs text-[#727B8A]">Aún no hay productos guardados en Firestore.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'repairs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddRepair}
            className="lg:col-span-5 bg-[#121418] border border-[#262B35] rounded-lg p-6 space-y-3 h-fit"
          >
            <h2 className="text-base font-bold text-[#F1F3F5]">Registrar reparación</h2>
            <input required placeholder="Título del trabajo" value={rTitle} onChange={(e) => setRTitle(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <div className="grid grid-cols-2 gap-3">
              <select value={rMan} onChange={(e) => setRMan(e.target.value)} className="px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md">
                {MANUFACTURERS.map((m) => <option key={m}>{m}</option>)}
              </select>
              <input required placeholder="Modelo consola" value={rModel} onChange={(e) => setRModel(e.target.value)} className="px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Tipo (Ej: Recap)" value={rType} onChange={(e) => setRType(e.target.value)} className="px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
              <select value={rStatus} onChange={(e) => setRStatus(e.target.value as RepairStatus)} className="px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md">
                {['En diagnóstico', 'En reparación', 'Completada', 'Entregada'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <textarea required rows={2} placeholder="Problema inicial" value={rProb} onChange={(e) => setRProb(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <textarea required rows={2} placeholder="Diagnóstico" value={rDiag} onChange={(e) => setRDiag(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <textarea required rows={2} placeholder="Trabajo realizado" value={rWork} onChange={(e) => setRWork(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <input required value={rBefore} onChange={(e) => setRBefore(e.target.value)} placeholder="URL foto antes" className="w-full px-3 py-2 text-xs bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <input required value={rAfter} onChange={(e) => setRAfter(e.target.value)} placeholder="URL foto después" className="w-full px-3 py-2 text-xs bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <button type="submit" className="w-full py-2.5 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer">
              Publicar reparación
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#121418] border border-[#262B35] rounded-lg p-6">
            <h2 className="text-base font-bold text-[#F1F3F5] mb-4">Reparaciones en Firestore ({realRepairs.length})</h2>
            <div className="divide-y divide-[#262B35]">
              {realRepairs.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F1F3F5] truncate">{r.title}</p>
                    <p className="text-xs text-[#A0A8B5]">{r.consoleModel} · {r.status}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteRepair(r.id);
                      await onRefreshAll();
                      notify('Reparación eliminada.');
                    }}
                    className="text-[#F97316] p-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {realRepairs.length === 0 && (
                <p className="text-xs text-[#727B8A]">Aún no hay reparaciones en Firestore.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-6 space-y-4">
          <h2 className="text-base font-bold text-[#F1F3F5]">Consultas técnicas ({inquiries.length})</h2>
          {inquiries.length === 0 ? (
            <p className="text-xs text-[#727B8A]">No hay consultas técnicas registradas.</p>
          ) : (
            <div className="divide-y divide-[#262B35]">
              {inquiries.map((inq) => (
                <div key={inq.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#F1F3F5]">
                      {inq.name} · {inq.consoleModel} ({inq.serviceType})
                    </p>
                    <select
                      value={inq.status}
                      onChange={async (e) => {
                        await updateInquiryAdmin(inq.id, e.target.value as InquiryStatus, inq.adminNotes || '');
                        setInquiries(await fetchAllInquiries());
                        notify('Estado actualizado.');
                      }}
                      className="px-2.5 py-1 text-xs bg-[#0A0B0D] border border-[#262B35] rounded"
                    >
                      {['Pendiente', 'En revisión', 'Presupuestado', 'En taller', 'Cerrada'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-[#A0A8B5]">{inq.description}</p>
                  <p className="text-xs font-mono text-[#727B8A]">Contacto: {inq.contact}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'marketplace' && (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-6">
          <h2 className="text-base font-bold text-[#F1F3F5] mb-4">Publicaciones Mercado Retro ({realListings.length})</h2>
          <div className="divide-y divide-[#262B35]">
            {realListings.map((l) => (
              <div key={l.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F1F3F5]">{l.title}</p>
                  <p className="text-xs text-[#A0A8B5]">
                    {l.sellerName} · {formatArs(l.priceArs)} · {l.status} · {l.isOfficial ? 'Oficial' : 'Particular'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateMarketplaceListing(l.id, { featured: !l.featured });
                      await onRefreshAll();
                    }}
                    className="px-2.5 py-1 text-xs border border-[#262B35] rounded text-[#39D98A] cursor-pointer"
                  >
                    {l.featured ? 'Quitar destacado' : 'Destacar'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteMarketplaceListing(l.id);
                      await onRefreshAll();
                    }}
                    className="text-[#F97316] p-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {realListings.length === 0 && (
              <p className="text-xs text-[#727B8A]">Aún no hay publicaciones en Firestore.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'forum' && (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-6">
          <h2 className="text-base font-bold text-[#F1F3F5] mb-4">Moderación del foro ({realPosts.length})</h2>
          <div className="divide-y divide-[#262B35]">
            {realPosts.map((p) => (
              <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F1F3F5]">{p.title}</p>
                  <p className="text-xs text-[#A0A8B5]">{p.authorName} · {p.category} · {p.tag}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateForumPostAdmin(p.id, { featured: !p.featured });
                      await onRefreshAll();
                    }}
                    className="px-2.5 py-1 text-xs border border-[#262B35] rounded text-[#39D98A] cursor-pointer"
                  >
                    {p.featured ? 'Quitar destacado' : 'Destacar'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteForumPost(p.id);
                      await onRefreshAll();
                    }}
                    className="text-[#F97316] p-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {realPosts.length === 0 && (
              <p className="text-xs text-[#727B8A]">Aún no hay publicaciones en Firestore.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-6">
          <h2 className="text-base font-bold text-[#F1F3F5] mb-4">Perfiles públicos ({users.length})</h2>
          <div className="divide-y divide-[#262B35]">
            {users.map((u) => (
              <div key={u.uid} className="py-3 flex items-center justify-between text-xs">
                <span className="text-[#F1F3F5] font-medium">{u.displayName}</span>
                <span className="font-mono text-[#A0A8B5] tabular-nums">
                  {u.reputation} pts · {u.postsCount} temas · {u.listingsCount} ventas
                </span>
              </div>
            ))}
            {users.length === 0 && <p className="text-xs text-[#727B8A]">Sin usuarios registrados aún.</p>}
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleAddCategory} className="lg:col-span-5 bg-[#121418] border border-[#262B35] rounded-lg p-6 space-y-3 h-fit">
            <h2 className="text-base font-bold text-[#F1F3F5]">Nueva categoría</h2>
            <input required placeholder="Nombre" value={cName} onChange={(e) => setCName(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <select value={cScope} onChange={(e) => setCScope(e.target.value as 'store' | 'forum' | 'repair')} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md">
              <option value="forum">Foro</option>
              <option value="store">Tienda</option>
              <option value="repair">Reparaciones</option>
            </select>
            <input placeholder="Descripción breve" value={cDesc} onChange={(e) => setCDesc(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            <button type="submit" className="w-full py-2.5 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer">
              Agregar categoría
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#121418] border border-[#262B35] rounded-lg p-6">
            <h2 className="text-base font-bold text-[#F1F3F5] mb-4">Categorías ({categories.length})</h2>
            <div className="divide-y divide-[#262B35]">
              {categories.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="text-[#F1F3F5] font-medium">{c.name}</p>
                    <p className="text-[#727B8A]">{c.scope} · {c.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCategory(c.id);
                      setCategories(await fetchCategories());
                    }}
                    className="text-[#F97316] p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {categories.length === 0 && (
                <p className="text-xs text-[#727B8A]">Se usan las categorías estándar del catálogo hasta que agregues personalizadas.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveConfig} className="max-w-2xl bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-[#F1F3F5]">Configuración real del sitio</h2>
          <p className="text-xs text-[#A0A8B5]">
            Cargá aquí el número real de WhatsApp (formato internacional sin + ni espacios, ej: 5491112345678).
          </p>
          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Número de WhatsApp</label>
            <input value={cfg.whatsappNumber} onChange={(e) => setCfg({ ...cfg, whatsappNumber: e.target.value })} placeholder="549..." className="w-full px-3 py-2 text-sm font-mono bg-[#0A0B0D] border border-[#262B35] rounded-md" />
          </div>
          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Correo de contacto</label>
            <input type="email" value={cfg.contactEmail} onChange={(e) => setCfg({ ...cfg, contactEmail: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
          </div>
          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Ubicación / envíos</label>
            <input value={cfg.workshopLocation} onChange={(e) => setCfg({ ...cfg, workshopLocation: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
          </div>
          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Horarios de atención</label>
            <input value={cfg.serviceHours} onChange={(e) => setCfg({ ...cfg, serviceHours: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Instagram</label>
              <input value={cfg.instagramHandle} onChange={(e) => setCfg({ ...cfg, instagramHandle: e.target.value })} placeholder="@usuario" className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">YouTube</label>
              <input value={cfg.youtubeHandle} onChange={(e) => setCfg({ ...cfg, youtubeHandle: e.target.value })} placeholder="@canal" className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md" />
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer">
            Guardar configuración
          </button>
        </form>
      )}
    </div>
  );
}
