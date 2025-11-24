from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)  # allow React frontend to call this API

TASKS_FILE = "tasks.json"


def load_tasks():
    if not os.path.exists(TASKS_FILE):
        return []
    try:
        with open(TASKS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        return []


def save_tasks(tasks):
    with open(TASKS_FILE, "w", encoding="utf-8") as f:
        json.dump(tasks, f, indent=2)


def get_next_id(tasks):
    if not tasks:
        return 1
    return max(task["id"] for task in tasks) + 1


@app.get("/tasks")
def get_tasks():
    tasks = load_tasks()
    return jsonify(tasks)


@app.post("/tasks")
def create_task():
    data = request.get_json()
    if not data or "title" not in data or not data["title"].strip():
        return jsonify({"error": "title is required"}), 400

    tasks = load_tasks()
    new_task = {
        "id": get_next_id(tasks),
        "title": data["title"].strip(),
        "done": False,
    }
    tasks.append(new_task)
    save_tasks(tasks)
    return jsonify(new_task), 201


@app.put("/tasks/<int:task_id>")
def update_task(task_id):
    data = request.get_json()
    if not data:
        return jsonify({"error": "no data provided"}), 400

    tasks = load_tasks()
    for task in tasks:
        if task["id"] == task_id:
            if "title" in data:
                title = data["title"].strip()
                if title:
                    task["title"] = title
            if "done" in data:
                task["done"] = bool(data["done"])
            save_tasks(tasks)
            return jsonify(task)

    return jsonify({"error": "task not found"}), 404


@app.delete("/tasks/<int:task_id>")
def delete_task(task_id):
    tasks = load_tasks()
    for i, task in enumerate(tasks):
        if task["id"] == task_id:
            deleted = tasks.pop(i)
            save_tasks(tasks)
            return jsonify(deleted)

    return jsonify({"error": "task not found"}), 404


if __name__ == "__main__":
    app.run(debug=True)
