import request from '@/config/request';

export const submitReservation = (data) => request.post('/reservation', data);
export const reviewReservation = (reserveId, data) => request.put(`/reservation/review/${reserveId}`, data);
export const getMyReservation = (userId) => request.get(`/reservation/user/${userId}`);
export const getAllReservation = () => request.get('/reservation/all');
export const cancelReservation = (reserveId) => request.delete(`/reservation/${reserveId}`);

// 新增：预约量趋势统计
export const getReservationTrend = () => request.get('/reservation/trend');
// 新增：预约状态分布趋势
export const getReservationStatusTrend = () => request.get('/reservation/statusTrend');
// 新增：用户预约统计（成功率、设备类型占比）
export const getMyReservationStats = (userId) => request.get(`/reservation/myStats/${userId}`);
// 新增：设备已预约时段查询
export const getEquipmentReservedTimes = (eqId) => request.get(`/reservation/reserved/${eqId}`);