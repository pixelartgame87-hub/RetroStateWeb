# RETRO STATE — Especificación de Seguridad Firestore

## 1. Invariantes de Datos

1. **Aislamiento de PII**: `email`, `whatsapp`, `savedPostIds` y `followedPostIds` residen exclusivamente en `/privateProfiles/{userId}` con lectura y escritura limitadas al propietario o administrador.
2. **Propiedad e Inmutabilidad**: `ownerId`, `sellerId`, `authorId` y `createdAt` son inmutables tras su creación y deben coincidir con `request.auth.uid` al crearse.
3. **Diferenciación Oficial vs Particular**: Solo los administradores pueden crear/modificar productos en `/storeProducts`, registros en `/repairs`, configuración en `/siteConfig`, categorías en `/categories` y marcar `isOfficial: true` o `featured: true` en `/marketplaceListings` o `/forumPosts`.
4. **Protección de Integridad Temporal**: Todo `createdAt` y `updatedAt` se valida contra `request.time` (serverTimestamp).
5. **Seguridad de Consultas**: Ninguna colección con PII o notificaciones permite `list` abierto; las reglas validan `resource.data.ownerId == request.auth.uid` o `resource.data.recipientId == request.auth.uid` o `isAdmin()`.
6. **Validación Estricta de Payloads**: Toda escritura exige `isValid[Entity](incoming())`, límites `.size()` en cada string y array, y `hasAll`/`hasOnly` en creación o `affectedKeys().hasOnly(...)` en actualización.
7. **Verificación de Email**: Las escrituras de usuarios estándar exigen `request.auth.token.email_verified == true`.
8. **Estado Terminal**: Una consulta técnica marcada como `Cerrada` no admite modificaciones salvo por un administrador.

## 2. Dirty Dozen — Payloads Maliciosos a Rechazar

1. Crear `/publicProfiles/{uid}` con `email` (campo sombra / fuga de PII).
2. Leer `/privateProfiles/{otherUid}` siendo un usuario autenticado distinto.
3. Crear `/storeProducts/fake` siendo usuario no administrador.
4. Crear `/marketplaceListings/x` con `isOfficial: true` o `featured: true` sin ser administrador.
5. Actualizar `/marketplaceListings/x` modificando `sellerId` al UID de otro usuario.
6. Crear `/forumPosts/x` con `likesCount: 99999` o `featured: true`.
7. Enviar un `title` o `content` de 100 KB en `/forumPosts/x` (resource poisoning).
8. Usar un ID de documento inválido con caracteres especiales o >128 bytes (`/forumPosts/bad$$id`).
9. Actualizar `/technicalInquiries/x` cambiando `status` a `Presupuestado` siendo cliente no admin.
10. Actualizar `/technicalInquiries/x` cuando su estado ya es `Cerrada` (terminal state bypass).
11. Falsificar acceso admin con un token cuyo email coincide pero `email_verified: false`.
12. Crear `/forumPosts/x/comments/y` apuntando a un `postId` inexistente o con `isSolution: true`.

## 3. Verificación

Todas las operaciones anteriores son denegadas por `firestore.rules` mediante la combinación de `isAdmin()`, `isVerifiedUser()`, `isValidId()`, validadores `isValid[Entity]()` y allowlists `affectedKeys().hasOnly(...)`.
