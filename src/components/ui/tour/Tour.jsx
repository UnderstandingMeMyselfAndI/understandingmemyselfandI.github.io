import { useEffect, useLayoutEffect, useRef, useState } from "react"
import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import { isAvailable } from "@components/home/features"
import { activities, strings } from "@data/config"
import { MORE_ID, MORE_IDS, TOOLS_ID } from "@data/screens"
import "./tour.scss"

const { steps, next, back, done, skip } = strings.home.tour
const QUICK_EXIT = ".quick-exit"

const stepsToShow = () => {
  const appState = useAppStore.getState()
  const privateState = usePrivateStore.getState()
  return steps.filter(({ feature, target }) => {
    if (target === QUICK_EXIT) return appState.quickExitEnabled
    return !feature || isAvailable(activities.find(({ id }) => id === feature), appState, privateState)
  })
}

/** The smallest box around everything the step points at. */
const findBox = (target) => {
  const rects = [...document.querySelectorAll(target)].map((el) => el.getBoundingClientRect())
  if (!rects.length) return null
  const top = Math.min(...rects.map((r) => r.top))
  const left = Math.min(...rects.map((r) => r.left))
  const width = Math.max(...rects.map((r) => r.right)) - left
  const height = Math.max(...rects.map((r) => r.bottom)) - top
  return { top, left, width, height }
}

/** Shows the main features one at a time, on the tools and then on More. */
const Tour = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const setTourOpen = useAppStore((s) => s.setTourOpen)
  const [startedOnMore] = useState(() => MORE_IDS.includes(useAppStore.getState().activity))
  const [available] = useState(stepsToShow)
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState(null)
  const nextRef = useRef(null)
  const step = available[index]
  const screen = step.on === "more" ? MORE_ID : TOOLS_ID

  useEffect(() => {
    const returnFocus = document.activeElement
    return () => returnFocus?.focus?.({ preventScroll: true })
  }, [])

  useLayoutEffect(() => {
    setActivity(screen)
    const measure = () => setBox(findBox(step.target))
    const show = () => {
      if (screen === TOOLS_ID) document.getElementById("the-tools")?.scrollIntoView({ behavior: "instant", block: "start" })
      else document.querySelector(step.target)?.scrollIntoView({ behavior: "instant", block: "center" })
      measure()
      nextRef.current?.focus({ preventScroll: true })
    }
    const timer = setTimeout(show, 50) // after the other screen has been drawn
    window.addEventListener("resize", measure)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("resize", measure)
    }
  }, [step, screen, setActivity])

  const close = () => {
    setActivity(startedOnMore ? MORE_ID : TOOLS_ID)
    setTourOpen(false)
  }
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

  if (!box) return <div className='tour' />

  const targetIsLow = box.top + box.height / 2 > window.innerHeight / 2

  return (
    <div className='tour' role='dialog' aria-modal='true' aria-labelledby='tour-title' onKeyDown={handleKeyDown}>
      <div className='tour__spotlight' style={box} />
      <div className={"tour__card" + (targetIsLow ? " tour__card--top" : "")}>
        <div className='tour__top'>
          <span>
            {index + 1} / {available.length}
          </span>
          {!isLast && (
            <button type='button' className='tour__quiet' onClick={close}>
              {skip}
            </button>
          )}
        </div>
        <h2 id='tour-title'>{step.title}</h2>
        <div aria-live='polite'>
          <p>{step.text}</p>
          {step.letters && (
            <ul className='tour__letters'>
              {step.letters.map((word) => (
                <li key={word}>
                  <strong>{word[0]}</strong>
                  {word.slice(1)}
                </li>
              ))}
            </ul>
          )}
          {step.after && <p>{step.after}</p>}
        </div>
        <div className='tour__buttons'>
          {index > 0 && (
            <button type='button' className='tour__quiet' onClick={() => setIndex(index - 1)}>
              {back}
            </button>
          )}
          <button type='button' ref={nextRef} onClick={isLast ? close : () => setIndex(index + 1)}>
            {isLast ? done : next}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Tour
