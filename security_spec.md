# Security Specification — Cloud Sync Firestore Rules

## 1. Data Invariants
1. Every document lives under `/users/{userId}` and is strictly scoped to `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. Every subcollection document (`plans`, `clients`, `exercises`) requires the parent `/users/{userId}` document to exist (either already present or created atomically in the same batch via `existsAfter`).
3. Every document enforces strict `keys().hasAll(...)` and `keys().hasOnly(...)` on creation, and explicit `affectedKeys().hasOnly(...)` on update.
4. `ownerId` and `createdAt` are immutable once written; `createdAt` and `updatedAt` must equal `request.time`.
5. All IDs (`userId`, `planId`, `clientId`, `exerciseId`, `ownerId`, `id`) must be <= 128 chars matching `^[a-zA-Z0-9_\-]+$`, and all strings/lists have explicit size bounds.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write**: Any request where `request.auth == null`.
2. **Unverified email**: Authenticated user with `email_verified == false` attempting to write to `/users/{uid}/plans/{planId}`.
3. **Cross-user read (PII leak)**: User B (`uidB`) attempting `get` or `list` on `/users/{uidA}/clients`.
4. **Owner spoofing on create**: User A creating `/users/{uidA}/clients/c1` with `ownerId: "uidB"`.
5. **Shadow/Ghost field injection**: Creating a plan with an extra undeclared field `isAdmin: true` or `role: "superuser"`.
6. **Path ID poisoning**: Writing a client to `/users/{uidA}/clients/invalid$id..` or an ID > 128 chars.
7. **Orphan subcollection write**: Writing `/users/{uidA}/plans/p1` without an existing or batch-created parent `/users/{uidA}`.
8. **Timestamp forgery**: Creating or updating a plan with client-supplied `updatedAt` timestamp not equal to `request.time`.
9. **Immutable ownerId mutation**: Updating `/users/{uidA}/clients/c1` to change `ownerId` or `createdAt`.
10. **String/Resource exhaustion**: Writing a client `notes` field > 1000 chars or `name` > 140 chars.
11. **Invalid enum poisoning**: Writing a plan with `goal: "InvalidGoal"` or client `status: "Deleted"`.
12. **Unbounded array injection**: Writing a client with `evaluations` list > 30 entries or a plan with `days` > 14 entries.
