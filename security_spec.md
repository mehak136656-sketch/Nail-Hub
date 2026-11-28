# Security Specification — Nail Hub by Mehak

## 1. Data Invariants
1. **Product Integrity**: Only verified admins (`mehak136656@gmail.com` or `/admins/{uid}`) may create, update, or delete `/products/{productId}`. Prices must be positive numbers, ratings in `[0, 5]`, and arrays bounded (`<= 15`).
2. **PII Isolation (Enquiries)**: Any visitor may create an enquiry in `/enquiries/{enquiryId}` with `status == 'new'`, but only admins may `get`, `list`, `update`, or `delete` enquiries.
3. **Consultation Privacy (No PII + Session Isolation)**: `/consultations/{consultationId}` stores zero PII. Public `list` is forbidden (only `isAdmin()` or owner `userId == request.auth.uid`). Anonymous sessions require `consultationId.size() >= 24` and match `sessionId == consultationId`.
4. **Review Integrity**: Reviews require a verified signed-in user (`userId == request.auth.uid`), valid existing `productId` (`exists(...)`), integer rating `1..5`, and server timestamp `request.time`.
5. **Immutable Timestamps & Identity**: `createdAt` is immutable on update and validated against `request.time` on create; `updatedAt` must equal `request.time` on create and update.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Product**: Non-admin or admin attempts to add `{"hacked": true}` to `/products/{id}`.
2. **Unverified Email Admin Spoof**: Token with `email: "mehak136656@gmail.com"` and `email_verified: false` tries to create a product.
3. **Negative Price Injection**: Admin attempts to create product with `price: -10`.
4. **Enquiry PII Scraping**: Non-admin user calls `list` or `get` on `/enquiries`.
5. **Enquiry Status Forgery**: Visitor submits enquiry with `status: "resolved"` instead of `"new"`.
6. **Consultation Scraping**: Anonymous or non-admin user calls `list` on `/consultations`.
7. **Short Consultation ID Guessing**: Anonymous user attempts to `get` or `create` `/consultations/short123` (`size() < 24`).
8. **Consultation Session Hijack**: User A attempts to update User B's consultation (`existing().userId != request.auth.uid`).
9. **Orphan Review Injection**: Signed-in user attempts to create review for non-existent `productId: "fake_id"`.
10. **Review Author Spoofing**: Signed-in user sets `userId` to another user's UID when creating a review.
11. **Timestamp Forgery**: Client sends backdated `createdAt` instead of server `request.time`.
12. **Self-Privilege Escalation**: Non-admin user attempts to write `/admins/{theirUid}`.
