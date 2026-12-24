export type Status = "todo" | "doing" | "done";
export type Task = { id: string; title: string; status: Status; version: number };
export type Result =
  | { ok: true; task: Task }
  | { ok: false; reason: "missing" | "finished" }
  | { ok: false; reason: "stale"; task: Task };

export const nextStatus: Record<Status, Status | null> = { todo: "doing", doing: "done", done: null };

export function createStore() {
  const tasks: Task[] = [
    { id: "t1", title: "Write release notes", status: "todo", version: 1 },
    { id: "t2", title: "Review sample invoice", status: "doing", version: 1 },
    { id: "t3", title: "Archive demo data", status: "done", version: 1 },
  ];

  return {
    list: (): Task[] => tasks.map((task) => ({ ...task })),
    // The caller sends the version it saw, so an old screen cannot overwrite newer work.
    advance(id: string, version: number): Result {
      const task = tasks.find((item) => item.id === id);
      if (!task) return { ok: false, reason: "missing" };
      if (task.version !== version) return { ok: false, reason: "stale", task: { ...task } };
      const next = nextStatus[task.status];
      if (!next) return { ok: false, reason: "finished" };
      task.status = next;
      task.version += 1;
      return { ok: true, task: { ...task } };
    },
  };
}
