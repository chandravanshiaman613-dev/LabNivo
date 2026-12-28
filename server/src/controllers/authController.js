import jwt from 'jsonwebtoken'

const validMobile = value => /^\d{10}$/.test(String(value || '').trim())
const secret = () => process.env.JWT_SECRET || 'lab-nivo-development-secret-change-me'

export function requireCustomer(request, response, next) {
  try {
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, '')
    const payload = jwt.verify(token || '', secret())
    if (payload.scope !== 'customer' || !validMobile(payload.mobile)) throw new Error('Invalid customer session')
    request.customerMobile = payload.mobile
    next()
  } catch {
    response.status(401).json({ success: false, message: 'Customer session is not authorized.' })
  }
}
