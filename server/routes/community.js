const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDb } = require('../config/db');

router.get('/posts', auth, async (req, res) => {
  try {
    const { type, page = 1 } = req.query;
    const limit = 10;
    const offset = (page - 1) * limit;
    const db = await getDb();

    let sql = `
      SELECT p.*, u.name as author_name,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id AND user_id = ?) as is_liked
      FROM posts p JOIN users u ON p.user_id = u.id
    `;
    const params = [req.userId];

    if (type && type !== 'all') {
      sql += ' WHERE p.post_type = ?';
      params.push(type);
    }
    sql += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const posts = await db.all(sql, params);
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.post('/posts', auth, async (req, res) => {
  try {
    const { title, content, post_type } = req.body;
    if (!title || !content) return res.status(400).json({ message: '제목과 내용은 필수입니다' });
    const db = await getDb();
    const result = await db.run(
      'INSERT INTO posts (user_id, title, content, post_type) VALUES (?, ?, ?, ?)',
      [req.userId, title, content, post_type || 'general']
    );
    res.status(201).json({ id: result.lastID, message: '게시글이 등록되었습니다' });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.delete('/posts/:id', auth, async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.run('DELETE FROM posts WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    if (result.changes === 0) return res.status(403).json({ message: '삭제 권한이 없습니다' });
    res.json({ message: '삭제되었습니다' });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.get('/posts/:id/comments', auth, async (req, res) => {
  try {
    const db = await getDb();
    const cmts = await db.all(
      `SELECT c.*, u.name as author_name
       FROM comments c JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ? ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json(cmts);
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.post('/posts/:id/comments', auth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: '내용을 입력해주세요' });
    const db = await getDb();
    const result = await db.run(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
      [req.params.id, req.userId, content]
    );
    res.status(201).json({ id: result.lastID, message: '댓글이 등록되었습니다' });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.delete('/comments/:id', auth, async (req, res) => {
  try {
    const db = await getDb();
    await db.run('DELETE FROM comments WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    res.json({ message: '삭제되었습니다' });
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

router.post('/posts/:id/like', auth, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get(
      'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?',
      [req.params.id, req.userId]
    );
    if (existing) {
      await db.run('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.userId]);
      res.json({ liked: false });
    } else {
      await db.run('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)', [req.params.id, req.userId]);
      res.json({ liked: true });
    }
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다' });
  }
});

module.exports = router;
