import { Check, Save } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { formatArs, formatDateShort } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { markNotificationRead, updateUserProfiles } from '../lib/firestoreService';
import type { ForumPost, MarketplaceListing, RouteKey } from '../types/retro';
import { timestampToDate } from '../types/retro';

interface ProfilePageProps {
  listings: MarketplaceListing[];
  posts: ForumPost[];
  onNavigate: (route: RouteKey, slug?: string) => void;
}

export function ProfilePage({ listings, posts, onNavigate }: ProfilePageProps) {
  const {
    user,
    publicProfile,
    privateProfile,
    notifications,
    signIn,
    refreshProfile,
    refreshNotifications,
  } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  useEffect(() => {
    if (publicProfile) {
      setDisplayName(publicProfile.displayName || '');
      setBio(publicProfile.bio || '');
      setLocation(publicProfile.location || '');
      setSpecialty(publicProfile.specialty || '');
    }
    if (privateProfile) {
      setWhatsapp(privateProfile.whatsapp || '');
    }
  }, [publicProfile, privateProfile]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#F1F3F5] mb-3">Ingresá a tu perfil</h1>
        <p className="text-sm text-[#A0A8B5] mb-6">
          Iniciá sesión con Google para editar tu perfil público, gestionar tus publicaciones en
          Mercado Retro y ver tus notificaciones.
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

  const myListings = listings.filter((l) => l.sellerId === user.uid && !l.isReference);
  const myPosts = posts.filter((p) => p.authorId === user.uid && !p.isReference);
  const savedPosts = posts.filter((p) => privateProfile?.savedPostIds?.includes(p.id));

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    try {
      await updateUserProfiles(
        user.uid,
        { displayName, bio, location, specialty },
        whatsapp
      );
      await refreshProfile();
      setSavedOk(true);
      window.setTimeout(() => setSavedOk(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleReadNotif = async (id: string) => {
    await markNotificationRead(id);
    await refreshNotifications();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center justify-between gap-4 mb-2">
            <div>
              <p className="text-xs font-mono text-[#39D98A] mb-1">Perfil de miembro</p>
              <h1 className="text-2xl font-extrabold text-[#F1F3F5]">
                {publicProfile?.displayName || user.displayName || 'Mi cuenta'}
              </h1>
            </div>
            <div className="text-right font-mono text-xs text-[#A0A8B5] tabular-nums">
              <p className="text-[#39D98A] text-base font-semibold">
                {publicProfile?.reputation ?? 0} pts
              </p>
              <p>reputación</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Nombre público</label>
              <input
                required
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Ubicación</label>
              <input
                maxLength={80}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ej: CABA, Córdoba..."
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Especialidad o interés</label>
              <input
                maxLength={80}
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Ej: Electrónica 16-bit, CRT, Portátiles"
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">
                WhatsApp (privado, no se muestra públicamente)
              </label>
              <input
                maxLength={40}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Biografía breve</label>
            <textarea
              rows={3}
              maxLength={320}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{saving ? 'Guardando...' : 'Guardar perfil'}</span>
            </button>
            {savedOk && (
              <span className="inline-flex items-center gap-1 text-xs text-[#39D98A]">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Perfil actualizado
              </span>
            )}
          </div>
        </form>

        <section className="lg:col-span-5 bg-[#121418] border border-[#262B35] rounded-lg p-6">
          <h2 className="text-base font-bold text-[#F1F3F5] mb-4">Notificaciones</h2>
          {notifications.length === 0 ? (
            <p className="text-xs text-[#727B8A]">No tenés notificaciones pendientes.</p>
          ) : (
            <div className="divide-y divide-[#262B35]">
              {notifications.map((n) => (
                <div key={n.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className={`text-xs ${n.read ? 'text-[#727B8A]' : 'text-[#F1F3F5]'}`}>
                      {n.message}
                    </p>
                    <p className="text-[11px] font-mono text-[#727B8A] mt-0.5">
                      {formatDateShort(timestampToDate(n.createdAt))}
                    </p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleReadNotif(n.id)}
                      className="text-[11px] text-[#39D98A] hover:underline shrink-0 cursor-pointer"
                    >
                      Leída
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-5">
          <h3 className="text-sm font-bold text-[#F1F3F5] mb-3">
            Mis publicaciones ({myListings.length})
          </h3>
          {myListings.length === 0 ? (
            <p className="text-xs text-[#727B8A]">Todavía no publicaste en Mercado Retro.</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {myListings.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('marketplace', l.slug)}
                    className="text-left hover:text-[#39D98A] cursor-pointer"
                  >
                    <span className="block font-medium text-[#F1F3F5]">{l.title}</span>
                    <span className="font-mono text-[#A0A8B5]">
                      {formatArs(l.priceArs)} · {l.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-5">
          <h3 className="text-sm font-bold text-[#F1F3F5] mb-3">
            Mis temas del foro ({myPosts.length})
          </h3>
          {myPosts.length === 0 ? (
            <p className="text-xs text-[#727B8A]">Aún no creaste temas en la comunidad.</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {myPosts.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('community', p.slug)}
                    className="text-left hover:text-[#39D98A] cursor-pointer"
                  >
                    <span className="block font-medium text-[#F1F3F5]">{p.title}</span>
                    <span className="font-mono text-[#A0A8B5]">{p.tag}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-5">
          <h3 className="text-sm font-bold text-[#F1F3F5] mb-3">
            Temas guardados ({savedPosts.length})
          </h3>
          {savedPosts.length === 0 ? (
            <p className="text-xs text-[#727B8A]">Guardá guías o consultas para leerlas después.</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {savedPosts.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('community', p.slug)}
                    className="text-left font-medium text-[#F1F3F5] hover:text-[#39D98A] cursor-pointer"
                  >
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
