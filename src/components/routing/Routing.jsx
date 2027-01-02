import { useEffect, useCallback, useRef } from 'react'
import useAppStore from '@store/useAppStore'
import { activities } from '@data/config'
import { removeGoogleCookies, setUsageAllowed, trackSource, trackScreen } from '@js/analytics/analytics'
import data from '@data/tools'
import { getUrlPathSegments, isEmpty, sanitizeStringForUrl, setBrowserHistory } from '@js/utils.js'
import { strings } from '@data/config'
import { TOOLS_ID, TOOL_DETAIL_ID } from '@data/screens'

// --- Performance Optimization & Maintainability ---
// Create lookup maps for activities to allow for O(1) access time instead of O(n) with .find()
const activitiesByUrl = activities.reduce((acc, activity) => {
  acc[activity.url] = activity
  return acc
}, {})

const activitiesById = activities.reduce((acc, activity) => {
  acc[activity.id] = activity
  return acc
}, {})

const acronyms = data.tools.nodes.reduce((acc, acronym) => {
  acc[acronym.id] = acronym
  return acc
}, {})

const toolsBySlug = Object.fromEntries(
  data.tools.nodes.map((tool) => [sanitizeStringForUrl(tool.title.toLowerCase()), tool]),
)

// Links for leaflets, posters and QR codes, such as app.ummi.now/s/clinic. Any source works without a code
// change: lower-case letters, numbers and hyphens, up to 40.
const getSource = ([first, source, ...rest]) =>
  first === 's' && rest.length === 0 && /^[a-z0-9-]{1,40}$/.test(source) ? source : null

// --- Best Practices ---
// Using window.origin is often cleaner if the port is standard.
// The original implementation is kept for correctness with custom ports.
const appURL = `${window.location.protocol}//${window.location.host}`

const Routing = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const setAcronymID = useAppStore((s) => s.setAcronymID)
  const acronymID = useAppStore((s) => s.acronymID)
  const usageConsent = useAppStore((s) => s.usageConsent)
  const isFirstPageLoad = useRef(true)
  const activity = useAppStore((s) => s.activity)
  const phrase = useAppStore((s) => s.phrase)
  const setIsModal = useAppStore((s) => s.setIsModal)
  const isModal = useAppStore((s) => s.isModal)

  // useEffect(() => {
  //   console.trace('isModal', isModal)
  // }, [isModal])

  const doSetBrowserHistory = (activityObj, title, segments = []) => {
    const urlExtra = segments.length > 0 ? '/' + segments.join('/') : ''
    setBrowserHistory(`${appURL}/${activityObj.url.toLowerCase()}${urlExtra}`, `${strings.app.appName} - ${title}`)
  }

  //-------------------------------------------------------------
  // Lingo phrase view
  //-------------------------------------------------------------
  useEffect(() => {
    // After unlocking, the address already says what was open. An earlier phrase must not replace it.
    if (isFirstPageLoad.current) return
    if (typeof phrase !== 'string' || isEmpty(phrase)) return

    // console.groupCollapsed('prep log phrase view ')
    // console.log('phrase changed phrase:', phrase, '| type , ', typeof phrase)

    // console.dir(phrase)
    const urlSafePhrase = sanitizeStringForUrl(phrase)
    const lingoAndPhrasesID = 13
    const activityObj = activitiesById[lingoAndPhrasesID]
    // console.log('phrase', phrase)
    // console.log('v', urlSafePhrase)
    // console.log('activityObj', activityObj)

    // Set the browser history

    doSetBrowserHistory(activityObj, `Lingo and Phrases: ${phrase}`, [urlSafePhrase.toLowerCase()])

    trackScreen(`/${activityObj.url.toLowerCase()}/${urlSafePhrase}`)
    // console.groupEnd()
  }, [phrase])
  //-------------------------------------------------------------
  // Activity view and close
  //-------------------------------------------------------------
  useEffect(() => {
    // console.log('activity changed ', activity)
    if (activity === -1) setIsModal(false)
    // ----------------------------------------
    // Get the Activity object.
    // ----------------------------------------
    const activityObj = activitiesById[activity]
    // console.groupCollapsed('log activity view ')
    // console.log('activity', activity)
    // console.log('isFirstPageLoad.current', isFirstPageLoad.current)

    // A tool sets its own address in the effect below.
    if (activity === TOOL_DETAIL_ID) {
      isFirstPageLoad.current = false
      return
    }

    if (activity !== -1 && !isFirstPageLoad.current && activityObj?.title && activityObj?.url) {
      // console.log('activitiesById', activitiesById)
      doSetBrowserHistory(activityObj, activityObj.title)

      trackScreen(`/${activityObj.url.toLowerCase()}`)
    } else if (activity !== -1 && !isFirstPageLoad.current) {
      // console.log( `activityObj is either missing title: ${activityObj?.title} | or url: ${activityObj?.url} |`)
    }
    if (activity === -1 && !isFirstPageLoad.current) {
      // home view
      setBrowserHistory(`${appURL}/`, `${strings.app.appName} - Home`)
      trackScreen('/')
    }
    // console.groupEnd()
    isFirstPageLoad.current = false
  }, [activity])

  // --- Best Practices: useEffect for Side Effects ---
  // This effect handles setting the URL when a tool/acronym is selected.
  useEffect(() => {
    if (acronymID === -1 || activity !== TOOL_DETAIL_ID) return
    const acronym = acronyms[acronymID]
    const activityObjTools = activitiesById[1]

    // console.groupCollapsed('log acronym view ')
    // console.log('acronymID  ', acronymID)
    // console.log('activityObjTools  ', activityObjTools)
    if (acronym?.title) {
      setBrowserHistory(
        `${appURL}/${activityObjTools.url.toLowerCase()}/${sanitizeStringForUrl(acronym.title.toLowerCase())}`,
        `${strings.app.appName} Tool - ${acronym.title}`,
      )
      trackScreen(`/${activityObjTools.url.toLowerCase()}/${sanitizeStringForUrl(acronym.title.toLowerCase())}`)
    }
    // console.groupEnd()
  }, [acronymID, activity])

  // --- Best Practices: useCallback for Memoization ---
  // Memoize handleUrlChange to prevent it from being recreated on every render.
  const handleUrlChange = useCallback(() => {
    // console.log('handleUrlChange')
    const segments = getUrlPathSegments()

    const source = getSource(segments)
    if (source) {
      trackSource(source)
      window.history.replaceState(null, '', '/')
    }

    if (segments.length === 0 || source) {
      trackScreen('/')
      useAppStore.getState().goHome()
      return
    }

    // --- Performance: O(1) lookup ---
    const activityObj = activitiesByUrl[segments[0]] || null
    if (!activityObj) {
      // console.warn(`Routing: No activity found for slug "${segments[0]}"`)
      return
    }

    // A tool's own address, such as /tools/h-a-l-t-
    const tool = activityObj.id === TOOLS_ID && segments[1] && toolsBySlug[segments[1]]
    if (tool) {
      setAcronymID(tool.id)
      setActivity(TOOL_DETAIL_ID)
      return
    }

    setActivity(activityObj.id ?? -1)
    if (!activityObj.modal) {
      // console.log('scroll to ', activityObj?.anchorID)

      requestAnimationFrame(() => {
        const el = document.getElementById(activityObj?.anchorID)
        el && el.scrollIntoView(true)
      })
    }
    isFirstPageLoad.current = false
  }, [setActivity, setAcronymID])

  useEffect(() => setUsageAllowed(usageConsent), [usageConsent])

  useEffect(removeGoogleCookies, [])

  // --- Best Practices: Centralized Effect for Event Listeners ---
  // Manages all history/navigation event listeners in one place.
  useEffect(() => {
    // This handles initial page load.
    handleUrlChange()

    // --- Best Practices: Cleanup ---
    // Listen for URL changes via hash and browser back/forward buttons.
    window.addEventListener('hashchange', handleUrlChange)
    window.addEventListener('popstate', handleUrlChange)

    // The cleanup function removes listeners when the component unmounts to prevent memory leaks.
    return () => {
      window.removeEventListener('hashchange', handleUrlChange)
      window.removeEventListener('popstate', handleUrlChange)
    }
    // This effect should only run once when the component mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty dependency array ensures this runs only once.

  return null
}

export default Routing
