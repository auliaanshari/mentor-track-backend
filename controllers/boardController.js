// backend/controllers/boardController.js
const Board = require('../models/Board');
const Column = require('../models/Column');
const Task = require('../models/Task');
const User = require('../models/User');

// @desc    Get a single board with all its columns and tasks
// @route   GET /api/boards/:id
// @access  Private
exports.getBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      return res
        .status(404)
        .json({ success: false, message: 'Board not found' });
    }

    // Find all columns belonging to this board
    const columns = await Column.find({ boardId: req.params.id });

    // Find all tasks belonging to this board
    const tasks = await Task.find({ boardId: req.params.id });

    res.status(200).json({
      success: true,
      data: {
        board,
        columns,
        tasks,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create a new board
// @route   POST /api/boards
// @access  Private (a logged-in user)
exports.createBoard = async (req, res) => {
  try {
    // We get the ownerId from the authenticated user (middleware)
    const ownerId = req.user.id;
    const { name, menteeId } = req.body;

    // Create the board
    const newBoard = await Board.create({
      name,
      ownerId,
      members: [ownerId, menteeId], // Add mentor and mentee as members
    });

    // Automatically create default columns for the new board
    const defaultColumns = ['To Do', 'In Progress', 'Done'];
    const createdColumns = await Promise.all(
      defaultColumns.map((title) =>
        Column.create({ title, boardId: newBoard._id })
      )
    );

    res.status(201).json({
      success: true,
      data: {
        board: newBoard,
        columns: createdColumns,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
