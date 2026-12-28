import { readStorage, removeStorage } from '../utils/safeStorage'
export const authHeaders = () => ({ Authorization: `Bearer ${readStorage('labnivo_customer_token')}` })
export const signOut = () => removeStorage('labnivo_customer_token')
