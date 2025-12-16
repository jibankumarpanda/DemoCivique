class SimpleCache {
  private cache: Map<string, { value: unknown; expiry: number }>;
  private ttl: number;
  public hits: number;
  public misses: number;

  constructor(ttl = 10000) {
    this.cache = new Map();
    this.ttl = ttl;
    this.hits = 0;
    this.misses = 0;
  }

  set(key: string, value: unknown): void {
    this.cache.set(key, {
      value,
      expiry: Date.now() + this.ttl,
    });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);

    if (!item) {
      this.misses++;
      return null;
    }

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      this.misses++;
      return null;
    }

    this.hits++;
    return item.value as T;
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  getHitRate(): string {
    const total = this.hits + this.misses;
    if (total === 0) return "0%";
    return `${Math.round((this.hits / total) * 100)}%`;
  }

  size(): number {
    return this.cache.size;
  }
}

export const resultsCache = new SimpleCache(10000);
