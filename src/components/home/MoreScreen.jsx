import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import { prefetchActivity } from "@activity/activityLoaders"
import { activities } from "@data/config"
import { strings } from "@data/config"
import { MORE_ID } from "@data/screens"
import Lingo from "@activity/lingo/Lingo"
import NewsletterSignUp from "@activity/newsletterSignup/NewsletterSignUp"
import InstallCTA from "@activity/install/InstallCTA"
import Footer from "@activity/footer/Footer"
import Share from "@activity/footer/Share"
import ActivityHeader from "@ui/activityHeader/ActivityHeader"
import IconCognition from "@icons/IconCognition"
import IconEditSquare from "@icons/IconEditSquare"
import IconEventList from "@icons/IconEventList"
import IconInformation from "@icons/IconInformation"
import IconLiquor from "@icons/IconLiquor"
import IconMobileArrowDown from "@icons/IconMobileArrowDown"
import IconMobileArrowUpRight from "@icons/IconMobileArrowUpRight"
import IconPrivacyTip from "@icons/IconPrivacyTip"
import IconQuiz from "@icons/IconQuiz"
import IconRewards from "@icons/IconRewards"
import IconSettings from "@icons/IconSettings"
import IconView from "@icons/IconView"
import IconWallpaper from "@icons/IconWallpaper"
import IconWheel from "@icons/IconWheel"
import "./moreScreen.scss"

// Activity id and icon, in the order shown.
const TILES = [
  [21, IconEventList],
  [22, IconWheel],
  [5, IconLiquor],
  [13, IconInformation],
  [23, IconQuiz],
  [24, IconRewards],
  [6, IconWallpaper],
  [14, IconMobileArrowUpRight],
  [16, IconMobileArrowDown],
  [15, IconEditSquare],
  [18, IconCognition],
  [10, IconPrivacyTip],
  [12, IconSettings],
]

// Tiles that open here, above the tab bar. The others open through ActivityHost.
const SECTIONS = { 13: Lingo, 14: Share, 15: NewsletterSignUp, 16: InstallCTA, 18: Footer }

const INSTALL_ID = 16
const runsInstalled = window.matchMedia("(display-mode: standalone)").matches

const MoreScreen = () => {
  const activity = useAppStore((s) => s.activity)
  const setActivity = useAppStore((s) => s.setActivity)
  const setTourOpen = useAppStore((s) => s.setTourOpen)
  const appState = useAppStore()
  const privateState = usePrivateStore()

  const isAvailable = ({ conditions = [] }) =>
    conditions.every(({ state, value }) => (state in privateState ? privateState : appState)[state] === value)

  const tiles = TILES.map(([id, Icon]) => ({ ...activities.find((a) => a.id === id), Icon })).filter(
    (tile) => isAvailable(tile) && !(tile.id === INSTALL_ID && runsInstalled),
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
              onPointerDown={() => prefetchActivity(url)}
              onClick={() => setActivity(id)}>
              <Icon />
              <span>{title}</span>
            </button>
          ))}
          <button type='button' className='more__tile' onClick={() => setTourOpen(true)}>
            <IconView />
            <span>{strings.home.takeTour}</span>
          </button>
        </div>
      </section>
    </div>
  )
}

export default MoreScreen
