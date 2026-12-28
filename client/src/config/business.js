// Keep customer-facing contact details in one place.
export const BUSINESS_WHATSAPP_NUMBER = '917987659405'
export const BUSINESS_PHONE_NUMBER = '+917987659405'
export const BUSINESS_EMAIL = 'labnivo.in@gmail.com'
export const whatsappLink = (message, number = BUSINESS_WHATSAPP_NUMBER) => `https://wa.me/${String(number).replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
