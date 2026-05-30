import request from '@/config/request';

// 原有接口：新增参数支持（不改变原有调用方式）
export const getEquipmentList = (params = {}) => {
  return request.get('/equipment', { params });
};

// 保留其他原有接口（如新增/更新设备等）
export const addEquipment = (data) => {
  return request.post('/equipment', data);
};

export const updateEquipmentStatus = (eqId, data) => {
  return request.put(`/equipment/status/${eqId}`, data);
};

export const getEquipmentStatusStats = () => {
  return request.get('/equipment/status');
};

export const getEquipmentByLabStats = () => {
  return request.get('/equipment/byLab');
};
export const getEquipmentByLab = getEquipmentByLabStats;
// 新增：编辑设备接口（修改设备信息）
export const updateEquipment = (eqId, data) => {
  return request.put(`/equipment/${eqId}`, data);
};

// 新增：删除设备接口
export const deleteEquipment = (eqId) => {
  return request.delete(`/equipment/${eqId}`);
};