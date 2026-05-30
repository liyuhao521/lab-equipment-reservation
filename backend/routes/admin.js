const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// 权限验证中间件：仅管理员可访问（新增日志）
const checkAdmin = (req, res, next) => {
  const userRole = req.headers['x-role']; // 前端需在请求头携带角色信息
  // 新增：打印收到的角色头（调试用）
  console.log('收到的管理员角色标识：', userRole);
  if (!userRole || userRole !== 'admin') {
    return res.status(403).json({ message: '无管理员权限' });
  }
  next();
};

// 1. 获取待审核用户列表（status=pending）（新增日志）
router.get('/pending-users', checkAdmin, async (req, res) => {
  try {
    // 新增：打印查询操作（调试用）
    console.log('开始查询待审核用户');
    const [rows] = await pool.query(
      `SELECT user_id, username, role, real_name, create_time 
       FROM t_user 
       WHERE status = ? AND role != ?`, // 排除管理员角色
      ['pending', 'admin']
    );
    // 新增：打印查询结果（调试用）
    console.log('查询到的待审核用户：', rows);
    res.status(200).json({
      code: 200,
      data: rows,
      message: '获取待审核用户成功'
    });
  } catch (err) {
    // 新增：打印错误信息（调试用）
    console.error('获取待审核用户失败：', err);
    res.status(500).json({ message: '获取待审核用户失败', err: err.message });
  }
});

// 2. 审核通过（更新status为approved）（原有逻辑不变）
router.post('/approve/:userId', checkAdmin, async (req, res) => {
  const { userId } = req.params;
  try {
    await pool.query(
      'UPDATE t_user SET status = ? WHERE user_id = ?',
      ['approved', userId]
    );
    res.status(200).json({ code: 200, message: '审核通过' });
  } catch (err) {
    res.status(500).json({ message: '审核通过失败', err: err.message });
  }
});

// 3. 审核驳回（更新status为rejected）（原有逻辑不变）
router.post('/reject/:userId', checkAdmin, async (req, res) => {
  const { userId } = req.params;
  try {
    await pool.query(
      'UPDATE t_user SET status = ? WHERE user_id = ?',
      ['rejected', userId]
    );
    res.status(200).json({ code: 200, message: '审核驳回' });
  } catch (err) {
    res.status(500).json({ message: '审核驳回失败', err: err.message });
  }
});

module.exports = router;