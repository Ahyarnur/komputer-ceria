import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import mascotUrl from '../logo/mascot.png'

type Props = {
  /** Lebar/tinggi dalam px (default 220). */
  size?: number
  className?: string
  /** Variasi animasi: "float" (default), "cheer" (untuk selebrasi), "wave" (sambutan). */
  variant?: 'float' | 'cheer' | 'wave'
}

/**
 * Maskot JKB dengan animasi GSAP: melayang naik-turun, goyang ringan,
 * dan squash-and-stretch, plus bayangan yang ikut bernapas.
 * Menghormati prefers-reduced-motion (semua gerak dimatikan).
 */
export function Mascot({ size = 220, className = '', variant = 'float' }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const img = imgRef.current
    const shadow = shadowRef.current
    if (!wrap || !img || !shadow) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const ctx = gsap.context(() => {
      // Masuk: pop-in dengan overshoot
      gsap.fromTo(
        img,
        { scale: 0.5, opacity: 0, y: size * 0.15 },
        { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)' },
      )

      if (variant === 'float') {
        // Melayang naik-turun + goyang lembut + squash-stretch
        gsap.to(img, {
          y: -size * 0.07,
          duration: 1.7,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
        gsap.to(img, {
          rotate: 2.5,
          duration: 2.1,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
        gsap.to(shadow, {
          scaleX: 0.8,
          opacity: 0.35,
          duration: 1.7,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
      } else if (variant === 'cheer') {
        // Lompat gembira + lengan (tubuh) membesar-mengecil
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 })
        tl.to(img, { y: -size * 0.18, duration: 0.35, ease: 'power2.out' })
          .to(img, { y: 0, duration: 0.35, ease: 'bounce.out' })
          .to(img, { rotate: -6, duration: 0.18, ease: 'sine.inOut' })
          .to(img, { rotate: 6, duration: 0.18, ease: 'sine.inOut' })
          .to(img, { rotate: 0, duration: 0.18, ease: 'sine.inOut' })
        gsap.to(shadow, {
          scaleX: 0.7,
          duration: 0.35,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
      } else if (variant === 'wave') {
        // Melambai: goyang lebih besar dari sisi ke sisi
        gsap.to(img, {
          keyframes: [
            { rotate: -8, duration: 0.5 },
            { rotate: 8, duration: 0.5 },
            { rotate: 0, duration: 0.5 },
          ],
          repeat: -1,
          repeatDelay: 1.2,
          ease: 'sine.inOut',
        })
        gsap.to(img, {
          y: -size * 0.05,
          duration: 1.4,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
      }
    }, wrap)

    return () => ctx.revert()
  }, [size, variant])

  return (
    <div
      ref={wrapRef}
      className={`relative ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Bayangan di lantai */}
      <div
        ref={shadowRef}
        className="absolute left-1/2 rounded-[50%] bg-shade/50 blur-[2px]"
        style={{
          bottom: -size * 0.02,
          width: size * 0.5,
          height: size * 0.07,
          transform: 'translateX(-50%)',
        }}
      />
      {/* Tubuh maskot */}
      <img
        ref={imgRef}
        src={mascotUrl}
        alt=""
        draggable={false}
        className="relative select-none"
        style={{ width: size, height: size, transformOrigin: '50% 90%' }}
      />
    </div>
  )
}
