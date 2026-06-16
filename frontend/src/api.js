import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const api = axios.create({ baseURL: BASE_URL });

export const getSummary = () => api.get('/summary');
export const getTrends = () => api.get('/trends');
export const getProducts = () => api.get('/products');
export const sendChat = (question) => api.post('/chat', { question });
