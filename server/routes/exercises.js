const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDb } = require('../config/db');

router.get('/', auth, async (req, res) => {
  try {
    const { category } = req.query;
    const db = await getDb();
    let exercises;
    if (category) {
      exercises = await db.all('SELECT * FROM exercises WHERE category = ? ORDER BY name', [category]);
    } else {
      exercises = await db.all('SELECT * FROM exercises ORDER BY category, name');
    }
    res.json(exercises);
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

module.exports = router;
