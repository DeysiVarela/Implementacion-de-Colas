import { AVLTree } from "./avl";
import { TaskHeap } from "./heap";
import type { NewTask, Task } from "./types";

export class TaskManager {
  private readonly heap = new TaskHeap();
  private readonly index = new AVLTree<Task>((task) => task.id);
  private nextSequence = 0;

  get size(): number {
    return this.heap.size;
  }

  get avlHeight(): number {
    return this.index.height;
  }

  get avlRoot() {
    return this.index.getRoot();
  }

  add(task: NewTask): Task {
    if (this.index.find(task.id) !== undefined) {
      throw new Error(`Ya existe una tarea con el ID ${task.id}.`);
    }

    const storedTask: Task = { ...task, sequence: this.nextSequence };
    this.nextSequence += 1;
    this.index.insert(storedTask);
    this.heap.push(storedTask);
    return storedTask;
  }

  search(id: string): Task | undefined {
    return this.index.find(id);
  }

  allTasks(): Task[] {
    return this.heap.toArray();
  }

  nextTask(): Task | undefined {
    return this.heap.peek();
  }

  takeNext(): Task | undefined {
    const task = this.heap.pop();
    if (task !== undefined && !this.index.remove(task.id)) {
      throw new Error(`No se pudo sincronizar el índice AVL para ${task.id}.`);
    }
    return task;
  }

  complete(id: string): Task | undefined {
    const task = this.index.find(id);
    if (task === undefined) {
      return undefined;
    }

    if (!this.index.remove(id) || this.heap.remove(id) === undefined) {
      throw new Error(`No se pudo sincronizar la eliminación de la tarea ${id}.`);
    }
    return task;
  }
}
