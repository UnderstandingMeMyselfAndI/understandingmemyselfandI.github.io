import PropTypes from "prop-types"
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined"
import useAppStore from "@store/useAppStore"
import { strings } from "@data/config"
import { FEATURE_TOURS } from "@data/featureTours"
import "./tourBtn.scss"

/** The tour icon in a feature's title bar. Shows nothing for a feature that has no tour. */
const TourBtn = ({ id }) => {
  const setTour = useAppStore((s) => s.setTour)
  const { open } = strings.home.tour

  if (!FEATURE_TOURS[id]) return null

  return (
    <button type='button' className='tour-btn' aria-label={open} title={open} onClick={() => setTour(id)}>
      <ExploreOutlinedIcon />
    </button>
  )
}

TourBtn.propTypes = { id: PropTypes.number.isRequired }

export default TourBtn
