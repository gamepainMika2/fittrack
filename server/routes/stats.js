const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDb } = require('../config/db');

router.get('/weekly', auth, async (req, res) => {
  try {
    const db = await getDb();
    const stats = await db.all(
      `SELECT
        log_date,
        total_duration,
        total_calories,
        (SELECT COUNT(*) FROM workout_log_exercises WHERE log_id = wl.id) as exercise_count
       FROM workout_logs wl
       WHERE user_id = ? AND log_date >= date('now', '-6 days')
       ORDER BY log_date ASC`,
      [req.userId]
    );
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.get('/monthly', auth, async (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const month = String(req.query.month || new Date().getMonth() + 1).padStart(2, '0');
    const db = await getDb();
    const stats = await db.all(
      `SELECT
        log_date,
        total_duration,
        total_calories,
        (SELECT COUNT(*) FROM workout_log_exercises WHERE log_id = wl.id) as exercise_count
       FROM workout_logs wl
       WHERE user_id = ? AND strftime('%Y', log_date) = ? AND strftime('%m', log_date) = ?
       ORDER BY log_date ASC`,
      [req.userId, String(year), month]
    );
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.get('/summary', auth, async (req, res) => {
  try {
    const db = await getDb();
    const total = await db.get(
      `SELECT
        COUNT(*) as total_workouts,
        COALESCE(SUM(total_duration), 0) as total_duration,
        COALESCE(SUM(total_calories), 0) as total_calories,
        COALESCE(AVG(total_calories), 0) as avg_calories
       FROM workout_logs WHERE user_id = ?`,
      [req.userId]
    );

    const { count: thisWeek } = await db.get(
      `SELECT COUNT(*) as count FROM workout_logs
       WHERE user_id = ? AND log_date >= date('now', '-6 days')`,
      [req.userId]
    );

    const categoryBreakdown = await db.all(
      `SELECT e.category, COUNT(*) as count, COALESCE(SUM(wle.calories), 0) as calories
       FROM workout_log_exercises wle
       JOIN exercises e ON wle.exercise_id = e.id
       JOIN workout_logs wl ON wle.log_id = wl.id
       WHERE wl.user_id = ?
       GROUP BY e.category`,
      [req.userId]
    );

    res.json({ ...total, this_week_workouts: thisWeek, category_breakdown: categoryBreakdown });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

module.exports = router;
