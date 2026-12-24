import { describe, expect, it } from "vitest";
import { createStore } from "../src/tasks.ts";

describe("task rules", () => {
  it("moves a task one step and raises its version", () => {
    const result = createStore().advance("t1", 1);
    expect(result.ok && result.task.status).toBe("doing");
    expect(result.ok && result.task.version).toBe(2);
  });

  it("rejects an out of date version", () => {
    const store = createStore();
    store.advance("t1", 1);
    const result = store.advance("t1", 1);
    expect(!result.ok && result.reason).toBe("stale");
  });

  it("does not move a finished task", () => {
    const result = createStore().advance("t3", 1);
    expect(!result.ok && result.reason).toBe("finished");
  });
});
