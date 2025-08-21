// backend/index.js

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const http = require('http');
const { Server } = require('socket.io');

// Muat variabel lingkungan
dotenv.config();

const app = express();
const server = http.createServer(app);

// Inisialisasi Socket.IO
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(express.json());
app.use(cors());

// --- (Logika Socket.IO tetap sama) ---
io.on('connection', (socket) => {
  console.log(`✨ User terhubung: ${socket.id}`);
  socket.on('board:join', (boardId) => {
    socket.join(boardId);
    console.log(`User ${socket.id} bergabung ke board ${boardId}`);
  });
  socket.on('card:move', (data) => {
    socket.to(data.boardId).emit('card:moved', data);
  });
  socket.on('disconnect', () => {
    console.log(`🔥 User terputus: ${socket.id}`);
  });
});

// Gunakan (Mount) Routers
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/boards', require('./routes/boardRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));

const PORT = process.env.PORT || 5001;

// --- FUNGSI ASYNC UNTUK MEMULAI SERVER ---
const startServer = async () => {
  try {
    // 1. Tunggu koneksi database selesai DULU
    await connectDB();

    // 2. SETELAH database terhubung, baru jalankan server
    server.listen(PORT, () => {
      console.log(`🚀 Server berjalan di port ${PORT}`);
    });
  } catch (error) {
    console.error('Gagal memulai server:', error);
    process.exit(1);
  }
};

// Panggil fungsi untuk memulai semuanya
startServer();
