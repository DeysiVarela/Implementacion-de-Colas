export type Priority = "baja" | "media" | "alta";

export interface Task {
  readonly id: string;
  readonly description: string;
  readonly priority: Priority;
  readonly dueDate: string;
  readonly sequence: number;
}

export type NewTask = Omit<Task, "sequence">;
