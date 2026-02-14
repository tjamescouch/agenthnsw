export type Vector = Float32Array | number[];
export interface MemoryRecord {
    /** Unique ID chosen by caller (stable across saves/loads). */
    id: string;
    /** Embedding vector for retrieval. */
    vector: Vector;
    /** Arbitrary JSON-serializable metadata. */
    metadata?: unknown;
    /** Optional free-text for debugging/audit; not used by the index. */
    text?: string;
    /** Milliseconds since epoch. */
    createdAt?: number;
}
export interface SearchResult {
    id: string;
    score: number;
    metadata?: unknown;
}
export interface MemoryIndex {
    /** Insert or update a record by id. */
    upsert(record: MemoryRecord): Promise<void>;
    /** Insert/update many records. */
    upsertMany(records: MemoryRecord[]): Promise<void>;
    /** Query for nearest neighbors to the given vector. */
    search(query: Vector, k: number): Promise<SearchResult[]>;
    /** Remove by id (best-effort if index backend doesn't support delete). */
    delete(id: string): Promise<void>;
    /** Persist index + metadata to disk. */
    save(dir: string): Promise<void>;
    /** Load index + metadata from disk (replaces current contents). */
    load(dir: string): Promise<void>;
    /** Stats for observability/testing. */
    stats(): Promise<{
        count: number;
        dims?: number;
    }>;
}
