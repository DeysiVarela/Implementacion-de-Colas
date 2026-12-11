import { describe, expect, it } from "vitest";
import { TaskManager } from "./taskManager";

describe("TaskManager", () => {
  it("keeps the heap and AVL index synchronized on add, search, and completion", () => {
    const manager = new TaskManager();
    manager.add({
      id: "101",
      description: "Estudiar",
      priority: "alta",
      dueDate: "2026-12-12",
    });
    manager.add({
      id: "102",
      description: "Comprar útiles",
      priority: "media",
      dueDate: "2026-12-13",
    });

    expect(manager.search("102")?.description).toBe("Comprar útiles");
    expect(manager.nextTask()?.id).toBe("101");
    expect(manager.complete("102")?.id).toBe("102");
    expect(manager.search("102")).toBeUndefined();
    expect(manager.allTasks().map((task) => task.id)).toEqual(["101"]);
    expect(manager.size).toBe(1);
  });

  it("removes the extracted task from the AVL index as well", () => {
    const manager = new TaskManager();
    manager.add({
      id: "urgent",
      description: "Urgente",
      priority: "alta",
      dueDate: "2026-12-12",
    });

    expect(manager.takeNext()?.id).toBe("urgent");
    expect(manager.search("urgent")).toBeUndefined();
    expect(manager.takeNext()).toBeUndefined();
  });

  it("rejects duplicate task identifiers", () => {
    const manager = new TaskManager();
    const task = {
      id: "101",
      description: "Tarea",
      priority: "baja" as const,
      dueDate: "2026-12-12",
    };
    manager.add(task);

    expect(() => manager.add(task)).toThrow("Ya existe una tarea con el ID 101.");
    expect(manager.size).toBe(1);
  });
});
