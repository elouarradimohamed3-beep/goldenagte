'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Check, X } from 'lucide-react'
import { PLAN_TIERS, waLink } from '@/lib/site'
import { PROMO } from '@/lib/promo'
import { XMAS } from '@/lib/i18n/xmas'
import { homePath, isRtl } from '@/lib/i18n'
import { money, moneyDecimal, convert } from '@/lib/currency'
import { useCurrency } from './currency-provider'
import { useLang } from './use-lang'
import { usePromo } from './use-promo'

const SKIP = ['/legal', '/privacy-policy', '/cookie-policy', '/dmca', '/trial']
const POPUP_KEY = 'gg-xmas-popup'
const BANNER_KEY = 'gg-xmas-banner'
const COLORS = ['var(--xb0)', 'var(--xb1)', 'var(--xb2)', 'var(--xb3)', 'var(--xb4)']

function useCountdown() {
  const [left, setLeft] = useState('')
  useEffect(() => {
    const tick = () => {
      const ms = Math.max(0, new Date(PROMO.endsAt).getTime() - Date.now())
      const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4)
      setLeft(`${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`)
    }
    tick()
    const id = setInterval(tick, 30000)
    return () => clearInterval(id)
  }, [])
  return left
}

function Lights() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-full flex h-5 justify-between px-1" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => (
        <span key={i} className="xmas-bulb relative max-sm:[&:nth-child(even)]:hidden" style={{ animationDelay: `${(i % 5) * 0.36}s`, marginTop: i % 2 ? 3 : 0 }}>
          <span className="block h-1 w-1.5 bg-black/60" />
          <span className="block h-2.5 w-2 rounded-b-full rounded-t-sm" style={{ background: COLORS[i % 5], boxShadow: `0 0 8px 2px color-mix(in srgb, ${COLORS[i % 5]} 80%, transparent)` }} />
        </span>
      ))}
    </div>
  )
}

function Snow() {
  const flakes = Array.from({ length: 40 }, (_, i) => ({ left: (i * 37) % 100, size: i % 6 === 0 ? 8 : 3 + ((i * 7) % 5), dur: 9 + ((i * 5) % 11), delay: -((i * 3) % 14), drift: ((i * 13) % 40) - 20, big: i % 6 === 0 }))
  return (
    <div className="pointer-events-none fixed inset-0 z-[45] overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {flakes.map((f, i) => (
        <span key={i} className="xmas-flake" style={{ left: `${f.left}%`, width: f.size, height: f.size, opacity: f.big ? 0.35 : 0.9, filter: f.big ? 'blur(1.5px)' : undefined, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: `${f.drift}px` }} />
      ))}
    </div>
  )
}

export function ChristmasPromo() {
  const active = usePromo()
  const path = usePathname() ?? '/'
  const lang = useLang()
  const t = XMAS[lang]
  const { currency } = useCurrency()
  const left = useCountdown()
  const [banner, setBanner] = useState(true)
  const [popup, setPopup] = useState(false)

  useEffect(() => {
    if (!active) { delete document.documentElement.dataset.xmas; return }
    document.documentElement.dataset.xmas = 'a'
    try { if (sessionStorage.getItem(BANNER_KEY)) setBanner(false) } catch {}
  }, [active])

  // Browser-tab icon for the promo period (links retargeted in place; server HTML untouched).
  useEffect(() => {
    if (!active) return
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]'))
    const prev = links.map((l) => ({ l, href: l.getAttribute('href'), type: l.getAttribute('type'), sizes: l.getAttribute('sizes') }))
    links.forEach((l) => { l.setAttribute('href', '/favicon-xmas.svg?v=1'); l.setAttribute('type', 'image/svg+xml'); l.removeAttribute('sizes') })
    return () => prev.forEach(({ l, href, type, sizes }) => { if (href) l.setAttribute('href', href); if (type) l.setAttribute('type', type); if (sizes) l.setAttribute('sizes', sizes) })
  }, [active])

  useEffect(() => {
    document.documentElement.style.setProperty('--promo-h', active && banner ? '40px' : '0px')
    return () => document.documentElement.style.setProperty('--promo-h', '0px')
  }, [active, banner])

  useEffect(() => {
    if (!active || SKIP.some((s) => path.startsWith(s))) return
    try { if (Date.now() - Number(localStorage.getItem(POPUP_KEY) ?? 0) < 864e5) return } catch {}
    const timer = setTimeout(() => setPopup(true), 9000)
    return () => clearTimeout(timer)
  }, [active, path])

  const close = () => { try { localStorage.setItem(POPUP_KEY, String(Date.now())) } catch {}; setPopup(false) }
  useEffect(() => {
    if (!popup) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [popup])

  if (!active) return null
  const yr = PLAN_TIERS[0].plans.find((p) => p.id === '12m-1')!
  const six = Math.round(PLAN_TIERS[0].plans.find((p) => p.id === '6m-1')!.price * PROMO.sixMonthMultiplier)
  const order = `${yr.order.replace(' / ', ` + ${PROMO.bonus[12]} months free (Christmas offer) / `)}`
  const orderMsg = currency === 'USD' ? order : `${order} (${convert(yr.price, currency)} ${currency})`
  const plansHref = `${homePath(lang) === '/' ? '' : homePath(lang)}/#plans`
  const rtl = isRtl(lang)

  return (
    <>
      <Snow />
      {banner && (
        <div dir={rtl ? 'rtl' : 'ltr'} className="xmas-banner fixed inset-x-0 top-0 z-[65] flex h-10 items-center justify-center gap-2 px-10 text-center text-[11px] font-semibold text-white shadow-lg sm:text-sm">
          <span className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" style={{ animation: 'xmas-sweep 5s ease-in-out infinite' }} />
          </span>
          <Lights />
          <span aria-hidden="true" className="xmas-gift">🎄</span>
          <span className="truncate"><span className="hidden md:inline">{t.banner}</span><span className="md:hidden">{t.bannerShort}</span></span>
          <span dir="ltr" className="hidden rounded-full bg-black/25 px-2 py-0.5 text-xs tabular-nums text-(--x3) lg:inline">⏳ {left}</span>
          <a href={plansHref} className="shrink-0 rounded-full bg-(--x3) px-3 py-1 text-[11px] font-bold text-black/80 hover:brightness-110 sm:text-xs">{t.see}</a>
          <button onClick={() => { try { sessionStorage.setItem(BANNER_KEY, '1') } catch {}; setBanner(false) }} className="absolute end-2 rounded-full p-1.5 text-white/80 hover:bg-black/20 hover:text-white" aria-label="Close"><X size={14} /></button>
        </div>
      )}

      {popup && (
        <div dir={rtl ? 'rtl' : 'ltr'} className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={close} role="dialog" aria-modal="true" aria-label={t.eyebrow}>
          <div onClick={(e) => e.stopPropagation()} className="pop-in xmas-popup relative w-full max-w-md overflow-hidden rounded-3xl border p-7 text-center shadow-2xl shadow-black/60">
            <button onClick={close} className="absolute end-3 top-3 rounded-full p-2 text-zinc-300 hover:bg-white/10 hover:text-white" aria-label="Close"><X size={18} /></button>
            {['left-6 top-8', 'right-10 top-14', 'left-10 bottom-28', 'right-6 bottom-44'].map((pos, i) => (
              <span key={pos} aria-hidden="true" className={`pointer-events-none absolute text-(--x3) ${pos}`} style={{ animation: `xmas-spark ${2.2 + i * 0.4}s ease-in-out ${i * 0.5}s infinite` }}>✦</span>
            ))}
            <div className="text-6xl" aria-hidden="true" style={{ animation: 'xmas-bounce 2.2s ease-in-out infinite' }}>🎅</div>
            <p className="mt-2 text-xs font-bold tracking-[0.2em] text-(--x3) uppercase">{t.eyebrow}</p>
            <h2 className="mt-2 text-3xl leading-tight font-extrabold !text-white">{t.title}</h2>
            <p dir="ltr" className="mt-2 text-zinc-300">
              {t.body.replace('{n}', '15').replace('{price}', money(yr.price, currency)).replace('{m}', moneyDecimal(yr.price / 15, currency))}
            </p>
            <div className="xmas-box mt-4 rounded-2xl px-4 py-2 text-sm" dir="ltr">{t.or.replace('{price}', money(six, currency))}</div>
            <p className="mt-4 text-xs text-zinc-400">{t.ends.replace('{date}', t.date)} · {t.left}: <span dir="ltr" className="tabular-nums text-(--x3)">{left}</span></p>
            <a href={waLink(orderMsg)} target="_blank" rel="noopener noreferrer" onClick={close} className="xmas-cta press mt-5 block rounded-full py-3.5 text-base font-bold !text-white shadow-lg shadow-black/50 transition hover:brightness-110">{t.cta}</a>
            <div className="mt-3 flex items-center justify-between text-xs">
              <a href={plansHref} onClick={close} className="font-semibold text-(--x3) hover:underline">{t.all}</a>
              <button onClick={close} className="text-zinc-400 underline-offset-2 hover:text-white hover:underline">{t.later}</button>
            </div>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500"><Check size={12} className="text-(--x3)" />7-day refund · 24/7</p>
          </div>
        </div>
      )}
    </>
  )
}
