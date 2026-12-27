import type { Timestamp } from 'firebase/firestore';

export type RouteKey =
  | 'home'
  | 'service'
  | 'repairs'
  | 'store'
  | 'marketplace'
  | 'community'
  | 'inquiries'
  | 'contact'
  | 'profile'
  | 'admin';

export type StoreCategory =
  | 'Consolas'
  | 'Restauradas'
  | 'Videojuegos'
  | 'Mandos'
  | 'Accesorios'
  | 'Repuestos'
  | 'Cables'
  | 'Componentes';

export type ProductCondition = 'Nuevo' | 'Restaurado' | 'Excelente' | 'Muy bueno' | 'Usado';
export type ProductAvailability = 'En stock' | 'Última unidad' | 'Bajo pedido' | 'Sin stock';

export type RepairStatus = 'En diagnóstico' | 'En reparación' | 'Completada' | 'Entregada';
export type InquiryStatus = 'Pendiente' | 'En revisión' | 'Presupuestado' | 'En taller' | 'Cerrada';

export type MarketCondition = 'Nuevo' | 'Como nuevo' | 'Muy bueno' | 'Bueno' | 'Para reparar';
export type MarketStatus = 'Disponible' | 'Reservado' | 'Vendido';

export type ForumCategory =
  | 'Consultas técnicas'
  | 'Reparaciones'
  | 'Electrónica'
  | 'Modificaciones'
  | 'Restauración'
  | 'Coleccionismo'
  | 'Tutoriales'
  | 'Compra/Venta';

export type ForumTag = 'SOLUCIONADO' | 'SIN RESOLVER' | 'TUTORIAL' | 'DISCUSIÓN' | 'GUÍA';

export type TimestampLike = Timestamp | string | Date | null;

export interface PublicProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  location?: string;
  specialty?: string;
  reputation: number;
  postsCount: number;
  solutionsCount: number;
  listingsCount: number;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface PrivateProfile {
  uid: string;
  email: string;
  whatsapp?: string;
  savedPostIds: string[];
  followedPostIds: string[];
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface StoreProduct {
  id: string;
  authorId: string;
  slug: string;
  name: string;
  description: string;
  priceArs: number;
  category: StoreCategory;
  manufacturer: string;
  condition: ProductCondition;
  availability: ProductAvailability;
  imageUrl: string;
  featured: boolean;
  isReference?: boolean;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface RepairRecord {
  id: string;
  authorId: string;
  slug: string;
  title: string;
  manufacturer: string;
  consoleModel: string;
  repairType: string;
  initialProblem: string;
  diagnosis: string;
  workPerformed: string;
  status: RepairStatus;
  beforeImageUrl: string;
  afterImageUrl: string;
  publishedDate: string;
  featured: boolean;
  isReference?: boolean;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface TechnicalInquiry {
  id: string;
  ownerId: string;
  name: string;
  contact: string;
  consoleModel: string;
  serviceType: string;
  description: string;
  photoUrls: string[];
  status: InquiryStatus;
  adminNotes: string;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface MarketplaceListing {
  id: string;
  sellerId: string;
  sellerName: string;
  isOfficial: boolean;
  slug: string;
  title: string;
  description: string;
  priceArs: number;
  manufacturer: string;
  consoleModel: string;
  generation: string;
  category: string;
  condition: MarketCondition;
  location: string;
  contactInfo: string;
  imageUrls: string[];
  status: MarketStatus;
  featured: boolean;
  isReference?: boolean;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string;
  slug: string;
  title: string;
  content: string;
  category: ForumCategory;
  manufacturer: string;
  consoleModel: string;
  tag: ForumTag;
  imageUrls: string[];
  likesCount: number;
  commentsCount: number;
  viewsCount: number;
  solvedCommentId: string;
  featured: boolean;
  isReference?: boolean;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface ForumComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string;
  body: string;
  isSolution: boolean;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  type: 'reply' | 'solution' | 'like' | 'inquiry';
  message: string;
  targetRoute: string;
  read: boolean;
  createdAt: TimestampLike;
}

export interface SiteConfig {
  whatsappNumber: string;
  contactEmail: string;
  workshopLocation: string;
  serviceHours: string;
  instagramHandle: string;
  youtubeHandle: string;
  updatedAt?: TimestampLike;
}

export interface ForumCategoryItem {
  id: string;
  name: string;
  scope: 'store' | 'forum' | 'repair';
  description: string;
  order: number;
  updatedAt?: TimestampLike;
}

export interface RouteState {
  route: RouteKey;
  slug?: string;
}

export function timestampToDate(ts: TimestampLike): Date | null {
  if (!ts) return null;
  if (ts instanceof Date) return ts;
  if (typeof ts === 'string') {
    const parsed = new Date(ts);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  if (typeof ts === 'object' && 'toDate' in ts && typeof ts.toDate === 'function') {
    return ts.toDate();
  }
  return null;
}
