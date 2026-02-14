# agenthnsw

HNSW-backed memory index module for agent systems.

Goal: provide a small library that can store embedding vectors + metadata and perform approximate nearest-neighbor search using HNSW (Hierarchical Navigable Small World graphs). This is intended as a building block for “extended memory” / retrieval-augmented agents.

## Status

Early scaffold (API + baseline linear index). HNSW backend and persistence format are TBD.

## Design goals

- **Simple API**: `upsert`, `search`, `delete`, `save/load`.
- **Backend swap**: start with a baseline linear scan for correctness; add a real HNSW backend later.
- **Durable IDs + metadata**: retrieval returns stable IDs and metadata for rehydration.
- **Deterministic persistence**: snapshot index + metadata for restart survival.

## Non-goals (initially)

- Building embeddings (caller provides vectors)
- Complex filtering / structured queries (can be layered later)

## Proposed API

See `src/types.ts`.

```ts
import { InMemoryLinearIndex } from "agenthnsw";

const idx = new InMemoryLinearIndex({ metric: "cosine" });
await idx.upsert({ id: "m1", vector: [0.1, 0.2, 0.3], metadata: { lane: "system" } });

const hits = await idx.search([0.1, 0.2, 0.3], 5);
console.log(hits);
```

## Next steps

1. Decide runtime/impl:
   - pure TypeScript HNSW (portable, slower), or
   - native binding (e.g. `hnswlib`) for performance.
2. Define persistence format (directory layout, metadata store, snapshot cadence).
3. Add a minimal HNSW backend behind the same `MemoryIndex` interface.

## License

MIT
