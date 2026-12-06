---
name: anti-slop-comments
description: Write code comments and docstrings that carry real information, and remove the filler that AI-generated code usually has. Use whenever writing or editing code, adding JSDoc or docstrings, reviewing or cleaning comments, or when the user mentions komentar, comment, dokumentasi kode, hapus komentar, or "komentar kayak AI". Comments explain why, never restate what the code already says.
---

# Anti-Slop Comments

## The test

A comment earns its place only if deleting it would make a competent reader lose information the code cannot express. If nothing is lost, do not write it, and delete it if it exists in code you are changing.

Comments explain **why** (reason, constraint, trade-off, gotcha), not **what**.

## Never write these

- **Restating the code**: `// increment counter`, `// loop through users`, `// return the result`
- **Narrating steps**: `// Step 1: ...`, `// First, we ...`, `// Now we ...`
- **Changelog or authorship**: `// added`, `// fixed bug`, `// updated`, `// refactored`, `// new`, `// written by AI`
- **Section banners and dividers**: `// ===== HELPERS =====`, `// --- end ---`
- **Closing markers**: `// end if`, `// end of function`
- **Docstrings that repeat the signature**: `/** Gets the user. @param id the id @returns the user */`
- **Chatty or hedging tone**: `// This should work`, `// Note that...`, `// Let's...`, `// Here we...`
- **Emoji and exclamation marks**
- **Commented-out code**
- **Context-free TODOs**: `// TODO: improve`, `// TODO: fix later`
- **Explaining the language or a well-known library**
- **Per-line or per-assertion comments in tests**. Put the meaning in the test name.

## Write these

- **Why a non-obvious choice was made**
  `// Retry once: the provider returns 502 on cold start.`
- **Constraints, invariants, units, ordering, side effects**
  `// Must run before migrate(); migrate() reads the lock file.`
- **Workarounds, with a link and a removal condition**
  `// Workaround for lib#123. Remove after upgrading past 4.2.`
- **Intent of dense logic**: regex, bit math, non-trivial algorithms, one line on what it matches or computes.
- **Public API contracts** on exported or public surfaces whose behavior is not obvious from name and types: what it guarantees, errors it throws, an example if it helps. Describe the contract, not the implementation.
- **TODOs with context**: `// TODO(auth): rate limit this once Redis is available.`

## Process

1. Write the code. Make it self-explanatory first: rename, extract a well-named function, name a constant.
2. Add a comment only for what is still unexplained.
3. Final pass: apply the test to every comment you wrote. Delete the ones that fail.

## Existing comments

- Do not rewrite or delete comments in code you are not changing.
- When you change code, update or remove any comment your change made wrong. A stale comment is worse than none.

## Style

- Follow the repo's existing comment language (Indonesian or English). Do not mix languages within one file.
- Plain and short. One line when possible. No essays, no marketing tone.
- Docstring format follows the repo (JSDoc, TSDoc, Python docstrings). Do not repeat types the signature already states.

## Before and after

Before:
```ts
// Get the user from the database
async function getUser(id: string) {
  // Query the database
  const user = await db.user.findUnique({ where: { id } });
  // If user is not found, throw an error
  if (!user) throw new NotFoundError("User not found");
  // Return the user
  return user;
}
```

After:
```ts
async function getUser(id: string) {
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new NotFoundError(`User ${id} not found`);
  return user;
}
```

A comment that stays:
```ts
// Cache is keyed by tenant: two tenants can share the same slug.
const cacheKey = `${tenantId}:${slug}`;
```
