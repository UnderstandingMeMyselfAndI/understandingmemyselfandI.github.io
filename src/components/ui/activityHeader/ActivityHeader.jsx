import PropTypes from "prop-types"
import { activities } from "@data/config"
import useAppStore from "@store/useAppStore"
import CloseBtn from "@buttons/close/CloseBtn"
import TourBtn from "@buttons/tour/TourBtn"
import "./activityHeader.scss"

// Titles longer than this take two lines on a phone.
const ONE_LINE_CHARS = 14

/**
 * The title bar of every main feature: title on the left, close button on the right.
 * Make it a direct child of the feature's `.activity` element, and give that element the
 * class `activity--titled` so that its content starts below the bar.
 * `children` are extra buttons, shown just before the close button.
 */
const ActivityHeader = ({ id, onClose, headingId, children }) => {
  const quickExitEnabled = useAppStore((s) => s.quickExitEnabled)

  const title = activities.find((activity) => activity.id === id)?.title
  const isLong = title?.length > ONE_LINE_CHARS

  return (
    <header className={"activity-header" + (isLong ? " activity-header--long" : "")}>
      <h1 className='activity-header__title' id={headingId}>
        {title}
      </h1>
      <TourBtn id={id} />
      {children}
      {quickExitEnabled && <span className='activity-header__quick-exit-space' />}
      <CloseBtn onClick={onClose} />
    </header>
  )
}

ActivityHeader.propTypes = {
  id: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  headingId: PropTypes.string,
  children: PropTypes.node,
}

export default ActivityHeader
