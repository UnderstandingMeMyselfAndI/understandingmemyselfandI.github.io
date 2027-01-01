import { useEffect, useLayoutEffect, useRef, useState } from "react"
import PropTypes from "prop-types"
import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import { isAvailable } from "@components/home/features"
import { activities, strings } from "@data/config"
import { FEATURE_TOURS } from "@data/featureTours"
import { MORE_ID, MORE_IDS, QUICK_TOUR, TOOLS_ID } from "@data/screens"
import "./tour.scss"

const { steps, next, back, done, skip } = strings.home.tour
const QUICK_EXIT = ".quick-exit"

const stepsToShow = (id) => {
  if (id !== QUICK_TOUR) return FEATURE_TOURS[id]
  const appState = useAppStore.getState()
  const privateState = usePrivateStore.getState()
  return steps.filter(({ feature, target }) => {
    if (target === QUICK_EXIT) return appState.quickExitEnabled
    return !feature || isAvailable(activities.find(({ id }) => id === feature), appState, privateState)
  })
}

const TITLE_BAR = 72

/** Where the page ends for this element: at the tab bar, unless the element is in it or there is none. */
const pageBottom = (el) => {
  const bar = document.querySelector(".toolbar")
  return bar && !el.closest(".toolbar") ? bar.getBoundingClientRect().top : window.innerHeight
}

/**
 * Brings an element into view by moving only what people can scroll themselves. `scrollIntoView` also
 * moves containers that hide their overflow, which leaves a full-screen feature out of place.
 */
const scrollToShow = (el) => {
  let parent = el
  do {
    if (getComputedStyle(parent).position === "fixed") return
    parent = parent.parentElement
    if (!parent) return
  } while (!(/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight))

  const { top, bottom } = el.getBoundingClientRect()
  const end = pageBottom(el)
  if (top >= 0 && bottom <= end) return
  parent.scrollBy({ top: Math.min(top - TITLE_BAR, bottom - end + 16), behavior: "instant" })
}

/** The smallest box around everything on screen that the step points at, or null if there is nothing. */
const findBox = (target) => {
  if (!target) return null
  const rects = [...document.querySelectorAll(target)]
    .map((el) => {
      const { top, left, right, width, bottom } = el.getBoundingClientRect()
      const end = Math.min(bottom, pageBottom(el))
      return { top, left, right, width, bottom: end, height: end - top }
    })
    .filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0)
  if (!rects.length) return null
  const top = Math.min(...rects.map((r) => r.top))
  const left = Math.min(...rects.map((r) => r.left))
  const width = Math.max(...rects.map((r) => r.right)) - left
  const height = Math.max(...rects.map((r) => r.bottom)) - top
  return { top, left, width, height }
}

/**
 * The quick tour shows the main features one at a time, on the tools and then on More.
 * A feature's own tour, where `id` is that feature, stays on the feature.
 */
const Tour = ({ id }) => {
  const isQuick = id === QUICK_TOUR
  const setActivity = useAppStore((s) => s.setActivity)
  const setTour = useAppStore((s) => s.setTour)
  const setTourExample = useAppStore((s) => s.setTourExample)
  const activity = useAppStore((s) => s.activity)
  const [startedOn] = useState(activity)
  const [available] = useState(() => stepsToShow(id))
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState() // undefined until measured, null when there is nothing to point at
  const nextRef = useRef(null)
  const step = available[index]
  const screen = step.on === "more" ? MORE_ID : TOOLS_ID

  useEffect(() => {
    const returnFocus = document.activeElement
    return () => returnFocus?.focus?.({ preventScroll: true })
  }, [])

  useLayoutEffect(() => {
    if (isQuick) setActivity(screen)
    setTourExample(Boolean(step.example))
    const measure = () => setBox(findBox(step.target))
    const show = () => {
      // In a feature, move as little as possible, so people keep their place.
      if (!isQuick) {
        const el = step.target && document.querySelector(step.target)
        if (el) scrollToShow(el)
      } else if (screen === TOOLS_ID) document.getElementById("the-tools")?.scrollIntoView({ behavior: "instant", block: "start" })
      else document.querySelector(step.target)?.scrollIntoView({ behavior: "instant", block: "center" })
      measure()
    }
    const timer = setTimeout(show, 50) // after the other screen has been drawn
    window.addEventListener("resize", measure)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("resize", measure)
    }
  }, [step, screen, isQuick, setActivity, setTourExample])

  // The button is only there once the first step has been measured.
  const isMeasured = box !== undefined
  useEffect(() => {
    if (isMeasured) nextRef.current?.focus({ preventScroll: true })
  }, [step, isMeasured])

  // Leaving the feature, for example with the browser's back button, ends its tour.
  useEffect(() => {
    if (!isQuick && activity !== startedOn) setTour(null)
  }, [isQuick, activity, startedOn, setTour])

  const close = () => {
    if (isQuick) setActivity(MORE_IDS.includes(startedOn) ? MORE_ID : TOOLS_ID)
    setTour(null)
  }
  const isLast = index === available.length - 1

  const handleKeyDown = (e) => {
    e.stopPropagation() // Peng listens for keys on the window, and Space would start a game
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

  if (!isMeasured) return <div className='tour' />

  const position = !box ? " tour__card--middle" : box.top + box.height / 2 > window.innerHeight / 2 ? " tour__card--top" : ""

  return (
    <div className='tour' role='dialog' aria-modal='true' aria-labelledby='tour-title' onKeyDown={handleKeyDown}>
      <div className={"tour__spotlight" + (box ? "" : " tour__spotlight--none")} style={box ?? undefined} />
      <div className={"tour__card" + position}>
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

Tour.propTypes = { id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired }

export default Tour
