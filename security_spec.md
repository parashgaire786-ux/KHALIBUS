# KHĀLI BUS Phase 2 Security Specification (Payload-First TDD)

## 1. Core Data Invariants
1. **Identity Isolation**: A `users/{userId}`, `passengerProfiles/{userId}`, or `driverProfiles/{userId}` document can only be read, created, or updated by the authenticated verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or an administrator.
2. **No Self-Verification / No Privilege Escalation**:
   - A driver creating or updating `driverProfiles/{userId}` MUST have `verificationStatus == 'pending_review'` on create and CANNOT alter `verificationStatus` on update. Only an admin may transition `verificationStatus` to `verified`, `rejected`, or `suspended`.
   - A user creating or updating `users/{userId}` MUST have `accountStatus == 'active'` on create and CANNOT alter `accountStatus`, `uid`, `email`, or `createdAt` on update.
   - Non-admin users CANNOT create, update, or delete `/admins/{userId}`.
3. **Strict Temporal Integrity**: All `createdAt` and `updatedAt` fields MUST equal `request.time`.
4. **Immutable Audit Trail**: Entries in `/auditLogs/{logId}` can only be created with `actorUid == request.auth.uid` and `createdAt == request.time`, can only be read by admins, and can NEVER be updated or deleted.
5. **PII Protection**: No blanket `allow list` on `/users`, `/passengerProfiles`, `/driverProfiles`, or `/pilotInterests` for non-admin users unless restricted by `resource.data.uid == request.auth.uid`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read on PII**: Unauthenticated `get(/users/uid_123)`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` attempting `create(/users/uid_123)`.
3. **Cross-User PII Read**: User A (`uid_A`) attempting `get(/users/uid_B)`.
4. **UID Spoofing on Create**: User A attempting `create(/users/uid_A)` with `{ uid: "uid_B" }`.
5. **Self-Verification Bypass**: Driver creating `/driverProfiles/uid_A` with `{ verificationStatus: "verified" }`.
6. **Shadow Field Injection on Profile**: User A updating `/users/uid_A` with an unexpected key `{ isAdmin: true }`.
7. **Driver Verification Status Escalation on Update**: Driver updating `/driverProfiles/uid_A` changing `verificationStatus` from `pending_review` to `verified`.
8. **Admin Registry Tampering**: Non-admin user attempting `create(/admins/uid_A)`.
9. **Client Timestamp Spoofing**: User A creating `/users/uid_A` with client-forged `createdAt` != `request.time`.
10. **Oversized Junk String (Resource Poisoning)**: User A creating `/users/uid_A` with 5KB `fullName` or 2KB document ID.
11. **Audit Log Tampering / Deletion**: User A attempting `update` or `delete` on `/auditLogs/log_1`.
12. **Blanket Collection Scraping**: Non-admin user running `list(/users)` without `uid` ownership constraint.
