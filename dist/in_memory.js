function toFloat32Array(v) {
    if (v instanceof Float32Array)
        return v;
    return new Float32Array(v);
}
function dot(a, b) {
    let s = 0;
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++)
        s += a[i] * b[i];
    return s;
}
function l2(a, b) {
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
export class InMemoryLinearIndex {
    opts;
    records = new Map();
    dims;
    constructor(opts) {
        this.opts = opts;
    }
    async upsert(record) {
        const vec = toFloat32Array(record.vector);
        this.dims ??= vec.length;
        this.records.set(record.id, { vec, rec: { ...record, createdAt: record.createdAt ?? Date.now() } });
    }
    async upsertMany(records) {
        for (const r of records)
            await this.upsert(r);
    }
    async search(query, k) {
        const q = toFloat32Array(query);
        const metric = this.opts?.metric ?? "cosine";
        const scored = [];
        for (const [id, { vec, rec }] of this.records.entries()) {
            let score;
            if (metric === "l2")
                score = -l2(q, vec); // higher is better
            else
                score = dot(q, vec); // assumes normalized vectors for cosine
            scored.push({ id, score, metadata: rec.metadata });
        }
        scored.sort((a, b) => b.score - a.score);
        return scored.slice(0, k);
    }
    async delete(id) {
        this.records.delete(id);
    }
    async save(_dir) {
        throw new Error("InMemoryLinearIndex.save not implemented (use a persistent backend for now)");
    }
    async load(_dir) {
        throw new Error("InMemoryLinearIndex.load not implemented (use a persistent backend for now)");
    }
    async stats() {
        return { count: this.records.size, dims: this.dims };
    }
}
