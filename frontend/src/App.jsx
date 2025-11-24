import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:5000";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | done
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/tasks`);
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load tasks from server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleAddTask(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setError("");
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      if (!res.ok) throw new Error("Failed to create");
      const newTask = await res.json();
      setTasks((prev) => [...prev, newTask]);
      setTitle("");
    } catch (err) {
      console.error(err);
      setError("Failed to add task.");
    }
  }

  async function toggleTask(task) {
    setError("");
    try {
      const res = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !task.done }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setTasks((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
    } catch (err) {
      console.error(err);
      setError("Failed to update task.");
    }
  }

  async function deleteTask(id) {
    setError("");
    try {
      const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      await res.json();
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete task.");
    }
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.done;
    if (filter === "done") return task.done;
    return true;
  });

  const total = tasks.length;
  const completed = tasks.filter((t) => t.done).length;

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-slate-800 rounded-2xl shadow-lg p-6 border border-slate-700">
        <h1 className="text-2xl font-semibold text-white mb-6 text-center">
          TODO App (Python Backend)
        </h1>

        {error && (
          <div className="mb-3 text-xs text-red-400 bg-red-900/30 border border-red-500/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        {loading && (
          <p className="mb-3 text-xs text-slate-300">Loading tasks...</p>
        )}

        <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 rounded-xl px-3 py-2 bg-slate-700 text-white outline-none border border-slate-600 focus:border-blue-400 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-blue-500 text-white font-medium hover:bg-blue-600 active:scale-95 transition text-sm"
          >
            Add
          </button>
        </form>

        <div className="flex items-center justify-between mb-4 text-xs text-slate-300">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-2 py-1 rounded-lg border ${
                filter === "all"
                  ? "border-blue-400 bg-slate-700"
                  : "border-slate-600"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("active")}
              className={`px-2 py-1 rounded-lg border ${
                filter === "active"
                  ? "border-blue-400 bg-slate-700"
                  : "border-slate-600"
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setFilter("done")}
              className={`px-2 py-1 rounded-lg border ${
                filter === "done"
                  ? "border-blue-400 bg-slate-700"
                  : "border-slate-600"
              }`}
            >
              Done
            </button>
          </div>
          <div>
            <span>{completed}</span>
            <span className="mx-1">/</span>
            <span>{total} completed</span>
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <p className="text-slate-400 text-center text-sm">
            No tasks here. Add one above.
          </p>
        ) : (
          <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between bg-slate-700 rounded-xl px-3 py-2"
              >
                <label className="flex items-center gap-2 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task)}
                    className="h-4 w-4"
                  />
                  <span
                    className={`text-sm text-slate-100 ${
                      task.done ? "line-through text-slate-400" : ""
                    }`}
                  >
                    {task.title}
                  </span>
                </label>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-xs px-2 py-1 rounded-lg bg-red-500 text-white hover:bg-red-600"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
