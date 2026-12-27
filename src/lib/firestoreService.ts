import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_EMAIL, DEFAULT_SITE_CONFIG, toSlug } from '../config/site';
import {
  REFERENCE_FORUM_POSTS,
  REFERENCE_MARKETPLACE,
  REFERENCE_REPAIRS,
  REFERENCE_STORE_PRODUCTS,
} from '../data/referenceCatalog';
import type {
  AppNotification,
  ForumCategory,
  ForumCategoryItem,
  ForumComment,
  ForumPost,
  ForumTag,
  InquiryStatus,
  MarketCondition,
  MarketplaceListing,
  MarketStatus,
  PrivateProfile,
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
import { db, handleFirestoreError, OperationType } from './firebase';

export async function ensureUserProfiles(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}): Promise<{ publicProfile: PublicProfile | null; privateProfile: PrivateProfile | null }> {
  const pubRef = doc(db, 'publicProfiles', user.uid);
  const privRef = doc(db, 'privateProfiles', user.uid);
  const safeName = (user.displayName || user.email?.split('@')[0] || 'Usuario Retro').slice(0, 60);
  const safePhoto = user.photoURL && user.photoURL.startsWith('http') ? user.photoURL.slice(0, 500) : '';

  try {
    const [pubSnap, privSnap] = await Promise.all([getDoc(pubRef), getDoc(privRef)]);
    let publicProfile: PublicProfile | null = pubSnap.exists()
      ? (pubSnap.data() as PublicProfile)
      : null;
    let privateProfile: PrivateProfile | null = privSnap.exists()
      ? (privSnap.data() as PrivateProfile)
      : null;

    if (user.emailVerified) {
      if (!publicProfile) {
        const newPub = {
          uid: user.uid,
          displayName: safeName.length >= 2 ? safeName : 'Usuario Retro',
          photoURL: safePhoto,
          bio: '',
          location: '',
          specialty: '',
          reputation: 0,
          postsCount: 0,
          solutionsCount: 0,
          listingsCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(pubRef, newPub);
        const created = await getDoc(pubRef);
        publicProfile = created.data() as PublicProfile;
      }

      if (!privateProfile) {
        const newPriv = {
          uid: user.uid,
          email: (user.email || '').slice(0, 160),
          whatsapp: '',
          savedPostIds: [],
          followedPostIds: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(privRef, newPriv);
        const created = await getDoc(privRef);
        privateProfile = created.data() as PrivateProfile;
      }
    }

    return { publicProfile, privateProfile };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `publicProfiles/${user.uid}`);
  }
}

export async function updateUserProfiles(
  uid: string,
  pubUpdates: {
    displayName: string;
    bio: string;
    location: string;
    specialty: string;
    photoURL?: string;
  },
  whatsapp?: string
): Promise<void> {
  try {
    const pubRef = doc(db, 'publicProfiles', uid);
    await updateDoc(pubRef, {
      displayName: pubUpdates.displayName.trim().slice(0, 60),
      bio: pubUpdates.bio.trim().slice(0, 320),
      location: pubUpdates.location.trim().slice(0, 80),
      specialty: pubUpdates.specialty.trim().slice(0, 80),
      ...(pubUpdates.photoURL !== undefined ? { photoURL: pubUpdates.photoURL.trim().slice(0, 500) } : {}),
      updatedAt: serverTimestamp(),
    });
    if (whatsapp !== undefined) {
      const privRef = doc(db, 'privateProfiles', uid);
      await updateDoc(privRef, {
        whatsapp: whatsapp.trim().slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${uid}`);
  }
}

export async function toggleSavedOrFollowedPost(
  uid: string,
  field: 'savedPostIds' | 'followedPostIds',
  postId: string,
  currentList: string[]
): Promise<string[]> {
  const exists = currentList.includes(postId);
  const next = exists
    ? currentList.filter((id) => id !== postId)
    : [...currentList, postId].slice(-50);
  try {
    await updateDoc(doc(db, 'privateProfiles', uid), {
      [field]: next,
      updatedAt: serverTimestamp(),
    });
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `privateProfiles/${uid}`);
  }
}

export async function fetchSiteConfig(): Promise<SiteConfig> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'general'));
    if (snap.exists()) {
      return snap.data() as SiteConfig;
    }
    return DEFAULT_SITE_CONFIG;
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  try {
    await setDoc(doc(db, 'siteConfig', 'general'), {
      whatsappNumber: config.whatsappNumber.trim().slice(0, 24),
      contactEmail: config.contactEmail.trim().slice(0, 120),
      workshopLocation: config.workshopLocation.trim().slice(0, 120),
      serviceHours: config.serviceHours.trim().slice(0, 120),
      instagramHandle: config.instagramHandle.trim().slice(0, 60),
      youtubeHandle: config.youtubeHandle.trim().slice(0, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/general');
  }
}

// --- Public Profiles / Contributors ---
export async function fetchPublicProfiles(): Promise<PublicProfile[]> {
  try {
    const q = query(collection(db, 'publicProfiles'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PublicProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'publicProfiles');
  }
}

// --- Store Products ---
export async function fetchStoreProducts(): Promise<StoreProduct[]> {
  try {
    const q = query(
      collection(db, 'storeProducts'),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StoreProduct, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'storeProducts');
  }
}

export async function createStoreProduct(
  authorId: string,
  input: {
    name: string;
    description: string;
    priceArs: number;
    category: StoreCategory;
    manufacturer: string;
    condition: ProductCondition;
    availability: ProductAvailability;
    imageUrl: string;
    featured: boolean;
  }
): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'storeProducts'), {
      authorId,
      slug: toSlug(input.name),
      name: input.name.trim().slice(0, 120),
      description: input.description.trim().slice(0, 1500),
      priceArs: Math.max(0, Number(input.priceArs) || 0),
      category: input.category,
      manufacturer: input.manufacturer.trim().slice(0, 60),
      condition: input.condition,
      availability: input.availability,
      imageUrl: input.imageUrl.trim().slice(0, 500),
      featured: Boolean(input.featured),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'storeProducts');
  }
}

export async function updateStoreProduct(
  id: string,
  input: Partial<{
    name: string;
    description: string;
    priceArs: number;
    category: StoreCategory;
    manufacturer: string;
    condition: ProductCondition;
    availability: ProductAvailability;
    imageUrl: string;
    featured: boolean;
  }>
): Promise<void> {
  try {
    const patch: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (input.name !== undefined) {
      patch.name = input.name.trim().slice(0, 120);
      patch.slug = toSlug(input.name);
    }
    if (input.description !== undefined) patch.description = input.description.trim().slice(0, 1500);
    if (input.priceArs !== undefined) patch.priceArs = Math.max(0, Number(input.priceArs) || 0);
    if (input.category !== undefined) patch.category = input.category;
    if (input.manufacturer !== undefined) patch.manufacturer = input.manufacturer.trim().slice(0, 60);
    if (input.condition !== undefined) patch.condition = input.condition;
    if (input.availability !== undefined) patch.availability = input.availability;
    if (input.imageUrl !== undefined) patch.imageUrl = input.imageUrl.trim().slice(0, 500);
    if (input.featured !== undefined) patch.featured = Boolean(input.featured);
    await updateDoc(doc(db, 'storeProducts', id), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `storeProducts/${id}`);
  }
}

export async function deleteStoreProduct(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'storeProducts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `storeProducts/${id}`);
  }
}

// --- Repairs Gallery ---
export async function fetchRepairs(): Promise<RepairRecord[]> {
  try {
    const q = query(collection(db, 'repairs'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RepairRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'repairs');
  }
}

export async function createRepair(
  authorId: string,
  input: {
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
  }
): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'repairs'), {
      authorId,
      slug: toSlug(input.title),
      title: input.title.trim().slice(0, 120),
      manufacturer: input.manufacturer.trim().slice(0, 60),
      consoleModel: input.consoleModel.trim().slice(0, 80),
      repairType: input.repairType.trim().slice(0, 80),
      initialProblem: input.initialProblem.trim().slice(0, 600),
      diagnosis: input.diagnosis.trim().slice(0, 600),
      workPerformed: input.workPerformed.trim().slice(0, 1200),
      status: input.status,
      beforeImageUrl: input.beforeImageUrl.trim().slice(0, 500),
      afterImageUrl: input.afterImageUrl.trim().slice(0, 500),
      publishedDate: input.publishedDate.trim().slice(0, 20),
      featured: Boolean(input.featured),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'repairs');
  }
}

export async function deleteRepair(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'repairs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `repairs/${id}`);
  }
}

// --- Technical Inquiries ---
export async function fetchMyInquiries(uid: string): Promise<TechnicalInquiry[]> {
  try {
    const q = query(
      collection(db, 'technicalInquiries'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TechnicalInquiry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'technicalInquiries');
  }
}

export async function fetchAllInquiries(): Promise<TechnicalInquiry[]> {
  try {
    const q = query(collection(db, 'technicalInquiries'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TechnicalInquiry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'technicalInquiries');
  }
}

export async function createTechnicalInquiry(
  ownerId: string,
  input: {
    name: string;
    contact: string;
    consoleModel: string;
    serviceType: string;
    description: string;
    photoUrls: string[];
  }
): Promise<string> {
  try {
    const cleanPhotos = input.photoUrls
      .map((u) => u.trim())
      .filter((u) => u.startsWith('http') || u.startsWith('/src/assets/'))
      .slice(0, 4);
    const ref = await addDoc(collection(db, 'technicalInquiries'), {
      ownerId,
      name: input.name.trim().slice(0, 80),
      contact: input.contact.trim().slice(0, 120),
      consoleModel: input.consoleModel.trim().slice(0, 100),
      serviceType: input.serviceType.trim().slice(0, 80),
      description: input.description.trim().slice(0, 2000),
      photoUrls: cleanPhotos,
      status: 'Pendiente',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'technicalInquiries');
  }
}

export async function updateInquiryAdmin(
  id: string,
  status: InquiryStatus,
  adminNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'technicalInquiries', id), {
      status,
      adminNotes: adminNotes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `technicalInquiries/${id}`);
  }
}

// --- Mercado Retro ---
export async function fetchMarketplaceListings(): Promise<MarketplaceListing[]> {
  try {
    const q = query(
      collection(db, 'marketplaceListings'),
      orderBy('createdAt', 'desc'),
      limit(80)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MarketplaceListing, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'marketplaceListings');
  }
}

export async function createMarketplaceListing(
  sellerId: string,
  sellerName: string,
  isOfficial: boolean,
  input: {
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
  }
): Promise<string> {
  try {
    const cleanImages = input.imageUrls
      .map((u) => u.trim())
      .filter((u) => u.startsWith('http') || u.startsWith('/src/assets/'))
      .slice(0, 5);

    const ref = await addDoc(collection(db, 'marketplaceListings'), {
      sellerId,
      sellerName: sellerName.trim().slice(0, 60),
      isOfficial: Boolean(isOfficial),
      slug: toSlug(input.title),
      title: input.title.trim().slice(0, 120),
      description: input.description.trim().slice(0, 2000),
      priceArs: Math.max(0, Number(input.priceArs) || 0),
      manufacturer: input.manufacturer.trim().slice(0, 60),
      consoleModel: input.consoleModel.trim().slice(0, 80),
      generation: input.generation.trim().slice(0, 40),
      category: input.category.trim().slice(0, 40),
      condition: input.condition,
      location: input.location.trim().slice(0, 80),
      contactInfo: input.contactInfo.trim().slice(0, 120),
      imageUrls: cleanImages,
      status: 'Disponible',
      featured: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'publicProfiles', sellerId), {
      listingsCount: increment(1),
      updatedAt: serverTimestamp(),
    }).catch(() => {});

    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'marketplaceListings');
  }
}

export async function updateMarketplaceListing(
  id: string,
  input: Partial<{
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
    isOfficial: boolean;
  }>
): Promise<void> {
  try {
    const patch: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (input.title !== undefined) {
      patch.title = input.title.trim().slice(0, 120);
      patch.slug = toSlug(input.title);
    }
    if (input.description !== undefined) patch.description = input.description.trim().slice(0, 2000);
    if (input.priceArs !== undefined) patch.priceArs = Math.max(0, Number(input.priceArs) || 0);
    if (input.manufacturer !== undefined) patch.manufacturer = input.manufacturer.trim().slice(0, 60);
    if (input.consoleModel !== undefined) patch.consoleModel = input.consoleModel.trim().slice(0, 80);
    if (input.generation !== undefined) patch.generation = input.generation.trim().slice(0, 40);
    if (input.category !== undefined) patch.category = input.category.trim().slice(0, 40);
    if (input.condition !== undefined) patch.condition = input.condition;
    if (input.location !== undefined) patch.location = input.location.trim().slice(0, 80);
    if (input.contactInfo !== undefined) patch.contactInfo = input.contactInfo.trim().slice(0, 120);
    if (input.imageUrls !== undefined) {
      patch.imageUrls = input.imageUrls
        .map((u) => u.trim())
        .filter((u) => u.startsWith('http') || u.startsWith('/src/assets/'))
        .slice(0, 5);
    }
    if (input.status !== undefined) patch.status = input.status;
    if (input.featured !== undefined) patch.featured = Boolean(input.featured);
    if (input.isOfficial !== undefined) patch.isOfficial = Boolean(input.isOfficial);
    await updateDoc(doc(db, 'marketplaceListings', id), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `marketplaceListings/${id}`);
  }
}

export async function deleteMarketplaceListing(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'marketplaceListings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `marketplaceListings/${id}`);
  }
}

// --- Forum Posts, Comments, Likes ---
export async function fetchForumPosts(): Promise<ForumPost[]> {
  try {
    const q = query(collection(db, 'forumPosts'), orderBy('createdAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ForumPost, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'forumPosts');
  }
}

export async function createForumPost(
  author: { uid: string; displayName: string; photoURL?: string },
  input: {
    title: string;
    content: string;
    category: ForumCategory;
    manufacturer: string;
    consoleModel: string;
    tag: ForumTag;
    imageUrls: string[];
  }
): Promise<string> {
  try {
    const cleanImages = input.imageUrls
      .map((u) => u.trim())
      .filter((u) => u.startsWith('http') || u.startsWith('/src/assets/'))
      .slice(0, 4);

    const ref = await addDoc(collection(db, 'forumPosts'), {
      authorId: author.uid,
      authorName: author.displayName.trim().slice(0, 60),
      authorPhotoURL: (author.photoURL || '').slice(0, 500),
      slug: toSlug(input.title),
      title: input.title.trim().slice(0, 140),
      content: input.content.trim().slice(0, 5000),
      category: input.category,
      manufacturer: input.manufacturer.trim().slice(0, 60),
      consoleModel: input.consoleModel.trim().slice(0, 80),
      tag: input.tag,
      imageUrls: cleanImages,
      likesCount: 0,
      commentsCount: 0,
      viewsCount: 0,
      solvedCommentId: '',
      featured: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'publicProfiles', author.uid), {
      postsCount: increment(1),
      updatedAt: serverTimestamp(),
    }).catch(() => {});

    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'forumPosts');
  }
}

export async function updateForumPostAdmin(
  id: string,
  patch: Partial<{ featured: boolean; tag: ForumTag }>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'forumPosts', id), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `forumPosts/${id}`);
  }
}

export async function deleteForumPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'forumPosts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `forumPosts/${id}`);
  }
}

export async function fetchForumComments(postId: string): Promise<ForumComment[]> {
  try {
    const q = query(
      collection(db, 'forumPosts', postId, 'comments'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ForumComment, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `forumPosts/${postId}/comments`);
  }
}

export async function addForumComment(
  postId: string,
  postAuthorId: string,
  postSlug: string,
  author: { uid: string; displayName: string; photoURL?: string },
  body: string
): Promise<string> {
  try {
    const commentRef = doc(collection(db, 'forumPosts', postId, 'comments'));
    const postRef = doc(db, 'forumPosts', postId);
    const batch = writeBatch(db);
    batch.set(commentRef, {
      postId,
      authorId: author.uid,
      authorName: author.displayName.trim().slice(0, 60),
      authorPhotoURL: (author.photoURL || '').slice(0, 500),
      body: body.trim().slice(0, 3000),
      isSolution: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(postRef, {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    if (postAuthorId && postAuthorId !== author.uid) {
      await addDoc(collection(db, 'notifications'), {
        recipientId: postAuthorId,
        actorId: author.uid,
        actorName: author.displayName.slice(0, 60),
        type: 'reply',
        message: `${author.displayName} respondió en tu publicación.`,
        targetRoute: `comunidad/${postSlug}`,
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});
    }

    return commentRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `forumPosts/${postId}/comments`);
  }
}

export async function markCommentAsSolution(
  postId: string,
  commentId: string,
  commentAuthorId: string,
  postSlug: string,
  actor: { uid: string; displayName: string }
): Promise<void> {
  try {
    const postRef = doc(db, 'forumPosts', postId);
    const commentRef = doc(db, 'forumPosts', postId, 'comments', commentId);
    const batch = writeBatch(db);
    batch.update(commentRef, { isSolution: true, updatedAt: serverTimestamp() });
    batch.update(postRef, {
      solvedCommentId: commentId,
      tag: 'SOLUCIONADO',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    await updateDoc(doc(db, 'publicProfiles', commentAuthorId), {
      reputation: increment(15),
      solutionsCount: increment(1),
      updatedAt: serverTimestamp(),
    }).catch(() => {});

    if (commentAuthorId !== actor.uid) {
      await addDoc(collection(db, 'notifications'), {
        recipientId: commentAuthorId,
        actorId: actor.uid,
        actorName: actor.displayName.slice(0, 60),
        type: 'solution',
        message: `Tu respuesta fue marcada como solución (+15 pts).`,
        targetRoute: `comunidad/${postSlug}`,
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `forumPosts/${postId}/comments/${commentId}`);
  }
}

export async function hasUserLikedPost(postId: string, uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'forumPosts', postId, 'likes', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function toggleForumLike(
  postId: string,
  postAuthorId: string,
  postSlug: string,
  actor: { uid: string; displayName: string }
): Promise<boolean> {
  const likeRef = doc(db, 'forumPosts', postId, 'likes', actor.uid);
  const postRef = doc(db, 'forumPosts', postId);
  try {
    const existingSnap = await getDoc(likeRef);
    const batch = writeBatch(db);
    if (existingSnap.exists()) {
      batch.delete(likeRef);
      batch.update(postRef, { likesCount: increment(-1), updatedAt: serverTimestamp() });
      await batch.commit();
      return false;
    } else {
      batch.set(likeRef, { userId: actor.uid, postId, createdAt: serverTimestamp() });
      batch.update(postRef, { likesCount: increment(1), updatedAt: serverTimestamp() });
      await batch.commit();

      if (postAuthorId && postAuthorId !== actor.uid) {
        await addDoc(collection(db, 'notifications'), {
          recipientId: postAuthorId,
          actorId: actor.uid,
          actorName: actor.displayName.slice(0, 60),
          type: 'like',
          message: `A ${actor.displayName} le resultó útil tu publicación.`,
          targetRoute: `comunidad/${postSlug}`,
          read: false,
          createdAt: serverTimestamp(),
        }).catch(() => {});
      }
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `forumPosts/${postId}/likes/${actor.uid}`);
  }
}

// --- Notifications ---
export async function fetchMyNotifications(uid: string): Promise<AppNotification[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AppNotification, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
  }
}

// --- Categories ---
export async function fetchCategories(): Promise<ForumCategoryItem[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ForumCategoryItem, 'id'>) }));
  } catch {
    return [];
  }
}

export async function createCategory(input: {
  name: string;
  scope: 'store' | 'forum' | 'repair';
  description: string;
  order: number;
}): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'categories'), {
      name: input.name.trim().slice(0, 60),
      scope: input.scope,
      description: input.description.trim().slice(0, 200),
      order: Math.max(0, Math.min(1000, Number(input.order) || 0)),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'categories');
  }
}

export async function deleteCategory(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
  }
}

// --- Explicit Admin One-Click Starter Seed (<= 10 docs) ---
export async function seedStarterCatalog(adminUid: string): Promise<{ added: number }> {
  let added = 0;
  try {
    const [existingProducts, existingRepairs, existingMarket, existingPosts] = await Promise.all([
      getDocs(query(collection(db, 'storeProducts'), limit(1))),
      getDocs(query(collection(db, 'repairs'), limit(1))),
      getDocs(query(collection(db, 'marketplaceListings'), limit(1))),
      getDocs(query(collection(db, 'forumPosts'), limit(1))),
    ]);

    if (existingProducts.empty) {
      for (const p of REFERENCE_STORE_PRODUCTS.slice(0, 3)) {
        await addDoc(collection(db, 'storeProducts'), {
          authorId: adminUid,
          slug: p.slug,
          name: p.name,
          description: p.description,
          priceArs: p.priceArs,
          category: p.category,
          manufacturer: p.manufacturer,
          condition: p.condition,
          availability: p.availability,
          imageUrl: p.imageUrl,
          featured: p.featured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        added++;
      }
    }

    if (existingRepairs.empty) {
      for (const r of REFERENCE_REPAIRS.slice(0, 2)) {
        await addDoc(collection(db, 'repairs'), {
          authorId: adminUid,
          slug: r.slug,
          title: r.title,
          manufacturer: r.manufacturer,
          consoleModel: r.consoleModel,
          repairType: r.repairType,
          initialProblem: r.initialProblem,
          diagnosis: r.diagnosis,
          workPerformed: r.workPerformed,
          status: r.status,
          beforeImageUrl: r.beforeImageUrl,
          afterImageUrl: r.afterImageUrl,
          publishedDate: r.publishedDate,
          featured: r.featured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        added++;
      }
    }

    if (existingMarket.empty) {
      const m = REFERENCE_MARKETPLACE[0];
      await addDoc(collection(db, 'marketplaceListings'), {
        sellerId: adminUid,
        sellerName: 'RETRO STATE Oficial',
        isOfficial: true,
        slug: m.slug,
        title: m.title,
        description: m.description,
        priceArs: m.priceArs,
        manufacturer: m.manufacturer,
        consoleModel: m.consoleModel,
        generation: m.generation,
        category: m.category,
        condition: m.condition,
        location: m.location,
        contactInfo: m.contactInfo,
        imageUrls: m.imageUrls,
        status: m.status,
        featured: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      added++;
    }

    if (existingPosts.empty) {
      for (const post of REFERENCE_FORUM_POSTS.slice(0, 2)) {
        await addDoc(collection(db, 'forumPosts'), {
          authorId: adminUid,
          authorName: 'Equipo Técnico RETRO STATE',
          authorPhotoURL: '',
          slug: post.slug,
          title: post.title,
          content: post.content,
          category: post.category,
          manufacturer: post.manufacturer,
          consoleModel: post.consoleModel,
          tag: post.tag,
          imageUrls: post.imageUrls,
          likesCount: 0,
          commentsCount: 0,
          viewsCount: 0,
          solvedCommentId: '',
          featured: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        added++;
      }
    }

    return { added };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedStarterCatalog');
  }
}

export function isAdminEmail(email: string | null | undefined, emailVerified: boolean): boolean {
  return Boolean(emailVerified && email === ADMIN_EMAIL);
}
