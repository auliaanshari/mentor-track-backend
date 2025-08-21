// models/Task.js (MODIFIED)
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      // Description can be optional for a quick task
    },
    // Menambahkan referensi ke board agar mudah dicari
    boardId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Board',
    },
    // status field is removed, its position is now in a Column's taskIds array

    // You can keep these if a task is still assigned to specific people
    mentorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    menteeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
