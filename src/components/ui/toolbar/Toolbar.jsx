import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import useSmallWinsStore from "@store/useSmallWinsStore"
import { prefetchActivity } from "@activity/activityLoaders"
import { strings } from "@data/config"
import { DAYS_ID, HOME_IDS, MORE_ID, MORE_IDS, SOS_ID, TAB_BAR_IDS, TOOLS_ID, WINS_ID } from "@data/screens"
import ToolbarBtn from "./ToolbarBtn"
import IconTools from "@icons/IconTools"
import IconRewards from "@icons/IconRewards"
import IconCounters from "@icons/IconCounters"
import IconCautionCircle from "@icons/IconCautionCircle"
import IconWidgets from "@icons/IconWidgets"
import "./toolbar.scss"

const TABS = [
  { id: TOOLS_ID, ids: HOME_IDS, label: strings.home.tabs.tools, Icon: IconTools },
  { id: WINS_ID, ids: [WINS_ID], label: strings.home.tabs.wins, Icon: IconRewards, url: "book-of-small-wins" },
  { id: SOS_ID, ids: [SOS_ID], label: strings.home.tabs.sos, Icon: IconCautionCircle },
  { id: DAYS_ID, ids: [DAYS_ID], label: strings.home.tabs.days, Icon: IconCounters, url: "days-counter" },
  { id: MORE_ID, ids: MORE_IDS, label: strings.home.tabs.more, Icon: IconWidgets },
]

const SCREEN_ANCHORS = { [MORE_ID]: "more", [SOS_ID]: "sos" }

const Toolbar = () => {
  const activity = useAppStore((s) => s.activity)
  const setActivity = useAppStore((s) => s.setActivity)
  const daysCounterEnabled = usePrivateStore((s) => s.daysCounterEnabled)

  if (!TAB_BAR_IDS.includes(activity)) return null

  const handleClick = (id) => async () => {
    // Same as closing the book: keep an unfinished win.
    if (activity === WINS_ID && id !== WINS_ID) {
      try {
        await useSmallWinsStore.getState().closeSession()
      } catch (err) {
        console.error("[tab bar] could not save the open win:", err)
        return
      }
    }
    if (id === activity || (id === TOOLS_ID && HOME_IDS.includes(activity))) {
      document.getElementById(SCREEN_ANCHORS[id] ?? "the-tools")?.scrollIntoView({ behavior: "smooth" })
    }
    setActivity(id)
  }

  return (
    <nav className='toolbar' aria-label={strings.home.tabs.label}>
      <div className='toolbar__inner'>
        {TABS.filter(({ id }) => id !== DAYS_ID || daysCounterEnabled).map(({ id, ids, label, Icon, url }) => (
          <ToolbarBtn
            key={id}
            id={id}
            icon={<Icon />}
            label={label}
            active={ids.includes(activity)}
            onPointerDown={() => url && prefetchActivity(url)}
            onClick={handleClick(id)}
          />
        ))}
      </div>
    </nav>
  )
}

export default Toolbar
