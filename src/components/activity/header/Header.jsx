import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Logo from '@ui/logo/Logo.jsx'
import './header.scss'

gsap.registerPlugin(useGSAP)

// Each word has an outer element, which moves when the page is scrolled, and an inner one, which
// plays the opening animation over and over.
const WORDS = [
  {
    id: 'w0',
    text: 'Understanding',
    enter: [
      { autoAlpha: 0, rotateX: -80, y: -50 },
      { autoAlpha: 1, rotateX: 0, y: 0, ease: 'back.inOut' },
      { delay: 3 },
    ],
    leave: { rotateZ: 90, scale: 2, x: -55, y: '48vh', autoAlpha: 0.95, duration: 0.35, transformOrigin: '100% 10%' },
  },
  {
    id: 'w1',
    text: 'Me',
    enter: [
      { autoAlpha: 0, rotateY: -80, x: -15 },
      { autoAlpha: 1, rotateY: 0, x: 0, delay: 0.7 },
      { delay: 3 },
    ],
  },
  {
    id: 'w2',
    text: 'Myself',
    enter: [
      { autoAlpha: 0, scale: 0.9 },
      { autoAlpha: 1, scale: 1, duration: 0.75, delay: 0.35 },
      { delay: 3 },
    ],
    leave: { rotateZ: 90, scale: 2, x: -75, y: '32vh', autoAlpha: 0.95, duration: 0.35, transformOrigin: '100% 10%' },
  },
  {
    id: 'w3',
    text: '&',
    enter: [
      { autoAlpha: 0, rotateX: 80, y: 30, rotateY: 0 },
      { autoAlpha: 1, rotateX: 0, y: 0 },
      { duration: 1.5, rotateY: 2160, delay: 0.65 },
    ],
  },
  {
    id: 'w4',
    text: 'I',
    enter: [
      { autoAlpha: 0, y: 30, rotateZ: -115, transformOrigin: 'left top' },
      { autoAlpha: 1, y: 0, rotateZ: 0, delay: 0.95, duration: 1, ease: 'bounce.out', transformOrigin: 'left top' },
      { delay: 3 },
    ],
  },
]

const LOGO = '.header__home-logo-wrap'
const AT_REST = { x: 0, y: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, autoAlpha: 1 }
const FADE_OUT = { autoAlpha: 0, duration: 0.85 }

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const Word = ({ id, text, isLeaving }) => (
  <div className={`header__${id}w`}>
    <div className={`header__${id}` + (isLeaving ? ' leaving' : '')}>{text}</div>
  </div>
)

const Header = () => {
  const cont = useRef()
  const topRef = useRef()
  const timelines = useRef([])
  const [isLeaving, setIsLeaving] = useState(false)

  // The top of the page has left the screen: the words turn. It is back: everything plays again.
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const observer = new IntersectionObserver(([entry]) => setIsLeaving(!entry.isIntersecting))
    observer.observe(topRef.current)
    return () => observer.disconnect()
  }, [])

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set('.header__logo-animation-wrap', AT_REST)
        return
      }
      const logo = gsap
        .timeline({ repeat: -1, repeatDelay: 2, defaults: { duration: 0.3, ease: 'elastic.inOut' } })
        .fromTo('.ummi-logo-img', { rotation: 0 }, { rotation: 0, duration: 0.01 })
        .fromTo(
          '.header__logo-animation-wrap',
          { autoAlpha: 0, scale: 0.9 },
          { autoAlpha: 1, scale: 1, duration: 0.85, ease: 'power3.inOut' },
        )
        .to('.ummi-logo-img', { rotation: 35 }, '+=6')
        .to('.ummi-logo-img', { rotation: -15 })
        .to('.ummi-logo-img', { rotation: 0 })
        .to('.header__logo-animation-wrap', { autoAlpha: 0, scale: 0.9, duration: 0.6, ease: 'power3.inOut' }, '-=0.2')

      const words = WORDS.map(({ id, enter: [from, to, after] }) =>
        gsap
          .timeline({
            repeat: -1,
            repeatDelay: 3,
            yoyo: true,
            delay: 2,
            defaults: { duration: 0.5, ease: 'power3.out', force3D: 'auto' },
          })
          .fromTo(`.header__${id}`, from, to)
          .to(`.header__${id}`, after),
      )
      timelines.current = [logo, ...words]
    },
    { scope: cont },
  )

  useGSAP(
    () => {
      if (timelines.current.length === 0) return
      const [, ...words] = timelines.current

      if (!isLeaving) {
        gsap.to(
          [LOGO, ...WORDS.map(({ id }) => `.header__${id}w`)],
          { ...AT_REST, duration: 0.5, ease: 'power3.out', stagger: 0.05, overwrite: true },
        )
        timelines.current.forEach((timeline) => timeline.restart(timeline.totalTime() === 0))
        return
      }

      // Finish the opening animation first, so no word is half hidden while it turns.
      words.forEach((timeline) => timeline.pause().progress(1))
      gsap.to(LOGO, { y: -60, rotateX: 60, autoAlpha: 0, duration: 0.5, ease: 'power4.out', overwrite: true })
      WORDS.forEach(({ id, leave = FADE_OUT }, i) => {
        gsap.to(`.header__${id}w`, { ease: 'power4.out', delay: i * 0.075, overwrite: true, ...leave })
      })
    },
    { dependencies: [isLeaving], scope: cont },
  )

  const [first, ...rest] = WORDS

  return (
    <section id='header' className='activity activity-header' ref={cont}>
      <div className='header'>
        <span className='header__top' ref={topRef} />
        <div className='header__group-wrap'>
          <div className='header__home-group'>
            <div className='header__home-logo-wrap'>
              <div className='header__logo-animation-wrap'>
                <Logo />
              </div>
            </div>
            <div className='header__wgrp'>
              <div className='header__logo-type'>
                <Word {...first} isLeaving={isLeaving} />
                <div className='header__r2'>
                  {rest.map((word) => (
                    <Word key={word.id} {...word} isLeaving={isLeaving} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Header
