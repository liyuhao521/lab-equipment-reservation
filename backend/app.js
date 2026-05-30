const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 引入路由
const userRouter = require('./routes/user');
const equipmentRouter = require('./routes/equipment');
const reservationRouter = require('./routes/reservation');
const adminRouter = require('./routes/admin'); // 新增管理员路由

// 加载环境变量
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3002;

// 中间件（新增cors配置，不改动原有逻辑）
app.use(cors({
  origin: 'http://localhost:5173', // 前端运行地址（按需修改）
  allowedHeaders: ['Content-Type', 'x-role', 'X-User-Id', 'X-User-Role'] // 包含原有+新增请求头
}));
app.use(express.json()); // 解析JSON请求体

// 挂载路由（原有逻辑不变）
app.use('/user', userRouter);
app.use('/equipment', equipmentRouter);
app.use('/reservation', reservationRouter);
app.use('/admin', adminRouter); // 新增管理员路由

// 测试接口（原有逻辑不变）
app.get('/', (req, res) => {
  res.send('高校实验室设备预约管理系统后端服务正常运行 ✅');
});

// 启动服务（原有逻辑不变）
app.listen(PORT, () => {
  console.log(`后端服务启动成功：http://localhost:${PORT}`);
  console.log('核心接口列表：');
  console.log('  用户注册：POST /user/register');
  console.log('  用户登录：POST /user/login');
  console.log('  管理员审核接口：');
  console.log('    - 获取待审核用户：GET /admin/pending-users（需X-Role=admin请求头）');
  console.log('    - 审核通过：POST /admin/approve/:userId（需X-Role=admin请求头）');
  console.log('    - 审核驳回：POST /admin/reject/:userId（需X-Role=admin请求头）');
});