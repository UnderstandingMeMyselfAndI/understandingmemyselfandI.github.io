export const PLAN_FIELDS = ['people', 'safe', 'firstHour', 'words']

export const hasPlan = (plan) => PLAN_FIELDS.some((field) => plan?.[field]?.trim())
