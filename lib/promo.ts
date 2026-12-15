// Christmas promo — visual/sales layer only (no SEO changes). Everything is applied
// in the browser after mount, so the server HTML that crawlers read is unchanged.
// It switches itself off after `endsAt`; set enabled=false to stop it earlier.
export const PROMO = {
  enabled: true,
  endsAt: '2026-12-31T23:59:59+01:00',
  // plan length in months -> free bonus months
  bonus: { 6: 1, 12: 3 } as Record<number, number>,
  // 6-month price is scaled to match the poster (1 device: $49 -> $56)
  sixMonthMultiplier: 56 / 49,
}

export const promoActive = () => PROMO.enabled && Date.now() < new Date(PROMO.endsAt).getTime()

// 1-month plan Christmas price: $20 -> $17 (1 device; other device counts scaled), shown as EUR 15
export const ONE_MONTH = { multiplier: 17 / 20, eur1Device: 15 }
