'use client'
import { Check } from 'lucide-react'
import { PLAN_TIERS, waLink, type Plan } from '@/lib/site'
import { PROMO, ONE_MONTH } from '@/lib/promo'
import { XMAS } from '@/lib/i18n/xmas'
import { useLang } from './use-lang'
import { usePromo } from './use-promo'
import { Price, OtherCurrencies, PerMonth } from './price'
import { useCurrency } from './currency-provider'
import { convert, money } from '@/lib/currency'
import type { Dict } from '@/lib/i18n/en'

const MONTH_INDEX: Record<number, number> = { 0: 0, 1: 1, 3: 2, 6: 3, 12: 4, 24: 5 }

export function PlanCard({ plan, t }: { plan: Plan; t: Dict['plans']; index?: number }) {
  const { currency } = useCurrency()
  const promo = usePromo()
  const x = XMAS[useLang()]
  const hot = plan.badge === 'Best value'
  const isPremium = plan.id.startsWith('premium-')
  const label = isPremium ? t.premium[plan.connections - 1] : t.durations[MONTH_INDEX[plan.months ?? 1]]
  // Christmas offer: free bonus months on the 6-month and 1-year plans (6-month price scaled to $56 for 1 device)
  const baseMonths = isPremium ? 12 : plan.months ?? 0
  const bonus = promo ? PROMO.bonus[baseMonths] ?? 0 : 0
  const cut = promo && !isPremium && plan.months === 1
  const price = bonus && baseMonths === 6 ? Math.round(plan.price * PROMO.sixMonthMultiplier) : cut ? Math.round(plan.price * ONE_MONTH.multiplier) : plan.price
  const eur = cut && plan.connections === 1 ? ONE_MONTH.eur1Device : undefined
  const totalMonths = baseMonths + bonus
  const monthlyUsd = PLAN_TIERS.find((d) => d.devices === plan.connections)?.plans[1].price
  const save = bonus ? (!isPremium && monthlyUsd ? Math.round((1 - price / (monthlyUsd * totalMonths)) * 100) : undefined) : plan.save
  const freeText = bonus === 1 ? x.free1 : x.free.replace('{n}', String(bonus))
  const orderBase = cut ? plan.order.replace(' / ', ' (Christmas offer) / ').replace(/ - \d+ USD$/, ` - ${price} USD`) : bonus ? plan.order.replace(' / ', ` + ${bonus} months free (Christmas offer) / `).replace(/ - \d+ USD$/, ` - ${price} USD`) : plan.order
  const per = plan.months === 0 ? t.oneDay : plan.months === 1 ? t.billed : plan.months && plan.months > 1 ? null : t.fullYear
  return (
    <div className={`relative flex h-full flex-col rounded-2xl bg-zinc-900 p-7 text-zinc-300 shadow-sm transition-shadow hover:shadow-xl lift ${bonus ? 'xmas-card' : hot ? 'neon-border' : 'ring-1 ring-zinc-800'} ${bonus || hot ? '' : ''} spot`}>
      {cut && <span className="xmas-ribbon absolute -top-3 end-5 z-10 rounded-full px-3 py-1 text-[11px] font-extrabold text-white ring-2 ring-(--x3)"><span className="xmas-gift">🎁</span> {x.eyebrow}</span>}
      {bonus > 0 && <span className="xmas-ribbon absolute -top-3 end-5 z-10 rounded-full px-3 py-1 text-[11px] font-extrabold text-white ring-2 ring-(--x3)"><span className="xmas-gift">🎁</span> {freeText}</span>}
      {plan.badge && <span className={`absolute -top-3 start-7 rounded-full px-3 py-1 text-xs font-semibold text-white ${hot ? 'bg-brand' : 'bg-ink'}`}>{plan.badge === 'World Cup' ? t.worldCup : t.popular}</span>}
      <h3 className="text-lg font-semibold text-zinc-50">{label}</h3>
      <div className="mt-4 flex items-baseline gap-3 text-zinc-50" dir="ltr"><Price usd={price} eur={eur} />{cut && <s className="text-sm text-zinc-500" dir="ltr">{money(plan.price, currency)}</s>}</div>
      <p className="mt-1" dir="ltr"><OtherCurrencies usd={price} eur={eur} /></p>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
        {bonus ? <span className="font-semibold text-(--x3)">{x.forMonths.replace('{n}', String(totalMonths))}</span> : null}
        {bonus ? <PerMonth usd={price / totalMonths} suffix={t.perMonth} /> : per ?? <PerMonth usd={plan.price / (plan.months ?? 1)} suffix={t.perMonth} />}
        {save ? <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">{t.save.replace('{n}', String(save))}</span> : null}
      </p>
      <hr className="my-6 border-zinc-800" />
      <ul className="mb-8 flex-1 space-y-3 text-sm">
        <li className="flex gap-2.5 font-semibold text-zinc-50"><Check size={16} className="mt-0.5 shrink-0 text-brand-ink" />{t.conn[plan.connections - 1]}</li>
        {t.includes.map((i) => <li key={i} className="flex gap-2.5 transition-transform hover:translate-x-1 rtl:hover:-translate-x-1"><Check size={16} className="mt-0.5 shrink-0 text-brand-ink" />{i}</li>)}
      </ul>
      <a href={waLink(currency === 'USD' ? orderBase : `${orderBase} (${currency === 'EUR' && eur != null ? eur : convert(price, currency)} ${currency})`)} target="_blank" rel="noopener noreferrer" className={`btn-shine press rounded-lg py-3 text-center font-semibold transition-colors ${hot ? 'bg-brand text-white hover:bg-brand-dark' : 'border border-brand text-brand-ink hover:bg-brand hover:text-white'}`}>{t.subscribe}</a>
    </div>
  )
}
