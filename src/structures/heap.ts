import type { Task } from "./types";

const priorityWeight = {
  baja: 1,
  media: 2,
  alta: 3,
} as const;

function compareUrgency(left: Task, right: Task): number {
  const priorityDifference =
    priorityWeight[left.priority] - priorityWeight[right.priority];

  if (priorityDifference !== 0) {
    return priorityDifference;
  }

  const dateDifference = right.dueDate.localeCompare(left.dueDate);
  if (dateDifference !== 0) {
    return dateDifference;
  }

  return right.sequence - left.sequence;
}

export class TaskHeap {
  private readonly items: Task[] = [];
  private readonly indices = new Map<string, number>();

  get size(): number {
    return this.items.length;
  }

  peek(): Task | undefined {
    return this.items[0];
  }

  toArray(): Task[] {
    return [...this.items];
  }

  push(task: Task): void {
    if (this.indices.has(task.id)) {
      throw new Error(`La tarea ${task.id} ya está en el montículo.`);
    }

    this.items.push(task);
    this.indices.set(task.id, this.items.length - 1);
    this.siftUp(this.items.length - 1);
  }

  pop(): Task | undefined {
    if (this.items.length === 0) {
      return undefined;
    }

    return this.removeAt(0);
  }

  remove(id: string): Task | undefined {
    const index = this.indices.get(id);
    return index === undefined ? undefined : this.removeAt(index);
  }

  private removeAt(index: number): Task {
    const removed = this.items[index];
    const last = this.items.pop();
    this.indices.delete(removed.id);

    if (index < this.items.length && last !== undefined) {
      this.items[index] = last;
      this.indices.set(last.id, index);
      if (index > 0 && compareUrgency(this.items[index], this.items[this.parent(index)]) > 0) {
        this.siftUp(index);
      } else {
        this.siftDown(index);
      }
    }

    return removed;
  }

  private siftUp(startIndex: number): void {
    let index = startIndex;

    while (index > 0) {
      const parentIndex = this.parent(index);
      if (compareUrgency(this.items[index], this.items[parentIndex]) <= 0) {
        break;
      }

      this.swap(index, parentIndex);
      index = parentIndex;
    }
  }

  private siftDown(startIndex: number): void {
    let index = startIndex;

    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      let mostUrgent = index;

      if (
        left < this.items.length &&
        compareUrgency(this.items[left], this.items[mostUrgent]) > 0
      ) {
        mostUrgent = left;
      }

      if (
        right < this.items.length &&
        compareUrgency(this.items[right], this.items[mostUrgent]) > 0
      ) {
        mostUrgent = right;
      }

      if (mostUrgent === index) {
        return;
      }

      this.swap(index, mostUrgent);
      index = mostUrgent;
    }
  }

  private swap(left: number, right: number): void {
    [this.items[left], this.items[right]] = [this.items[right], this.items[left]];
    this.indices.set(this.items[left].id, left);
    this.indices.set(this.items[right].id, right);
  }

  private parent(index: number): number {
    return Math.floor((index - 1) / 2);
  }
}
