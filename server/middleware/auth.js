const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: '인증 토큰이 없습니다' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fittrack_jwt_secret_key_2024');
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: '유효하지 않은 토큰입니다' });
  }
};
