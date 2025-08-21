// backend/routes/boardRoutes.js
const express = require('express');
const router = express.Router();
const { getBoard, createBoard } = require('../controllers/boardController');
// const { protect } = require('../middleware/authMiddleware'); // Assuming you have auth middleware

// Get a specific board by its ID
// We use 'protect' middleware to ensure only logged-in users can access boards
// router.get('/:id', protect, getBoard);

// Create a new board
// router.post('/', protect, createBoard);

router.get('/:id', getBoard);
router.post('/', createBoard);

module.exports = router;
