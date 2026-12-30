// Which activity ids share one screen. Everything else is a full-screen activity
// that opens over them through ActivityHost.
export const TOOLS_ID = 1
export const DAYS_ID = 2
export const WINS_ID = 25
export const MORE_ID = 26

// Home, introduction, tools and header.
export const HOME_IDS = [-1, 0, TOOLS_ID, 19]

// More, and the sections inside it that have their own address.
export const MORE_IDS = [MORE_ID, 13, 14, 15, 16, 18, 20]

export const TAB_BAR_IDS = [...HOME_IDS, ...MORE_IDS, DAYS_ID, WINS_ID]

// Page loads that still get the full welcome.
export const EARLY_VISITS = 3
