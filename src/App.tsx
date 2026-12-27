import { useCallback, useEffect, useState } from 'react';
import { BlackHoleProvider } from './components/BlackHoleField';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import {
  REFERENCE_FORUM_POSTS,
  REFERENCE_MARKETPLACE,
  REFERENCE_REPAIRS,
  REFERENCE_STORE_PRODUCTS,
} from './data/referenceCatalog';
import {
  fetchForumPosts,
  fetchMarketplaceListings,
  fetchPublicProfiles,
  fetchRepairs,
  fetchStoreProducts,
} from './lib/firestoreService';
import { updateDocumentMeta, useHashRouter } from './lib/router';
import { AdminPage } from './pages/AdminPage';
import { CommunityPage } from './pages/CommunityPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProfilePage } from './pages/ProfilePage';
import { RepairsPage } from './pages/RepairsPage';
import { ServicePage } from './pages/ServicePage';
import { StorePage } from './pages/StorePage';
import type {
  ForumPost,
  MarketplaceListing,
  PublicProfile,
  RepairRecord,
  StoreProduct,
} from './types/retro';

const PAGE_META: Record<string, { title: string; description: string }> = {
  home: {
    title: 'RETRO STATE – Servicio Técnico, Tienda y Comunidad Retro Gaming',
    description:
      'El retro nunca muere, lo mantenemos vivo. Reparación de consolas clásicas, tienda verificada, Mercado Retro entre particulares y foro técnico.',
  },
  service: {
    title: 'Servicio Técnico – RETRO STATE',
    description:
      'Reparación electrónica, diagnóstico en banco CRT, recap, limpieza profunda y restauración de consolas retro.',
  },
  inquiries: {
    title: 'Consultas Técnicas – RETRO STATE',
    description:
      'Enviá los datos, síntoma y fotos de tu consola para recibir diagnóstico inicial y presupuesto.',
  },
  repairs: {
    title: 'Galería de Reparaciones – RETRO STATE',
    description:
      'Trabajos reales de restauración y reparación documentados con fotos de estado inicial, diagnóstico y resultado final.',
  },
  store: {
    title: 'Tienda Retro – RETRO STATE',
    description:
      'Consolas restauradas, videojuegos, mandos, cables y componentes electrónicos revisados en banco técnico.',
  },
  marketplace: {
    title: 'Mercado Retro – Compraventa entre usuarios | RETRO STATE',
    description:
      'Marketplace para comprar y vender consolas retro y accesorios entre particulares, con distinción clara de publicaciones oficiales.',
  },
  community: {
    title: 'Comunidad y Foro Técnico – RETRO STATE',
    description:
      'Foro técnico de consolas clásicas: consultas, tutoriales, electrónica, soluciones aceptadas y ranking de contribuyentes.',
  },
  contact: {
    title: 'Contacto – RETRO STATE',
    description: 'Canales de atención, horarios y ubicación del taller RETRO STATE.',
  },
  profile: {
    title: 'Mi Perfil – RETRO STATE',
    description: 'Gestioná tu perfil, publicaciones, temas guardados y notificaciones.',
  },
  admin: {
    title: 'Administración – RETRO STATE',
    description: 'Panel interno de gestión de RETRO STATE.',
  },
};

function RetroStateApp() {
  const { state, navigate } = useHashRouter();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [repairs, setRepairs] = useState<RepairRecord[]>([]);
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [contributors, setContributors] = useState<PublicProfile[]>([]);
  const [hasRealData, setHasRealData] = useState({
    products: false,
    repairs: false,
    listings: false,
    posts: false,
  });
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [pRes, rRes, mRes, fRes, uRes] = await Promise.allSettled([
        fetchStoreProducts(),
        fetchRepairs(),
        fetchMarketplaceListings(),
        fetchForumPosts(),
        fetchPublicProfiles(),
      ]);

      const dbProducts = pRes.status === 'fulfilled' ? pRes.value : [];
      const dbRepairs = rRes.status === 'fulfilled' ? rRes.value : [];
      const dbListings = mRes.status === 'fulfilled' ? mRes.value : [];
      const dbPosts = fRes.status === 'fulfilled' ? fRes.value : [];
      const dbUsers = uRes.status === 'fulfilled' ? uRes.value : [];

      setHasRealData({
        products: dbProducts.length > 0,
        repairs: dbRepairs.length > 0,
        listings: dbListings.length > 0,
        posts: dbPosts.length > 0,
      });

      setProducts(dbProducts.length > 0 ? dbProducts : REFERENCE_STORE_PRODUCTS);
      setRepairs(dbRepairs.length > 0 ? dbRepairs : REFERENCE_REPAIRS);
      setListings(dbListings.length > 0 ? dbListings : REFERENCE_MARKETPLACE);
      setPosts(dbPosts.length > 0 ? dbPosts : REFERENCE_FORUM_POSTS);
      setContributors(dbUsers);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const meta = PAGE_META[state.route] || PAGE_META.home;
    updateDocumentMeta(meta.title, meta.description);
  }, [state.route, state.slug]);

  return (
    <BlackHoleProvider>
      <div className="min-h-screen flex flex-col bg-transparent text-[#F1F3F5]">
        <Navbar currentRoute={state.route} onNavigate={navigate} />

        <main className="flex-1">
          {loading && state.route !== 'home' ? (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-8 animate-pulse">
              <div className="h-12 w-2/3 bg-[#121418]/80 rounded-md" />
              <div className="h-6 w-1/2 bg-[#121418]/80 rounded-md" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
                <div className="h-64 bg-[#121418]/80 rounded-lg" />
                <div className="h-64 bg-[#121418]/80 rounded-lg" />
                <div className="h-64 bg-[#121418]/80 rounded-lg" />
              </div>
            </div>
          ) : (
          <>
            {state.route === 'home' && (
              <HomePage
                products={products}
                repairs={repairs}
                forumPosts={posts}
                onNavigate={navigate}
              />
            )}
            {state.route === 'service' && (
              <ServicePage onNavigate={navigate} focusForm={false} />
            )}
            {state.route === 'inquiries' && (
              <ServicePage onNavigate={navigate} focusForm={true} />
            )}
            {state.route === 'repairs' && (
              <RepairsPage
                repairs={repairs}
                selectedSlug={state.slug}
                onNavigate={navigate}
              />
            )}
            {state.route === 'store' && (
              <StorePage
                products={products}
                selectedSlug={state.slug}
                onNavigate={navigate}
              />
            )}
            {state.route === 'marketplace' && (
              <MarketplacePage
                listings={listings}
                selectedSlug={state.slug}
                onRefresh={loadAll}
                onNavigate={navigate}
              />
            )}
            {state.route === 'community' && (
              <CommunityPage
                posts={posts}
                contributors={contributors}
                selectedSlug={state.slug}
                onRefresh={loadAll}
                onNavigate={navigate}
              />
            )}
            {state.route === 'contact' && <ContactPage onNavigate={navigate} />}
            {state.route === 'profile' && (
              <ProfilePage listings={listings} posts={posts} onNavigate={navigate} />
            )}
            {state.route === 'admin' && (
              <AdminPage
                products={products}
                repairs={repairs}
                listings={listings}
                posts={posts}
                users={contributors}
                hasRealData={hasRealData}
                onRefreshAll={loadAll}
              />
            )}
          </>
        )}
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </BlackHoleProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RetroStateApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
