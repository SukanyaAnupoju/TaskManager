import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Dashboard = ({ theme, setTheme }) => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [editingTask, setEditingTask] = useState(null);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Real-time deadline alerts (less than 1 hour)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      tasks.forEach((task) => {
        if (!task.completed && task.deadline) {
          const deadlineDate = new Date(task.deadline);
          const diffMinutes = (deadlineDate - now) / 1000 / 60;
          if (diffMinutes > 0 && diffMinutes <= 60) {
            alert(`Reminder: Task '${task.title}' deadline is in less than 1 hour!`);
          }
        }
      });
    }, 60000);
    return () => clearInterval(interval);
  }, [tasks]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Create or Update Task
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !deadline) {
      alert("Title and Deadline are required");
      return;
    }
    try {
      if (editingTask) {
        await axios.put(
          `http://localhost:5000/api/tasks/${editingTask._id}`,
          { title, description, deadline },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setEditingTask(null);
      } else {
        await axios.post(
          "http://localhost:5000/api/tasks",
          { title, description, deadline },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      setTitle("");
      setDescription("");
      setDeadline("");
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert("Task operation failed");
    }
  };

  // Edit task
  const handleEdit = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setDeadline(task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : "");
  };

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  // Toggle completion
  const handleToggleComplete = async (taskId) => {
    try {
      await axios.put(
        `http://localhost:5000/api/tasks/complete/${taskId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTasks();
    } catch (err) {
      console.error(err);
      alert("Failed to toggle completion");
    }
  };

  const pendingTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-6 transition-colors duration-300">

      {/* Top-right buttons + centered heading */}
      <div className="relative w-full mb-6">
        <div className="absolute top-0 right-0 flex space-x-2">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg text-sm transition-colors duration-300"
          >
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
          <button
            onClick={handleLogout}
            className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition-colors duration-300"
          >
            Logout
          </button>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 text-center">
          Dashboard
        </h1>
      </div>

      {/* Task Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl mb-6 mx-auto transition-colors duration-300"
      >
        <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
          {editingTask ? "Update Task" : "Create Task"}
        </h2>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-300"
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-300"
          />
          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-300"
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 dark:bg-indigo-600 hover:bg-blue-700 dark:hover:bg-indigo-700 text-white py-2 rounded-lg transition duration-300"
          >
            {editingTask ? "Update Task" : "Create Task"}
          </button>
        </div>
      </form>

      {/* Pending & Completed side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pending Tasks */}
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100 text-center">
            Pending Tasks
          </h2>
          {pendingTasks.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-300 text-center">No pending tasks.</p>
          ) : (
            <ul className="space-y-4">
              {pendingTasks.map((task) => (
                <li
                  key={task._id}
                  className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-xl flex justify-between items-start transition-colors duration-300"
                >
                  <div>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleComplete(task._id)}
                      className="mr-2"
                    />
                    <h3 className="text-lg font-semibold">{task.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300">{task.description}</p>
                    {task.deadline && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Deadline: {new Date(task.deadline).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(task)}
                      className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task._id)}
                      className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Completed Tasks */}
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100 text-center">
            Completed Tasks
          </h2>
          {completedTasks.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-300 text-center">No completed tasks yet.</p>
          ) : (
            <ul className="space-y-4">
              {completedTasks.map((task) => (
                <li
                  key={task._id}
                  className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-xl flex justify-between items-start opacity-70"
                >
                  <div>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleComplete(task._id)}
                      className="mr-2"
                    />
                    <h3 className="text-lg font-semibold line-through text-gray-400">
                      {task.title}
                    </h3>
                    <p className="line-through text-gray-500">{task.description}</p>
                    {task.deadline && (
                      <p className="text-sm text-gray-500 mt-1">
                        Deadline: {new Date(task.deadline).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(task)}
                      className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task._id)}
                      className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
