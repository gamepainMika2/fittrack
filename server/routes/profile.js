const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDb } = require('../config/db');

router.get('/', auth, async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get(
      'SELECT id, email, name, age, gender, weight, height, goal, created_at FROM users WHERE id = ?',
      [req.userId]
    );
    if (!user) return res.status(404).json({ message: '사용자를 찾을 수 없습니다' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.put('/', auth, async (req, res) => {
  try {
    const { name, age, gender, weight, height, goal } = req.body;
    const db = await getDb();
    await db.run(
      'UPDATE users SET name=?, age=?, gender=?, weight=?, height=?, goal=?, updated_at=datetime("now") WHERE id=?',
      [name, age, gender, weight, height, goal, req.userId]
    );
    res.json({ message: '프로필이 업데이트되었습니다' });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

module.exports = router;
