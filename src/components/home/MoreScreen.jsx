import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import { prefetchActivity } from "@activity/activityLoaders"
import { strings } from "@data/config"
import { MORE_ID } from "@data/screens"
import Lingo from "@activity/lingo/Lingo"
import NewsletterSignUp from "@activity/newsletterSignup/NewsletterSignUp"
import InstallCTA from "@activity/install/InstallCTA"
import Footer from "@activity/footer/Footer"
import Share from "@activity/footer/Share"
import ActivityHeader from "@ui/activityHeader/ActivityHeader"
import IconLock from "@icons/IconLock"
import IconView from "@icons/IconView"
import { MORE_TILES, isAvailable } from "./features"
import "./moreScreen.scss"

// Tiles that open here, above the tab bar. The others open through ActivityHost.
const SECTIONS = { 13: Lingo, 14: Share, 15: NewsletterSignUp, 16: InstallCTA, 18: Footer }

const INSTALL_ID = 16
const runsInstalled = window.matchMedia("(display-mode: standalone)").matches

const MoreScreen = () => {
  const activity = useAppStore((s) => s.activity)
  const setActivity = useAppStore((s) => s.setActivity)
  const setTourOpen = useAppStore((s) => s.setTourOpen)
  const requestPasscodeDialog = useAppStore((s) => s.requestPasscodeDialog)
  const appState = useAppStore()
  const privateState = usePrivateStore()

  const tiles = MORE_TILES.filter(
    (tile) => isAvailable(tile, appState, privateState) && !(tile.id === INSTALL_ID && runsInstalled),
  )

  const Section = SECTIONS[activity]
  if (Section) {
    return (
      <section className='activity activity--titled activity--scrolls more__section' key={activity}>
        <ActivityHeader id={activity} onClose={() => setActivity(MORE_ID)} />
        <Section />
      </section>
    )
  }

  return (
    <div className='more'>
      <section className='more__menu' id='more'>
        <h1>{strings.home.more.title}</h1>
        <div className='more__grid'>
          {tiles.map(({ id, title, url, Icon }) => (
            <button
              type='button'
              className='more__tile'
              key={id}
              data-activity={id}
              onPointerDown={() => prefetchActivity(url)}
              onClick={() => setActivity(id)}>
              <Icon />
              <span>{title}</span>
            </button>
          ))}
          <button type='button' className='more__tile' data-activity='passcode' onClick={requestPasscodeDialog}>
            <IconLock />
            <span>{strings.home.passcode}</span>
          </button>
          <button type='button' className='more__tile' data-activity='tour' onClick={() => setTourOpen(true)}>
            <IconView />
            <span>{strings.home.takeTour}</span>
          </button>
        </div>
      </section>
    </div>
  )
}

export default MoreScreen
