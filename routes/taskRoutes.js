// backend/routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const commentRoutes = require('./commentRoutes');

const {
  createTask,
  getMenteeTasks,
  getMentorTasks,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');

// URL dasar: /api/tasks
router.post('/', auth, createTask);
router.get('/mentee/:menteeId', auth, getMenteeTasks);
router.get('/mentor/:mentorId', auth, getMentorTasks);
router.put('/:taskId', auth, updateTaskStatus);
router.delete('/:taskId', auth, deleteTask);
router.use('/:taskId/comments', commentRoutes);

module.exports = router;
