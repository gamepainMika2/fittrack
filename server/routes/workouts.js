const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDb } = require('../config/db');

router.get('/', auth, async (req, res) => {
  try {
    const db = await getDb();
    const logs = await db.all(
      'SELECT * FROM workout_logs WHERE user_id = ? ORDER BY log_date DESC LIMIT 30',
      [req.userId]
    );
    for (const log of logs) {
      const { count } = await db.get(
        'SELECT COUNT(*) as count FROM workout_log_exercises WHERE log_id = ?',
        [log.id]
      );
      log.exercise_count = count;
    }
    res.json(logs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.get('/date/:date', auth, async (req, res) => {
  try {
    const db = await getDb();
    const log = await db.get(
      'SELECT * FROM workout_logs WHERE user_id = ? AND log_date = ?',
      [req.userId, req.params.date]
    );
    if (!log) return res.json(null);

    const exercises = await db.all(
      `SELECT wle.*, e.name, e.category, e.calories_per_minute, e.muscle_group
       FROM workout_log_exercises wle
       JOIN exercises e ON wle.exercise_id = e.id
       WHERE wle.log_id = ?`,
      [log.id]
    );
    res.json({ ...log, exercises });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.post('/', auth, async (req, res) => {
  const db = await getDb();
  await db.run('BEGIN TRANSACTION');
  try {
    const { log_date, notes, exercises } = req.body;
    let totalDuration = 0;
    let totalCalories = 0;
    exercises.forEach((ex) => {
      totalDuration += Number(ex.duration) || 0;
      totalCalories += Number(ex.calories) || 0;
    });

    const existing = await db.get(
      'SELECT id FROM workout_logs WHERE user_id = ? AND log_date = ?',
      [req.userId, log_date]
    );

    let logId;
    if (existing) {
      logId = existing.id;
      await db.run(
        'UPDATE workout_logs SET total_duration=?, total_calories=?, notes=? WHERE id=?',
        [totalDuration, totalCalories, notes, logId]
      );
      await db.run('DELETE FROM workout_log_exercises WHERE log_id = ?', [logId]);
    } else {
      const result = await db.run(
        'INSERT INTO workout_logs (user_id, log_date, total_duration, total_calories, notes) VALUES (?, ?, ?, ?, ?)',
        [req.userId, log_date, totalDuration, totalCalories, notes]
      );
      logId = result.lastID;
    }

    for (const ex of exercises) {
      await db.run(
        'INSERT INTO workout_log_exercises (log_id, exercise_id, sets, reps, duration, calories) VALUES (?, ?, ?, ?, ?, ?)',
        [logId, ex.exercise_id, ex.sets || null, ex.reps || null, ex.duration || null, ex.calories || 0]
      );
    }

    await db.run('COMMIT');
    res.status(201).json({ id: logId, message: '운동 기록이 저장되었습니다' });
  } catch (err) {
    await db.run('ROLLBACK');
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const db = await getDb();
    await db.run('DELETE FROM workout_logs WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    res.json({ message: '삭제되었습니다' });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

module.exports = router;
