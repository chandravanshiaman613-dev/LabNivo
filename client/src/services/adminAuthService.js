import api from './api'
import { readStorage, removeStorage, writeStorage } from '../utils/safeStorage'
export async function adminLogin(email,password){const {data}=await api.post('/auth/admin/login',{email,password});writeStorage('labNivoAdminToken',data.data.token);return data.data}
export function isAdminLoggedIn(){return Boolean(readStorage('labNivoAdminToken'))}
export function adminLogout(){removeStorage('labNivoAdminToken')}
