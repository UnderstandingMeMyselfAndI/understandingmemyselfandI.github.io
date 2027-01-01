import IconInvertColors from "@icons/IconInvertColors"
import IconCognition from "@icons/IconCognition"
import IconCounters from "@icons/IconCounters"
import IconEditSquare from "@icons/IconEditSquare"
import IconFutureMe from "@icons/IconFutureMe"
import IconEventList from "@icons/IconEventList"
import IconGoodThings from "@icons/IconGoodThings"
import IconInformation from "@icons/IconInformation"
import IconLiquor from "@icons/IconLiquor"
import IconMobileArrowDown from "@icons/IconMobileArrowDown"
import IconPrivacyTip from "@icons/IconPrivacyTip"
import IconPuzzle from "@icons/IconPuzzle"
import IconQuiz from "@icons/IconQuiz"
import IconRewards from "@icons/IconRewards"
import IconSettings from "@icons/IconSettings"
import IconSlipPlan from "@icons/IconSlipPlan"
import IconThreeThings from "@icons/IconThreeThings"
import IconUrgeLog from "@icons/IconUrgeLog"
import IconWallpaper from "@icons/IconWallpaper"
import IconWave from "@icons/IconWave"
import IconWheel from "@icons/IconWheel"
import { activities } from "@data/config"
import {
  DAYS_ID,
  FUTURE_ME_ID,
  GOOD_THINGS_ID,
  PUZZLE_ID,
  SLIP_PLAN_ID,
  THEME_ID,
  THREE_THINGS_ID,
  URGE_LOG_ID,
  WAVE_ID,
  WINS_ID,
} from "@data/screens"

const withActivity = ([id, Icon]) => ({ ...activities.find((a) => a.id === id), Icon })

const MAIN_FEATURES = [
  [WAVE_ID, IconWave],
  [URGE_LOG_ID, IconUrgeLog],
  [SLIP_PLAN_ID, IconSlipPlan],
  [FUTURE_ME_ID, IconFutureMe],
  [GOOD_THINGS_ID, IconGoodThings],
  [THREE_THINGS_ID, IconThreeThings],
  [PUZZLE_ID, IconPuzzle],
  [21, IconEventList],
  [22, IconWheel],
  [5, IconLiquor],
  [13, IconInformation],
  [23, IconQuiz],
  [24, IconRewards],
  [6, IconWallpaper],
]

/** The buttons on More, in the order shown. Share is in the title bar instead. */
export const MORE_TILES = [
  ...MAIN_FEATURES,
  [16, IconMobileArrowDown],
  [15, IconEditSquare],
  [18, IconCognition],
  [10, IconPrivacyTip],
  [THEME_ID, IconInvertColors],
  [12, IconSettings],
].map(withActivity)

/** What people can add to SOS, besides tools and contacts. */
export const SOS_FEATURES = [[WINS_ID, IconRewards], [DAYS_ID, IconCounters], ...MAIN_FEATURES].map(withActivity)

/** False for a feature that was turned off in Settings. */
export const isAvailable = ({ conditions = [] }, appState, privateState) =>
  conditions.every(({ state, value }) => (state in privateState ? privateState : appState)[state] === value)
