/**
 * Canonical union-find over string keys (Wave W8-C). Used by both simulator
 * domains to merge wired terminals into electrical/hydraulic nodes.
 */
export class DisjointSet {
  private readonly parent = new Map<string, string>();

  /** Registers a key (idempotent) and returns its current representative. */
  find(key: string): string {
    let current = key;
    const path: string[] = [];
    for (;;) {
      const parent = this.parent.get(current);
      if (parent === undefined) {
        this.parent.set(current, current);
        break;
      }
      path.push(current);
      if (parent === current) break;
      current = parent;
    }
    const root = this.parent.get(current) ?? current;
    for (const node of path) this.parent.set(node, root);
    return root;
  }

  union(a: string, b: string): void {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return;
    // Deterministic merge: the lexicographically larger root joins the smaller.
    const [smaller, larger] = rootA < rootB ? [rootA, rootB] : [rootB, rootA];
    this.parent.set(larger, smaller);
  }

  /** Representative → member keys (stable, sorted members). */
  groups(): Map<string, string[]> {
    const buckets = new Map<string, string[]>();
    for (const key of [...this.parent.keys()].sort()) {
      const root = this.find(key);
      const bucket = buckets.get(root);
      if (bucket) bucket.push(key);
      else buckets.set(root, [key]);
    }
    return buckets;
  }
}
