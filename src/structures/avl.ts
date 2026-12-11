export class AVLNode<T> {
  left: AVLNode<T> | null = null;
  right: AVLNode<T> | null = null;
  height = 1;

  constructor(
    readonly key: string,
    readonly value: T,
  ) {}
}

export class AVLTree<T> {
  private root: AVLNode<T> | null = null;
  private nodeCount = 0;

  constructor(private readonly getKey: (value: T) => string) {}

  get size(): number {
    return this.nodeCount;
  }

  get height(): number {
    return this.nodeHeight(this.root);
  }

  getRoot(): AVLNode<T> | null {
    return this.root;
  }

  find(key: string): T | undefined {
    let current = this.root;

    while (current !== null) {
      if (key === current.key) {
        return current.value;
      }
      current = key < current.key ? current.left : current.right;
    }

    return undefined;
  }

  insert(value: T): boolean {
    const key = this.getKey(value);
    if (this.find(key) !== undefined) {
      return false;
    }

    this.root = this.insertNode(this.root, key, value);
    this.nodeCount += 1;
    return true;
  }

  remove(key: string): boolean {
    if (this.find(key) === undefined) {
      return false;
    }

    this.root = this.removeNode(this.root, key);
    this.nodeCount -= 1;
    return true;
  }

  inOrder(): T[] {
    const values: T[] = [];
    this.visitInOrder(this.root, values);
    return values;
  }

  private insertNode(
    node: AVLNode<T> | null,
    key: string,
    value: T,
  ): AVLNode<T> {
    if (node === null) {
      return new AVLNode(key, value);
    }

    if (key < node.key) {
      node.left = this.insertNode(node.left, key, value);
    } else {
      node.right = this.insertNode(node.right, key, value);
    }

    return this.rebalance(node);
  }

  private removeNode(node: AVLNode<T> | null, key: string): AVLNode<T> | null {
    if (node === null) {
      return null;
    }

    if (key < node.key) {
      node.left = this.removeNode(node.left, key);
    } else if (key > node.key) {
      node.right = this.removeNode(node.right, key);
    } else {
      if (node.left === null) {
        return node.right;
      }
      if (node.right === null) {
        return node.left;
      }

      const successor = this.minimum(node.right);
      const replacement = new AVLNode(successor.key, successor.value);
      replacement.left = node.left;
      replacement.right = this.removeMinimum(node.right);
      return this.rebalance(replacement);
    }

    return this.rebalance(node);
  }

  private removeMinimum(node: AVLNode<T>): AVLNode<T> | null {
    if (node.left === null) {
      return node.right;
    }

    node.left = this.removeMinimum(node.left);
    return this.rebalance(node);
  }

  private minimum(node: AVLNode<T>): AVLNode<T> {
    let current = node;
    while (current.left !== null) {
      current = current.left;
    }
    return current;
  }

  private rebalance(node: AVLNode<T>): AVLNode<T> {
    this.updateHeight(node);
    const balance = this.balanceFactor(node);

    if (balance > 1) {
      if (this.balanceFactor(node.left) < 0 && node.left !== null) {
        node.left = this.rotateLeft(node.left);
      }
      return this.rotateRight(node);
    }

    if (balance < -1) {
      if (this.balanceFactor(node.right) > 0 && node.right !== null) {
        node.right = this.rotateRight(node.right);
      }
      return this.rotateLeft(node);
    }

    return node;
  }

  private rotateRight(pivot: AVLNode<T>): AVLNode<T> {
    const newRoot = pivot.left;
    if (newRoot === null) {
      return pivot;
    }
    const transferred = newRoot.right;

    newRoot.right = pivot;
    pivot.left = transferred;
    this.updateHeight(pivot);
    this.updateHeight(newRoot);
    return newRoot;
  }

  private rotateLeft(pivot: AVLNode<T>): AVLNode<T> {
    const newRoot = pivot.right;
    if (newRoot === null) {
      return pivot;
    }
    const transferred = newRoot.left;

    newRoot.left = pivot;
    pivot.right = transferred;
    this.updateHeight(pivot);
    this.updateHeight(newRoot);
    return newRoot;
  }

  private updateHeight(node: AVLNode<T>): void {
    node.height = 1 + Math.max(this.nodeHeight(node.left), this.nodeHeight(node.right));
  }

  private balanceFactor(node: AVLNode<T> | null): number {
    return node === null ? 0 : this.nodeHeight(node.left) - this.nodeHeight(node.right);
  }

  private nodeHeight(node: AVLNode<T> | null): number {
    return node?.height ?? 0;
  }

  private visitInOrder(node: AVLNode<T> | null, values: T[]): void {
    if (node === null) {
      return;
    }

    this.visitInOrder(node.left, values);
    values.push(node.value);
    this.visitInOrder(node.right, values);
  }
}
