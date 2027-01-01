import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import { prefetchActivity } from "@activity/activityLoaders"
import { strings } from "@data/config"
import { MORE_ID, QUICK_TOUR, SHARE_ID, THEME_ID } from "@data/screens"
import Lingo from "@activity/lingo/Lingo"
import NewsletterSignUp from "@activity/newsletterSignup/NewsletterSignUp"
import InstallCTA from "@activity/install/InstallCTA"
import Footer from "@activity/footer/Footer"
import Share from "@activity/footer/Share"
import ActivityHeader from "@ui/activityHeader/ActivityHeader"
import { runsInstalled } from "@utils/displayMode"
import IconLock from "@icons/IconLock"
import IconShare from "@icons/IconShare"
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined"
import ThemePicker from "@ui/themePicker/ThemePicker"
import { MORE_TILES, isAvailable } from "./features"
import "./moreScreen.scss"

// What opens here, above the tab bar. The other tiles open through ActivityHost.
const SECTIONS = { 13: Lingo, [SHARE_ID]: Share, 15: NewsletterSignUp, 16: InstallCTA, 18: Footer, [THEME_ID]: ThemePicker }

const INSTALL_ID = 16

const MoreScreen = () => {
  const activity = useAppStore((s) => s.activity)
  const setActivity = useAppStore((s) => s.setActivity)
  const setTour = useAppStore((s) => s.setTour)
  const requestPasscodeDialog = useAppStore((s) => s.requestPasscodeDialog)
  const quickExitEnabled = useAppStore((s) => s.quickExitEnabled)
  const appState = useAppStore()
  const privateState = usePrivateStore()

  const tiles = MORE_TILES.filter(
    (tile) => isAvailable(tile, appState, privateState) && !(tile.id === INSTALL_ID && runsInstalled()),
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
        <div className='more__title-bar'>
          <h1>{strings.home.more.title}</h1>
          <button
            type='button'
            className='more__share'
            aria-label={strings.home.more.share}
            title={strings.home.more.share}
            onClick={() => setActivity(SHARE_ID)}>
            <IconShare />
          </button>
          {quickExitEnabled && <span className='more__quick-exit-space' />}
        </div>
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
          <button type='button' className='more__tile' data-activity='tour' onClick={() => setTour(QUICK_TOUR)}>
            <ExploreOutlinedIcon className='more__tour-icon' />
            <span>{strings.home.takeTour}</span>
          </button>
        </div>
      </section>
    </div>
  )
}

export default MoreScreen
