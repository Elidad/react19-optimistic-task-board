import { useEffect, useOptimistic, useState, useTransition } from "react";
import { nextStatus, type Task } from "./tasks.ts";

const action = { todo: "Start", doing: "Finish", done: "" };

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [shown, moveNow] = useOptimistic(tasks, (current, id: string) =>
    current.map((task) =>
      task.id === id ? { ...task, status: nextStatus[task.status] ?? task.status } : task,
    ),
  );

  useEffect(() => {
    fetch("/api/tasks")
      .then((response) => response.json())
      .then(setTasks)
      .catch(() => setMessage("Could not load tasks."));
  }, []);

  function advance(task: Task) {
    setMessage("");
    startTransition(async () => {
      moveNow(task.id);
      try {
        const response = await fetch(`/api/tasks/${task.id}/advance`, {
          method: "POST",
          body: JSON.stringify({ version: task.version }),
        });
        const data: { task?: Task } = await response.json();
        startTransition(() => {
          const latest = data.task;
          if (latest) setTasks((all) => all.map((item) => (item.id === latest.id ? latest : item)));
          if (!response.ok) setMessage("This task changed elsewhere. Showing the latest version.");
        });
      } catch {
        // The saved list never changed, so the optimistic move rolls back by itself.
        setMessage("Could not save. Please try again.");
      }
    });
  }

  return (
    <main>
      <h1>Task board</h1>
      {message && <p role="alert">{message}</p>}
      <ul>
        {shown.map((task) => (
          <li key={task.id}>
            <span>{task.title}</span> <strong>{task.status}</strong>{" "}
            {action[task.status] && (
              <button
                disabled={isPending}
                aria-label={`${action[task.status]} ${task.title}`}
                onClick={() => advance(task)}
              >
                {action[task.status]}
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
