const express = require('express');
const router = express.Router(); // 关键：初始化路由实例
const pool = require('../config/db');
const bcrypt = require('bcrypt');

// 注册接口（用户注册后默认status为pending）
router.post('/register', async (req, res) => {
  const { username, password, role, real_name } = req.body;
  try {
    // 密码加密
    const salt = await bcrypt.genSalt(10);
    const hashPwd = await bcrypt.hash(password, salt);
    
    // 插入用户数据（依赖t_user表的status字段默认值为'pending'）
    const [result] = await pool.query(
      'INSERT INTO t_user (username, password, role, real_name) VALUES (?, ?, ?, ?)',
      [username, hashPwd, role, real_name]
    );
    
    res.status(201).json({ message: '注册成功，请等待管理员审核', userId: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ message: '账号已存在' });
    } else {
      res.status(500).json({ message: '注册失败', err: err.message });
    }
  }
});

// 登录接口（仅允许审核通过的用户登录）
router.post('/login', async (req, res) => {
  const { username, password, role } = req.body;
  try {
    // 查询条件：匹配账号、角色，且状态为已通过
    const [rows] = await pool.query(
      'SELECT * FROM t_user WHERE username = ? AND role = ? AND status = ?',
      [username, role, 'approved']
    );

    // 账号不存在/角色错误/未通过审核
    if (rows.length === 0) {
      return res.status(401).json({ message: '账号/角色错误，或未通过审核' });
    }

    // 验证密码
    const isPwdValid = await bcrypt.compare(password, rows[0].password);
    if (!isPwdValid) {
      return res.status(401).json({ message: '密码错误' });
    }

    // 登录成功，返回用户信息
    res.status(200).json({
      message: '登录成功',
      userInfo: {
        userId: rows[0].user_id,
        username: rows[0].username,
        role: rows[0].role,
        realName: rows[0].real_name
      }
    });
  } catch (err) {
    res.status(500).json({ message: '登录失败', err: err.message });
  }
});

module.exports = router; // 导出路由