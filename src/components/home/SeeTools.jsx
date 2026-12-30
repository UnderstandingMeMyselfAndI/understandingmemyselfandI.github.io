import PropTypes from "prop-types"
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown"
import { strings } from "@data/config"

const SeeTools = ({ onClick }) => (
  <button type='button' className='home__see-tools' onClick={onClick}>
    {strings.home.seeTools}
    <KeyboardArrowDownIcon aria-hidden='true' />
  </button>
)

SeeTools.propTypes = { onClick: PropTypes.func.isRequired }

export default SeeTools
