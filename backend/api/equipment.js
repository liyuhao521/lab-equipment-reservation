// 前端项目：src/api/equipment.js
import request from '@/utils/request'; // 假设你有统一的请求工具（如axios封装）

// 设备状态统计
export const getEquipmentStatus = () => request.get('/equipment/status');
// 实验室设备分布统计
export const getEquipmentByLab = () => request.get('/equipment/byLab');