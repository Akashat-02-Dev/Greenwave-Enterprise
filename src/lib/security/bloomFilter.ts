/**
 * Greenwave Enterprise - Bloom Filter Search Algorithm
 * High-performance probabilistic data structure for constant-time O(k)
 * username uniqueness checking and administrative differentiation.
 * 
 * False Negative Rate: 0.0% (Guaranteed)
 * Time Complexity: O(k) where k = 5 hash functions
 */

export interface BloomSearchResult {
  available: boolean;
  username: string;
  bloomMatch: boolean;
  method: "bloom_negative" | "exact_verified" | "bloom_false_positive_cleared";
  durationMs: number;
  message: string;
}

export interface BloomFilterTelemetry {
  bitArraySize: number;
  hashFunctionCount: number;
  itemsIndexed: number;
  activeBitsCount: number;
  fillRatioPercent: number;
  theoreticalFalsePositiveRate: number;
}

export class BloomFilter {
  private size: number; // m = total number of bits
  private hashCount: number; // k = number of hash functions
  private bitArray: Uint8Array;
  private itemCount: number = 0;

  constructor(size: number = 4096, hashCount: number = 5) {
    this.size = size;
    this.hashCount = hashCount;
    this.bitArray = new Uint8Array(Math.ceil(size / 8));
  }

  /**
   * Normalizes username for consistent hashing
   */
  public normalize(username: string): string {
    return username.trim().toLowerCase().replace(/^@/, "");
  }

  // --- HASH FUNCTION 1: FNV-1a 32-bit ---
  private fnv1a(str: string): number {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  // --- HASH FUNCTION 2: Murmur3-Inspired 32-bit Mixer ---
  private murmur3(str: string, seed: number = 0x9747b28c): number {
    let h = seed;
    for (let i = 0; i < str.length; i++) {
      let k = str.charCodeAt(i);
      k = Math.imul(k, 0xcc9e2d51);
      k = (k << 15) | (k >>> 17);
      k = Math.imul(k, 0x1b873593);
      h ^= k;
      h = (h << 13) | (h >>> 19);
      h = Math.imul(h, 5) + 0xe6546b64;
    }
    h ^= str.length;
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return h >>> 0;
  }

  // --- HASH FUNCTION 3: DJB2 Hash ---
  private djb2(str: string, seed: number = 5381): number {
    let hash = seed;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    }
    return hash >>> 0;
  }

  // --- HASH FUNCTION 4: SDBM Hash ---
  private sdbm(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + (hash << 6) + (hash << 16) - hash;
    }
    return hash >>> 0;
  }

  // --- HASH FUNCTION 5: Jenkins One-at-a-Time Hash ---
  private jenkins(str: string, seed: number = 0x5bd1e995): number {
    let hash = seed;
    for (let i = 0; i < str.length; i++) {
      hash += str.charCodeAt(i);
      hash += (hash << 10);
      hash ^= (hash >>> 6);
    }
    hash += (hash << 3);
    hash ^= (hash >>> 11);
    hash += (hash << 15);
    return hash >>> 0;
  }

  /**
   * Generates k bit positions for an element using Kirsch-Mitzenmacher optimization
   * and independent hash algorithms.
   */
  private getBitIndices(item: string): number[] {
    const indices: number[] = [];
    const h1 = this.fnv1a(item);
    const h2 = this.murmur3(item);
    const h3 = this.djb2(item);
    const h4 = this.sdbm(item);
    const h5 = this.jenkins(item);

    const baseHashes = [h1, h2, h3, h4, h5];

    for (let i = 0; i < this.hashCount; i++) {
      // Use distinct base hash or combination
      const combined = (baseHashes[i % baseHashes.length] + Math.imul(i, h2)) >>> 0;
      indices.push(combined % this.size);
    }

    return indices;
  }

  /**
   * Sets bit at specified index in the Uint8Array
   */
  private setBit(index: number): void {
    const byteIndex = Math.floor(index / 8);
    const bitIndex = index % 8;
    this.bitArray[byteIndex] |= (1 << bitIndex);
  }

  /**
   * Tests whether bit at specified index is set to 1
   */
  private testBit(index: number): boolean {
    const byteIndex = Math.floor(index / 8);
    const bitIndex = index % 8;
    return (this.bitArray[byteIndex] & (1 << bitIndex)) !== 0;
  }

  /**
   * Adds a username into the Bloom filter
   */
  public add(rawUsername: string): void {
    const item = this.normalize(rawUsername);
    if (!item) return;

    const indices = this.getBitIndices(item);
    for (const index of indices) {
      this.setBit(index);
    }
    this.itemCount++;
  }

  /**
   * Tests whether username might be present in the filter.
   * Returns false: DEFINITELY NOT taken (0% chance of false negative).
   * Returns true: MIGHT BE taken (verify against storage/DB).
   */
  public mightContain(rawUsername: string): boolean {
    const item = this.normalize(rawUsername);
    if (!item) return false;

    const indices = this.getBitIndices(item);
    for (const index of indices) {
      if (!this.testBit(index)) {
        return false; // Guaranteed not taken
      }
    }
    return true; // Probable match
  }

  /**
   * Complete 2-stage verification:
   * 1. Ultra-fast Bloom filter test.
   * 2. Secondary exact verification if Bloom filter returns true.
   */
  public checkAvailability(
    rawUsername: string,
    exactLookupFn: (cleanUser: string) => boolean
  ): BloomSearchResult {
    const start = performance.now();
    const clean = this.normalize(rawUsername);

    if (!clean) {
      return {
        available: false,
        username: clean,
        bloomMatch: false,
        method: "exact_verified",
        durationMs: 0,
        message: "Username cannot be empty.",
      };
    }

    // STAGE 1: Bloom filter fast-rejection
    const bloomPositive = this.mightContain(clean);

    if (!bloomPositive) {
      // Bloom filter guarantees item is NOT in the set!
      const durationMs = Math.round((performance.now() - start) * 100) / 100;
      return {
        available: true,
        username: clean,
        bloomMatch: false,
        method: "bloom_negative",
        durationMs,
        message: `Available! Confirmed unique via Bloom filter in ${durationMs}ms (100% certainty).`,
      };
    }

    // STAGE 2: Bloom match is positive. Resolve potential false positive via exact store lookup.
    const isActuallyTaken = exactLookupFn(clean);
    const durationMs = Math.round((performance.now() - start) * 100) / 100;

    if (isActuallyTaken) {
      return {
        available: false,
        username: clean,
        bloomMatch: true,
        method: "exact_verified",
        durationMs,
        message: `Username "@${clean}" is already reserved by another Australian B2B account.`,
      };
    } else {
      // False positive occurred in Bloom filter, but exact lookup confirms it's available!
      return {
        available: true,
        username: clean,
        bloomMatch: true,
        method: "bloom_false_positive_cleared",
        durationMs,
        message: `Available! Cleared through secondary exact verification in ${durationMs}ms.`,
      };
    }
  }

  /**
   * Seeds the Bloom filter with a list of usernames
   */
  public seed(usernames: string[]): void {
    this.reset();
    usernames.forEach((u) => this.add(u));
  }

  /**
   * Resets the bit array to all 0s
   */
  public reset(): void {
    this.bitArray.fill(0);
    this.itemCount = 0;
  }

  /**
   * Returns live diagnostic telemetry for admin dashboard
   */
  public getTelemetry(): BloomFilterTelemetry {
    let bitsSet = 0;
    for (let i = 0; i < this.bitArray.length; i++) {
      let byte = this.bitArray[i];
      while (byte > 0) {
        bitsSet += byte & 1;
        byte >>= 1;
      }
    }

    const fillRatio = (bitsSet / this.size) * 100;

    // Theoretical False Positive Probability: (1 - e^(-k*n / m))^k
    const exponent = (-this.hashCount * this.itemCount) / this.size;
    const theoreticalFPR = Math.pow(1 - Math.exp(exponent), this.hashCount);

    return {
      bitArraySize: this.size,
      hashFunctionCount: this.hashCount,
      itemsIndexed: this.itemCount,
      activeBitsCount: bitsSet,
      fillRatioPercent: Math.round(fillRatio * 100) / 100,
      theoreticalFalsePositiveRate: Math.max(0, Math.min(1, theoreticalFPR)),
    };
  }

  /**
   * Serializes bit array to Base64 string
   */
  public serialize(): string {
    if (typeof Buffer !== "undefined") {
      return Buffer.from(this.bitArray).toString("base64");
    }
    let binary = "";
    for (let i = 0; i < this.bitArray.length; i++) {
      binary += String.fromCharCode(this.bitArray[i]);
    }
    return btoa(binary);
  }

  /**
   * Deserializes from Base64 string
   */
  public deserialize(base64: string): void {
    if (typeof Buffer !== "undefined") {
      const buf = Buffer.from(base64, "base64");
      this.bitArray.set(buf);
      return;
    }
    const binary = atob(base64);
    for (let i = 0; i < binary.length; i++) {
      this.bitArray[i] = binary.charCodeAt(i);
    }
  }
}

// Global baseline usernames from default enterprise seeds
export const DEFAULT_ENTERPRISE_USERNAMES = [
  "sydney_eco",
  "melbourne_cater",
  "greenwave_admin",
  "brisbane_organics",
  "perth_packaging",
  "adelaide_sustainable",
];

// Global Bloom filter instance initialized with baseline handles
export const globalBloomFilter = new BloomFilter(4096, 5);
globalBloomFilter.seed(DEFAULT_ENTERPRISE_USERNAMES);
