import { useEffect, useLayoutEffect, useRef, useState } from "react"
import useAppStore from "@store/useAppStore"
import { strings } from "@data/config"
import { TOOLS_ID } from "@data/screens"
import "./tour.scss"

const { steps, next, back, done, skip } = strings.home.tour

/** Points at parts of the home screen one at a time. Steps whose target is hidden are left out. */
const Tour = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const setTourOpen = useAppStore((s) => s.setTourOpen)
  const [available, setAvailable] = useState([])
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState(null)
  const nextRef = useRef(null)
  const step = available[index]

  useEffect(() => {
    const returnFocus = document.activeElement
    setActivity(TOOLS_ID)
    const timer = setTimeout(() => {
      document.getElementById("the-tools")?.scrollIntoView({ behavior: "instant", block: "start" })
      setAvailable(steps.filter(({ target }) => document.querySelector(target)))
    }, 50)
    return () => {
      clearTimeout(timer)
      returnFocus?.focus?.({ preventScroll: true })
    }
  }, [setActivity])

  useLayoutEffect(() => {
    if (!step) return undefined
    const measure = () => {
      const rect = document.querySelector(step.target)?.getBoundingClientRect()
      if (rect) setBox({ top: rect.top, left: rect.left, width: rect.width, height: rect.height })
    }
    measure()
    nextRef.current?.focus({ preventScroll: true })
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [step])

  const close = () => setTourOpen(false)
  const isLast = index === available.length - 1

  const handleKeyDown = (e) => {
    if (e.key === "Escape") close()
    if (e.key !== "Tab") return
    // Keep the keyboard inside the tour while it covers the page.
    const buttons = [...e.currentTarget.querySelectorAll("button")]
    const edge = e.shiftKey ? buttons[0] : buttons.at(-1)
    if (document.activeElement === edge) {
      e.preventDefault()
      ;(e.shiftKey ? buttons.at(-1) : buttons[0]).focus()
    }
  }

  if (!step || !box) return <div className='tour' />

  const targetIsLow = box.top + box.height / 2 > window.innerHeight / 2

  return (
    <div className='tour' role='dialog' aria-modal='true' aria-labelledby='tour-title' onKeyDown={handleKeyDown}>
      <div className='tour__spotlight' style={box} />
      <div className={"tour__card" + (targetIsLow ? " tour__card--top" : "")}>
        <div className='tour__count'>
          {index + 1} / {available.length}
        </div>
        <h2 id='tour-title'>{step.title}</h2>
        <p aria-live='polite'>{step.text}</p>
        <div className='tour__buttons'>
          <button type='button' className='tour__quiet' onClick={index ? () => setIndex(index - 1) : close}>
            {index ? back : skip}
          </button>
          <button type='button' ref={nextRef} onClick={isLast ? close : () => setIndex(index + 1)}>
            {isLast ? done : next}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Tour
