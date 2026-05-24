const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDb } = require('../config/db');

router.get('/', auth, async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT goal, weight, height, age, gender FROM users WHERE id = ?', [req.userId]);
    if (!user) return res.status(404).json({ message: '사용자를 찾을 수 없습니다' });

    const goal = user.goal || 'weight_loss';
    const routines = await db.all('SELECT * FROM routines WHERE goal_type = ? ORDER BY id', [goal]);

    for (const routine of routines) {
      routine.exercises = await db.all(
        `SELECT re.sets, re.reps, re.duration, re.order_index,
          e.id as exercise_id, e.name, e.category, e.description, e.muscle_group, e.calories_per_minute
         FROM routine_exercises re
         JOIN exercises e ON re.exercise_id = e.id
         WHERE re.routine_id = ?
         ORDER BY re.order_index`,
        [routine.id]
      );
    }

    let bmi = null;
    let bmiStatus = '';
    if (user.weight && user.height) {
      const heightM = user.height / 100;
      bmi = parseFloat((user.weight / (heightM * heightM)).toFixed(1));
      if (bmi < 18.5) bmiStatus = '저체중';
      else if (bmi < 23) bmiStatus = '정상';
      else if (bmi < 25) bmiStatus = '과체중';
      else bmiStatus = '비만';
    }

    const goalLabels = { weight_loss: '체중 감량', muscle_gain: '근력 강화', flexibility: '유연성 향상', endurance: '지구력 향상' };
    res.json({ routines, user_goal: goal, goal_label: goalLabels[goal], bmi, bmi_status: bmiStatus });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

module.exports = router;
