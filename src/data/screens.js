// Which activity ids share one screen. Everything else is a full-screen activity
// that opens over them through ActivityHost.
export const TOOLS_ID = 1
export const DAYS_ID = 2
export const TOOL_DETAIL_ID = 17
export const WINS_ID = 25
export const MORE_ID = 26
export const SOS_ID = 27
export const SHARE_ID = 14
export const THEME_ID = 28
export const WAVE_ID = 29
export const URGE_LOG_ID = 30
export const SLIP_PLAN_ID = 31
export const FUTURE_ME_ID = 32
export const GOOD_THINGS_ID = 33
export const THREE_THINGS_ID = 34
export const PUZZLE_ID = 35

// Home, introduction, tools and header.
export const HOME_IDS = [-1, 0, TOOLS_ID, 19]

// More, and what opens from it above the tab bar.
export const MORE_IDS = [MORE_ID, 13, SHARE_ID, 15, 16, 18, 20, THEME_ID]

export const TAB_BAR_IDS = [...HOME_IDS, ...MORE_IDS, DAYS_ID, WINS_ID, SOS_ID]

// The tour of the whole app. The other tours are named by the id of their feature.
export const QUICK_TOUR = "quick"

// Page loads that still get the full welcome.
export const EARLY_VISITS = 3
