import {
  ArrowLeft,
  Bell,
  Bookmark,
  CheckCircle2,
  Heart,
  MessageSquare,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ShareLinkButton } from '../components/ActionControls';
import { SafeImage } from '../components/SafeImage';
import { formatDateShort } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { FORUM_CATEGORIES, FORUM_TAGS, MANUFACTURERS } from '../data/referenceCatalog';
import {
  addForumComment,
  createForumPost,
  deleteForumPost,
  fetchForumComments,
  hasUserLikedPost,
  markCommentAsSolution,
  toggleForumLike,
} from '../lib/firestoreService';
import { buildShareUrl } from '../lib/router';
import type {
  ForumCategory,
  ForumComment,
  ForumPost,
  ForumTag,
  PublicProfile,
  RouteKey,
} from '../types/retro';
import { timestampToDate } from '../types/retro';

interface CommunityPageProps {
  posts: ForumPost[];
  contributors: PublicProfile[];
  selectedSlug?: string;
  onRefresh: () => Promise<void>;
  onNavigate: (route: RouteKey, slug?: string) => void;
}

export function CommunityPage({
  posts,
  contributors,
  selectedSlug,
  onRefresh,
  onNavigate,
}: CommunityPageProps) {
  const { user, isAdmin, privateProfile, signIn, toggleSavePost, toggleFollowPost } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [manufacturer, setManufacturer] = useState('Todos');
  const [tagFilter, setTagFilter] = useState('Todas');
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');

  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postCat, setPostCat] = useState<ForumCategory>('Consultas técnicas');
  const [postMan, setPostMan] = useState<string>(MANUFACTURERS[0]);
  const [postModel, setPostModel] = useState('');
  const [postTag, setPostTag] = useState<ForumTag>('SIN RESOLVER');
  const [photoInput, setPhotoInput] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [comments, setComments] = useState<ForumComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [liked, setLiked] = useState(false);

  const selectedPost = selectedSlug
    ? posts.find((p) => p.slug === selectedSlug || p.id === selectedSlug)
    : undefined;

  useEffect(() => {
    if (!selectedPost || selectedPost.isReference) {
      setComments([]);
      setLiked(false);
      return;
    }
    fetchForumComments(selectedPost.id)
      .then(setComments)
      .catch(() => setComments([]));
    if (user) {
      hasUserLikedPost(selectedPost.id, user.uid)
        .then(setLiked)
        .catch(() => setLiked(false));
    } else {
      setLiked(false);
    }
  }, [selectedPost, user]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = posts.filter((p) => {
      if (category !== 'Todas' && p.category !== category) return false;
      if (manufacturer !== 'Todos' && p.manufacturer !== manufacturer) return false;
      if (tagFilter !== 'Todas' && p.tag !== tagFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.content.toLowerCase().includes(q) &&
        !p.consoleModel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'popular') {
      return [...list].sort(
        (a, b) => b.likesCount + b.commentsCount * 2 - (a.likesCount + a.commentsCount * 2)
      );
    }
    return list;
  }, [posts, category, manufacturer, tagFilter, search, sortBy]);

  const topContributors = useMemo(
    () =>
      [...contributors]
        .filter((c) => c.reputation > 0 || c.postsCount > 0 || c.solutionsCount > 0)
        .sort((a, b) => b.reputation - a.reputation)
        .slice(0, 5),
    [contributors]
  );

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);
    if (title.trim().length < 5 || content.trim().length < 10 || postModel.trim().length < 1) {
      setFormError('Completá título (mínimo 5), modelo de consola y contenido (mínimo 10 caracteres).');
      return;
    }
    setSubmitting(true);
    try {
      await createForumPost(
        {
          uid: user.uid,
          displayName: user.displayName || user.email?.split('@')[0] || 'Usuario',
          photoURL: user.photoURL || '',
        },
        {
          title,
          content,
          category: postCat,
          manufacturer: postMan,
          consoleModel: postModel,
          tag: postTag,
          imageUrls: photoUrls,
        }
      );
      setTitle('');
      setContent('');
      setPostModel('');
      setPhotoUrls([]);
      setShowNewForm(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No pudimos publicar el tema.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !selectedPost || selectedPost.isReference) return;
    if (commentBody.trim().length < 2) return;
    setCommentLoading(true);
    try {
      await addForumComment(
        selectedPost.id,
        selectedPost.authorId,
        selectedPost.slug,
        {
          uid: user.uid,
          displayName: user.displayName || user.email?.split('@')[0] || 'Usuario',
          photoURL: user.photoURL || '',
        },
        commentBody
      );
      setCommentBody('');
      const updated = await fetchForumComments(selectedPost.id);
      setComments(updated);
      await onRefresh();
    } finally {
      setCommentLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      signIn();
      return;
    }
    if (!selectedPost || selectedPost.isReference) return;
    const nowLiked = await toggleForumLike(selectedPost.id, selectedPost.authorId, selectedPost.slug, {
      uid: user.uid,
      displayName: user.displayName || 'Usuario',
    });
    setLiked(nowLiked);
    await onRefresh();
  };

  const handleMarkSolution = async (comment: ForumComment) => {
    if (!user || !selectedPost || selectedPost.isReference) return;
    await markCommentAsSolution(
      selectedPost.id,
      comment.id,
      comment.authorId,
      selectedPost.slug,
      { uid: user.uid, displayName: user.displayName || 'Usuario' }
    );
    const updated = await fetchForumComments(selectedPost.id);
    setComments(updated);
    await onRefresh();
  };

  const handleDeletePost = async () => {
    if (!selectedPost || selectedPost.isReference) return;
    await deleteForumPost(selectedPost.id);
    await onRefresh();
    onNavigate('community');
  };

  if (selectedPost) {
    const isSaved = Boolean(privateProfile?.savedPostIds?.includes(selectedPost.id));
    const isFollowed = Boolean(privateProfile?.followedPostIds?.includes(selectedPost.id));
    const canMarkSolution =
      !selectedPost.isReference &&
      Boolean(user && (user.uid === selectedPost.authorId || isAdmin)) &&
      !selectedPost.solvedCommentId;
    const canDelete =
      !selectedPost.isReference &&
      Boolean(user && (user.uid === selectedPost.authorId || isAdmin));

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          type="button"
          onClick={() => onNavigate('community')}
          className="inline-flex items-center gap-1.5 text-sm text-[#A0A8B5] hover:text-[#F1F3F5] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al foro</span>
        </button>

        <article className="bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <p className="text-xs text-[#A0A8B5]">
              <span
                className={`font-mono ${
                  selectedPost.tag === 'SOLUCIONADO' ? 'text-[#39D98A]' : 'text-[#F97316]'
                }`}
              >
                {selectedPost.tag}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{selectedPost.category}</span>
              <span aria-hidden="true"> · </span>
              <span>{selectedPost.manufacturer}</span>
              <span aria-hidden="true"> · </span>
              <span>{selectedPost.consoleModel}</span>
            </p>
            <ShareLinkButton
              url={buildShareUrl('community', selectedPost.slug)}
              title={selectedPost.title}
            />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F1F3F5] mb-3">
            {selectedPost.title}
          </h1>

          <p className="text-xs text-[#727B8A] mb-6">
            Por <span className="text-[#F1F3F5] font-medium">{selectedPost.authorName}</span> ·{' '}
            {formatDateShort(timestampToDate(selectedPost.createdAt))}
            {selectedPost.isReference ? ' · Guía base de referencia' : ''}
          </p>

          <div className="text-sm text-[#F1F3F5]/90 leading-relaxed whitespace-pre-line mb-6">
            {selectedPost.content}
          </div>

          {selectedPost.imageUrls.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {selectedPost.imageUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="rounded-md overflow-hidden border border-[#262B35]"
                >
                  <SafeImage src={url} alt={`${selectedPost.title} imagen ${idx + 1}`} />
                </div>
              ))}
            </div>
          )}

          <div className="pt-5 border-t border-[#262B35] flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={selectedPost.isReference}
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer disabled:opacity-50 ${
                liked
                  ? 'bg-[#39D98A]/15 border-[#39D98A] text-[#39D98A]'
                  : 'bg-[#181B21] border-[#262B35] text-[#A0A8B5] hover:text-[#F1F3F5]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono tabular-nums">{selectedPost.likesCount}</span>
              <span>Útil</span>
            </button>

            <button
              type="button"
              onClick={() => (user ? toggleSavePost(selectedPost.id) : signIn())}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#F97316]/15 border-[#F97316] text-[#F97316]'
                  : 'bg-[#181B21] border-[#262B35] text-[#A0A8B5] hover:text-[#F1F3F5]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isSaved ? 'Guardado' : 'Guardar'}</span>
            </button>

            <button
              type="button"
              onClick={() => (user ? toggleFollowPost(selectedPost.id) : signIn())}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                isFollowed
                  ? 'bg-[#39D98A]/15 border-[#39D98A] text-[#39D98A]'
                  : 'bg-[#181B21] border-[#262B35] text-[#A0A8B5] hover:text-[#F1F3F5]'
              }`}
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isFollowed ? 'Siguiendo' : 'Seguir tema'}</span>
            </button>

            {canDelete && (
              <button
                type="button"
                onClick={handleDeletePost}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#F97316] border border-[#F97316]/40 rounded-md cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Eliminar tema</span>
              </button>
            )}
          </div>
        </article>

        {/* Comments */}
        <section className="space-y-5">
          <h2 className="text-lg font-bold text-[#F1F3F5]">
            Respuestas ({selectedPost.isReference ? 0 : comments.length})
          </h2>

          {selectedPost.isReference ? (
            <p className="text-xs text-[#727B8A] bg-[#121418] border border-[#262B35] rounded-lg p-5">
              Esta es una guía editorial de referencia. El administrador puede cargarla a la base de
              datos desde el panel para habilitar comentarios, likes y soluciones en vivo.
            </p>
          ) : (
            <>
              {comments.length === 0 ? (
                <p className="text-sm text-[#A0A8B5] bg-[#121418] border border-[#262B35] rounded-lg p-6">
                  Todavía no hay respuestas. Compartí tu experiencia o diagnóstico para ayudar.
                </p>
              ) : (
                <div className="space-y-3">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className={`p-5 rounded-lg border ${
                        c.isSolution
                          ? 'bg-[#39D98A]/5 border-[#39D98A]/60'
                          : 'bg-[#121418] border-[#262B35]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <p className="text-xs text-[#A0A8B5]">
                          <span className="text-[#F1F3F5] font-semibold">{c.authorName}</span> ·{' '}
                          {formatDateShort(timestampToDate(c.createdAt))}
                        </p>
                        {c.isSolution && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-[#39D98A]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Solución aceptada</span>
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#F1F3F5] leading-relaxed whitespace-pre-line">
                        {c.body}
                      </p>
                      {canMarkSolution && (
                        <button
                          type="button"
                          onClick={() => handleMarkSolution(c)}
                          className="mt-3 text-xs font-medium text-[#39D98A] hover:underline cursor-pointer"
                        >
                          Marcar como solución (+15 pts de reputación)
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleCommentSubmit}
                className="bg-[#121418] border border-[#262B35] rounded-lg p-5 space-y-3"
              >
                {!user ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#A0A8B5]">
                      Iniciá sesión para responder y sumar reputación en la comunidad.
                    </p>
                    <button
                      type="button"
                      onClick={signIn}
                      className="px-4 py-2 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md cursor-pointer"
                    >
                      Acceder
                    </button>
                  </div>
                ) : (
                  <>
                    <textarea
                      rows={3}
                      required
                      maxLength={3000}
                      value={commentBody}
                      onChange={(e) => setCommentBody(e.target.value)}
                      placeholder="Escribí una respuesta técnica, medición o paso a paso..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
                    />
                    <button
                      type="submit"
                      disabled={commentLoading}
                      className="px-4 py-2 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md disabled:opacity-50 cursor-pointer"
                    >
                      {commentLoading ? 'Publicando...' : 'Publicar respuesta'}
                    </button>
                  </>
                )}
              </form>
            </>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#39D98A] mb-2">Comunidad y foro técnico</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F1F3F5] mb-3">
            Base de conocimientos, consultas y guías de restauración
          </h1>
          <p className="text-base text-[#A0A8B5] leading-relaxed">
            Compartí reparaciones, hacé preguntas técnicas, marcá respuestas como solución y
            construí tu reputación junto a otros aficionados retro.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!user) {
              signIn();
              return;
            }
            setShowNewForm((v) => !v);
          }}
          className="inline-flex items-center gap-2 self-start px-5 py-2.5 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md hover:bg-[#2FC57B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showNewForm ? 'Cerrar editor' : 'Nuevo tema'}</span>
        </button>
      </div>

      {showNewForm && user && (
        <form
          onSubmit={handleCreatePost}
          className="mb-10 bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#F1F3F5]">Crear publicación en el foro</h2>
          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Título</label>
            <input
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Sin video en Mega Drive Model 2 tras cambio de fuente"
              className="w-full px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Categoría</label>
              <select
                value={postCat}
                onChange={(e) => setPostCat(e.target.value as ForumCategory)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              >
                {FORUM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Fabricante</label>
              <select
                value={postMan}
                onChange={(e) => setPostMan(e.target.value)}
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
              <label className="block text-xs text-[#A0A8B5] mb-1">Consola / Modelo</label>
              <input
                required
                maxLength={80}
                value={postModel}
                onChange={(e) => setPostModel(e.target.value)}
                placeholder="Ej: Sega Mega Drive 2"
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A0A8B5] mb-1">Etiqueta</label>
              <select
                value={postTag}
                onChange={(e) => setPostTag(e.target.value as ForumTag)}
                className="w-full px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              >
                {FORUM_TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">Contenido o procedimiento</label>
            <textarea
              required
              rows={5}
              maxLength={5000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Describí síntomas, mediciones, herramientas o los pasos de tu tutorial."
              className="w-full px-3.5 py-2.5 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A0A8B5] mb-1">
              Fotografías (URLs https://, opcional, hasta 4)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={photoInput}
                onChange={(e) => setPhotoInput(e.target.value)}
                placeholder="https://..."
                className="flex-1 px-3 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
              <button
                type="button"
                onClick={() => {
                  const v = photoInput.trim();
                  if (v.startsWith('http') && photoUrls.length < 4) {
                    setPhotoUrls((p) => [...p, v]);
                    setPhotoInput('');
                  }
                }}
                className="px-3 py-2 text-xs bg-[#181B21] border border-[#262B35] text-[#F1F3F5] rounded-md cursor-pointer"
              >
                Agregar
              </button>
            </div>
          </div>
          {formError && <p className="text-xs text-[#F97316]">{formError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Publicando...' : 'Publicar tema'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Thread List */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-[#727B8A] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar falla, guía o consola..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
            >
              <option value="Todas">Categoría</option>
              {FORUM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'popular')}
              className="px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5]"
            >
              <option value="recent">Más recientes</option>
              <option value="popular">Más consultados</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-6 pb-4 border-b border-[#262B35]">
            {['Todas', ...FORUM_TAGS].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTagFilter(t)}
                className={`px-3 py-1 text-xs font-mono rounded-md cursor-pointer ${
                  tagFilter === t
                    ? 'bg-[#39D98A] text-[#0A0B0D] font-semibold'
                    : 'bg-[#121418] border border-[#262B35] text-[#A0A8B5] hover:text-[#F1F3F5]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {filteredPosts.length === 0 ? (
            <div className="bg-[#121418] border border-[#262B35] rounded-lg p-10 text-center">
              <p className="text-sm text-[#A0A8B5]">
                No hay temas que coincidan con estos filtros.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#262B35] border-t border-b border-[#262B35]">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onNavigate('community', post.slug)}
                  className="py-6 cursor-pointer group"
                >
                  <p className="text-xs text-[#A0A8B5] mb-1.5">
                    <span
                      className={`font-mono ${
                        post.tag === 'SOLUCIONADO' ? 'text-[#39D98A]' : 'text-[#F97316]'
                      }`}
                    >
                      {post.tag}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.consoleModel}</span>
                    {post.featured && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#39D98A]">Destacado</span>
                      </>
                    )}
                  </p>
                  <h2 className="text-lg font-bold text-[#F1F3F5] group-hover:text-[#39D98A] transition-colors mb-1.5">
                    {post.title}
                  </h2>
                  <p className="text-sm text-[#A0A8B5] line-clamp-2 mb-3 leading-relaxed">
                    {post.content}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#727B8A]">
                    <span>
                      {post.authorName} · {formatDateShort(timestampToDate(post.createdAt))}
                    </span>
                    <div className="flex items-center gap-4 font-mono tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                        {post.likesCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        {post.commentsCount}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar: Manufacturer filter + Contributors Ranking */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#121418] border border-[#262B35] rounded-lg p-5">
            <h3 className="text-xs font-mono text-[#39D98A] mb-3">Filtrar por fabricante</h3>
            <div className="flex flex-wrap gap-1.5">
              {['Todos', ...MANUFACTURERS].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setManufacturer(m)}
                  className={`px-2.5 py-1 text-xs rounded cursor-pointer ${
                    manufacturer === m
                      ? 'bg-[#39D98A] text-[#0A0B0D] font-semibold'
                      : 'bg-[#181B21] text-[#A0A8B5] hover:text-[#F1F3F5]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#121418] border border-[#262B35] rounded-lg p-5">
            <h3 className="text-xs font-mono text-[#F97316] mb-3">Ranking de contribuyentes</h3>
            {topContributors.length === 0 ? (
              <p className="text-xs text-[#727B8A] leading-relaxed">
                Aún no hay actividad registrada de miembros. Publicá una consulta o respondé un tema
                para aparecer en el ranking real de reputación.
              </p>
            ) : (
              <ol className="divide-y divide-[#262B35]">
                {topContributors.map((person, i) => (
                  <li key={person.uid} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#F1F3F5] truncate">
                      <span className="font-mono text-[#727B8A] mr-2">{i + 1}.</span>
                      {person.displayName}
                    </span>
                    <span className="font-mono text-[#39D98A] tabular-nums shrink-0">
                      {person.reputation} pts
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
