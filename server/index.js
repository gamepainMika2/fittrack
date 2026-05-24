const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { initDb } = require('./database/init');

dotenv.config();

const app = express();
const isDev = process.env.NODE_ENV !== 'production';
app.use(cors({
  origin: isDev ? 'http://localhost:5173' : true,
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/workouts', require('./routes/workouts'));
app.use('/api/exercises', require('./routes/exercises'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/recommendations', require('./routes/recommendations'));
app.use('/api/community', require('./routes/community'));

// 프로덕션: React 빌드 파일 서빙
if (!isDev) {
  app.use(express.static(path.join(__dirname, 'public')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;

initDb().then(() => {
  app.listen(PORT, () => console.log(`FitTrack 서버 실행 중: http://localhost:${PORT}`));
}).catch((err) => {
  console.error('DB 초기화 실패:', err);
  process.exit(1);
});
