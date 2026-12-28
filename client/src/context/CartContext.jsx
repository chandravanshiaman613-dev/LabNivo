import { createContext, useContext, useMemo, useState } from 'react'
const CartContext = createContext(null)
export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const add = item => setItems(current => current.some(row => row.slug === item.slug)
    ? current.map(row => row.slug === item.slug ? { ...row, quantity: (row.quantity || 1) + 1 } : row)
    : [...current, { ...item, quantity: 1 }])
  const remove = slug => setItems(current => current.filter(item => item.slug !== slug))
  const removeReference = reference => setItems(current => current.filter(item => String(item.reference || item._id || item.slug) !== String(reference)))
  const setQuantity = (slug, quantity) => setItems(current => current.flatMap(item => item.slug !== slug ? [item] : quantity < 1 ? [] : [{ ...item, quantity }]))
  const setCouple = (slug, enabled) => setItems(current => current.map(item => item.slug === slug ? { ...item, couple: enabled, person2: enabled ? (item.person2 || { name: '', age: '', gender: '' }) : undefined } : item))
  const updatePerson2 = (slug, person2) => setItems(current => current.map(item => item.slug === slug ? { ...item, person2 } : item))
  const clear = () => setItems([])
  const subtotal = items.reduce((sum, item) => sum + (item.price || item.sellingPrice || 0) * (item.quantity || 1) + (item.couple ? Math.max(0, (item.price || item.sellingPrice || 0) - 100) : 0), 0)
  const collectionCharge = subtotal > 0 && subtotal < 300 ? 79 : 0
  const value = useMemo(() => ({ items, add, remove, removeReference, setQuantity, setCouple, updatePerson2, clear, open, setOpen, subtotal, collectionCharge, total: subtotal + collectionCharge }), [items, open, subtotal, collectionCharge])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
export const useCart = () => useContext(CartContext)
