import { useEffect, useRef } from 'react'
import useAppStore from '@store/useAppStore'
import PropTypes from 'prop-types'
import { activities } from '@data/config.js'
import './activity-group.scss'

const display = (activity) => {
  const ids = [-1, 13]
  return ids.includes(activity)
}

const ActivityGroup = ({ children }) => {
  const componentName = 'activity-group'
  const id = -1

  const activity = useAppStore((s) => s.activity)
  const anchorID = activities.find((data) => {
    if (data.id === activity) return data.anchorID
  })

  if (!display(activity)) return

  return (
    <div id={componentName} className={`activity-${componentName}`}>
      {children}
    </div>
  )
}
ActivityGroup.propTypes = {
  children: PropTypes.node,
}

export default ActivityGroup
