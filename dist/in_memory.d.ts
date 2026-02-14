import { MemoryIndex, MemoryRecord, SearchResult, Vector } from "./types.js";
/**
 * Baseline implementation for correctness tests and early integration.
 *
 * Not HNSW: linear scan with a selectable similarity.
 */
export declare class InMemoryLinearIndex implements MemoryIndex {
    private opts?;
    private records;
    private dims?;
    constructor(opts?: {
        metric?: "cosine" | "l2";
    } | undefined);
    upsert(record: MemoryRecord): Promise<void>;
    upsertMany(records: MemoryRecord[]): Promise<void>;
    search(query: Vector, k: number): Promise<SearchResult[]>;
    delete(id: string): Promise<void>;
    save(_dir: string): Promise<void>;
    load(_dir: string): Promise<void>;
    stats(): Promise<{
        count: number;
        dims?: number;
    }>;
}
