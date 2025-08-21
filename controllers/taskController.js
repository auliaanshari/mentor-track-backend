// backend/controllers/taskController.js
const Task = require('../models/Task');
const User = require('../models/User'); // Diperlukan untuk validasi

/**
 * @desc    Membuat tugas baru
 * @route   POST /api/tasks
 * @access  Private (Hanya Mentor)
 */
exports.createTask = async (req, res) => {
  // Verifikasi bahwa pengguna adalah seorang mentor
  if (req.user.role !== 'mentor') {
    return res.status(403).json({
      message: 'Akses ditolak. Hanya mentor yang bisa membuat tugas.',
    });
  }

  try {
    const { title, description, menteeId } = req.body;

    // Validasi tambahan: Cek apakah menteeId ada
    const menteeExists = await User.findById(menteeId);
    if (!menteeExists || menteeExists.role !== 'mentee') {
      return res.status(404).json({ message: 'Mentee tidak ditemukan.' });
    }

    let newTask = await Task.create({
      title,
      description,
      mentorId: req.user.id,
      menteeId,
    });

    newTask = await newTask.populate('menteeId', 'username');

    res.status(201).json(newTask);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Kesalahan Server');
  }
};

/**
 * @desc    Mendapatkan semua tugas untuk seorang mentee
 * @route   GET /api/tasks/mentee/:menteeId
 * @access  Private
 */
exports.getMenteeTasks = async (req, res) => {
  try {
    const menteeTasks = await Task.find({
      menteeId: req.params.menteeId,
    }).populate('mentorId', 'username');
    res.json(menteeTasks);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Kesalahan Server');
  }
};

/**
 * @desc    Mendapatkan semua tugas yang dibuat oleh seorang mentor
 * @route   GET /api/tasks/mentor/:mentorId
 * @access  Private
 */
exports.getMentorTasks = async (req, res) => {
  // Verifikasi bahwa pengguna yang meminta adalah mentor yang bersangkutan
  if (req.user.id !== req.params.mentorId) {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }
  try {
    const mentorTasks = await Task.find({
      mentorId: req.params.mentorId,
    }).populate('menteeId', 'username');
    res.json(mentorTasks);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Kesalahan Server');
  }
};

/**
 * @desc    Mengubah status tugas
 * @route   PUT /api/tasks/:taskId
 * @access  Private (Hanya Mentee yang bersangkutan)
 */
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const taskId = req.params.taskId;

    // Opsi status yang valid
    const validStatuses = ['To Do', 'In Progress', 'Done'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid.' });
    }

    let task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan.' });
    }

    // Verifikasi bahwa pengguna adalah mentee yang ditugaskan
    if (req.user.id.toString() !== task.menteeId.toString()) {
      return res
        .status(403)
        .json({ message: 'Anda tidak berhak mengubah tugas ini.' });
    }

    task.status = status;
    await task.save();

    res.json(task);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Kesalahan Server');
  }
};

/**
 * @desc    Menghapus sebuah tugas
 * @route   DELETE /api/tasks/:taskId
 * @access  Private (Hanya Mentor pembuat tugas)
 */
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan.' });
    }

    // Verifikasi bahwa pengguna yang menghapus adalah mentor yang membuat tugas
    if (task.mentorId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Otorisasi gagal.' });
    }

    await Task.findByIdAndDelete(req.params.taskId);

    res.json({ message: 'Tugas berhasil dihapus.' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Kesalahan Server');
  }
};
