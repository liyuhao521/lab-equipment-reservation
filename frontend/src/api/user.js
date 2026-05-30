import request from '@/config/request';

export const userRegister = (data) => request.post('/user/register', data);
export const userLogin = (data) => request.post('/user/login', data);