import { describe, expect, it } from "vitest";
import { AVLNode, AVLTree } from "./avl";

function verifyBalanced<T>(node: AVLNode<T> | null): number {
  if (node === null) {
    return 0;
  }

  const leftHeight = verifyBalanced(node.left);
  const rightHeight = verifyBalanced(node.right);
  expect(Math.abs(leftHeight - rightHeight)).toBeLessThanOrEqual(1);
  expect(node.height).toBe(1 + Math.max(leftHeight, rightHeight));
  return node.height;
}

describe("AVLTree", () => {
  it("balances a sorted insertion sequence and searches by key", () => {
    const tree = new AVLTree<{ id: string; value: number }>((entry) => entry.id);
    for (let id = 1; id <= 31; id += 1) {
      expect(tree.insert({ id: String(id).padStart(2, "0"), value: id })).toBe(true);
    }

    expect(tree.find("17")?.value).toBe(17);
    expect(tree.find("99")).toBeUndefined();
    expect(tree.size).toBe(31);
    expect(tree.height).toBeLessThanOrEqual(5);
    verifyBalanced(tree.getRoot());
  });

  it("rejects duplicate keys and rebalances after deleting nodes", () => {
    const tree = new AVLTree<{ id: string }>((entry) => entry.id);
    ["40", "20", "60", "10", "30", "50", "70", "25", "35", "45", "55"].forEach(
      (id) => tree.insert({ id }),
    );

    expect(tree.insert({ id: "30" })).toBe(false);
    expect(tree.remove("40")).toBe(true);
    expect(tree.remove("10")).toBe(true);
    expect(tree.remove("missing")).toBe(false);
    expect(tree.inOrder().map((entry) => entry.id)).toEqual([
      "20",
      "25",
      "30",
      "35",
      "45",
      "50",
      "55",
      "60",
      "70",
    ]);
    verifyBalanced(tree.getRoot());
  });
});
