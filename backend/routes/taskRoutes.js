const express = require("express");
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleCompleteTask, // ✅ add this
} = require("../controllers/taskController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Routes
router.get("/", authMiddleware, getTasks);
router.post("/", authMiddleware, createTask);
router.put("/:id", authMiddleware, updateTask);
router.delete("/:id", authMiddleware, deleteTask);
router.put("/complete/:id", authMiddleware, toggleCompleteTask); // toggle completion

module.exports = router;
