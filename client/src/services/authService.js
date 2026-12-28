import api from './api'
import { readStorage, removeStorage, writeStorage } from '../utils/safeStorage'
export const sendOtp = mobile => api.post('/auth/send-otp', { mobile })
export async function verifyOtp(mobile, otp) { const { data } = await api.post('/auth/verify-otp', { mobile, otp }); writeStorage('labnivo_customer_token', data.data.token) }
export const authHeaders = () => ({ Authorization: `Bearer ${readStorage('labnivo_customer_token')}` })
export const signOut = () => removeStorage('labnivo_customer_token')
