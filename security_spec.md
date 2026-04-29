# Security Specification for FreelanceFlow

## Data Invariants
1. All documents must belong to a valid user.
2. Users can only read/write their own data.
3. Timestamps `createdAt` and `updatedAt` must be server-generated (`request.time`).
4. Amounts in financial records must be positive numbers.
5. Project progress must be between 0 and 100.
6. IDs must be valid strings.

## The "Dirty Dozen" Payloads (Denial Expected)
1. **Identity Spoofing**: Create a transaction with `userId` of another user.
2. **Shadow Field**: Update a project with an extra field `isAdmin: true`.
3. **Malicious ID**: Use a 2KB string as a `projectId`.
4. **Invalid Type**: Set `amount` to a string `"100"` instead of a number.
5. **Out of Bounds**: Set project progress to `150`.
6. **Future Dating**: Set `createdAt` to a year in the future.
7. **Negative Amount**: Set transaction `amount` to `-50`.
8. **Unauthorized Read**: Try to `get` a client document belonging to another user.
9. **Blanket Query**: Request all transactions without a `where` clause on `userId`.
10. **State Shortcut**: Try to update a completed project's budget (if terminal state locking is enabled).
11. **PII Leak**: Query user profiles without filters.
12. **Orphaned Write**: Create a goal with no `userId`.

## Test Runner (Mock Logic)
The `firestore.rules.test.ts` would verify these scenarios by simulating requests with `firebase-testing` library. In this environment, we'll implement the rules and then verify via code logic.
