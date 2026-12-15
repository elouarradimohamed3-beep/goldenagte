'use client'
import { useEffect, useState } from 'react'
import { promoActive } from '@/lib/promo'

/** True only in the browser while the Christmas offer runs (server HTML stays unchanged). */
export function usePromo() {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(promoActive()), [])
  return on
}
