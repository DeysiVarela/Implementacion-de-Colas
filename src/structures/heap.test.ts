import { describe, expect, it } from "vitest";
import { TaskHeap } from "./heap";
import type { Task } from "./types";

function task(
  id: string,
  priority: Task["priority"],
  dueDate: string,
  sequence: number,
): Task {
  return { id, description: id, priority, dueDate, sequence };
}

describe("TaskHeap", () => {
  it("extracts highest priority first, then earliest due date", () => {
    const heap = new TaskHeap();
    heap.push(task("low", "baja", "2026-12-01", 0));
    heap.push(task("medium", "media", "2026-12-01", 1));
    heap.push(task("late", "alta", "2026-12-12", 2));
    heap.push(task("urgent", "alta", "2026-12-10", 3));

    expect([heap.pop()?.id, heap.pop()?.id, heap.pop()?.id, heap.pop()?.id]).toEqual([
      "urgent",
      "late",
      "medium",
      "low",
    ]);
    expect(heap.pop()).toBeUndefined();
  });

  it("keeps heap order and index mapping after removing an arbitrary task", () => {
    const heap = new TaskHeap();
    [
      task("a", "media", "2026-12-12", 0),
      task("b", "alta", "2026-12-14", 1),
      task("c", "baja", "2026-12-09", 2),
      task("d", "alta", "2026-12-10", 3),
      task("e", "media", "2026-12-11", 4),
    ].forEach((item) => heap.push(item));

    expect(heap.remove("b")?.id).toBe("b");
    expect(heap.remove("missing")).toBeUndefined();
    expect([heap.pop()?.id, heap.pop()?.id, heap.pop()?.id, heap.pop()?.id]).toEqual([
      "d",
      "e",
      "a",
      "c",
    ]);
  });

  it("uses insertion order to break exact ties", () => {
    const heap = new TaskHeap();
    heap.push(task("first", "alta", "2026-12-12", 0));
    heap.push(task("second", "alta", "2026-12-12", 1));

    expect(heap.pop()?.id).toBe("first");
  });
});
