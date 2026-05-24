const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../config/db');

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, age, gender, weight, height, goal } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ message: '이메일, 비밀번호, 이름은 필수입니다' });
    }
    const db = await getDb();
    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) return res.status(400).json({ message: '이미 사용 중인 이메일입니다' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (email, password, name, age, gender, weight, height, goal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [email, hashedPassword, name, age || null, gender || null, weight || null, height || null, goal || 'weight_loss']
    );
    const token = jwt.sign({ id: result.lastID }, process.env.JWT_SECRET || 'fittrack_jwt_secret_key_2024', { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: result.lastID, email, name, goal: goal || 'weight_loss' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(400).json({ message: '이메일 또는 비밀번호가 올바르지 않습니다' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: '이메일 또는 비밀번호가 올바르지 않습니다' });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'fittrack_jwt_secret_key_2024', { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, goal: user.goal } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

module.exports = router;
