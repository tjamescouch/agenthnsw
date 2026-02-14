import { MemoryIndex, MemoryRecord, SearchResult, Vector } from "./types.js";

function toFloat32Array(v: Vector): Float32Array {
  if (v instanceof Float32Array) return v;
  return new Float32Array(v);
}

function dot(a: Float32Array, b: Float32Array): number {
  let s = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) s += a[i] * b[i];
  return s;
}

function l2(a: Float32Array, b: Float32Array): number {
  let s = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

/**
 * Baseline implementation for correctness tests and early integration.
 *
 * Not HNSW: linear scan with a selectable similarity.
 */
export class InMemoryLinearIndex implements MemoryIndex {
  private records = new Map<string, { vec: Float32Array; rec: MemoryRecord }>();
  private dims?: number;

  constructor(private opts?: { metric?: "cosine" | "l2" }) {}

  async upsert(record: MemoryRecord): Promise<void> {
    const vec = toFloat32Array(record.vector);
    this.dims ??= vec.length;
    this.records.set(record.id, { vec, rec: { ...record, createdAt: record.createdAt ?? Date.now() } });
  }

  async upsertMany(records: MemoryRecord[]): Promise<void> {
    for (const r of records) await this.upsert(r);
  }

  async search(query: Vector, k: number): Promise<SearchResult[]> {
    const q = toFloat32Array(query);
    const metric = this.opts?.metric ?? "cosine";

    const scored: SearchResult[] = [];
    for (const [id, { vec, rec }] of this.records.entries()) {
      let score: number;
      if (metric === "l2") score = -l2(q, vec); // higher is better
      else score = dot(q, vec); // assumes normalized vectors for cosine
      scored.push({ id, score, metadata: rec.metadata });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, k);
  }

  async delete(id: string): Promise<void> {
    this.records.delete(id);
  }

  async save(_dir: string): Promise<void> {
    throw new Error("InMemoryLinearIndex.save not implemented (use a persistent backend for now)");
  }

  async load(_dir: string): Promise<void> {
    throw new Error("InMemoryLinearIndex.load not implemented (use a persistent backend for now)");
  }

  async stats(): Promise<{ count: number; dims?: number }> {
    return { count: this.records.size, dims: this.dims };
  }
}
