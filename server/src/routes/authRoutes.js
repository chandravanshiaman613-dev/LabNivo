import { Router } from 'express'
import { adminLogin } from '../middleware/adminAuth.js'
const router = Router(); router.post('/admin/login', adminLogin); export default router
