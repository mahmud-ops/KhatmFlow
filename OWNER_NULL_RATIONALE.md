# Why `owner: null` instead of empty values?

When releasing a para from an occupied state, we set `owner: null` rather than using an empty object like `{ uid: "", name: "" }` or a sentinel value for these reasons:

1. **Semantic correctness**: `null` explicitly means "no owner" – it's the canonical absence of a value. An empty string still implies a value exists.

2. **Query simplicity**: With `owner: null`, queries are straightforward:
   - `where("owner", "==", null)` finds all free paras
   - `where("owner.uid", "==", someUid)` finds only actually owned paras
   Empty objects/strings would create edge cases and require extra filtering logic.

3. **Type safety**: If `owner` is typed as `null | { uid: string; name: string }`, storing `null` respects the type contract. Storing `{}` or `{ uid: "" }` would be type-incorrect and could break TypeScript compile-time checks.

4. **Firestore indexing**: Null values are indexed and queryable. Firestore treats `null` as a distinct value, making queries predictable. Empty objects or strings may not behave as expected in composite indexes.

5. **Data integrity**: A para with `owner: null` can ONLY mean "not owned". There's no ambiguity about whether `uid: ""` is a real user or an uninitialized field. This prevents bugs where a para appears "occupied" by an empty-name user.

6. **UI simplification**: The existing code already checks `p.owner?.uid === user.uid`. When `owner` is null, optional chaining returns `undefined` → comparison fails correctly, showing "Free" or "Occupied by..." appropriately.

**Anti-pattern to avoid**: Never store `owner: { uid: "", name: "" }` or `owner: {}`. These create phantom owners, require defensive checks (`if (owner.uid)`), and risk displaying garbage UI state. Use `null` as the single source of truth for "unowned".
