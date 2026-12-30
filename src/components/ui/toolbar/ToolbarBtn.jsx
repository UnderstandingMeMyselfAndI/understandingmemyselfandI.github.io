import PropTypes from "prop-types"
import "./toolbarBtn.scss"

const ToolbarBtn = ({ icon, label, active = false, onClick, onPointerDown }) => (
  <button
    type='button'
    className={"toolbarBtn" + (active ? " active" : "")}
    aria-current={active ? "page" : undefined}
    onPointerDown={onPointerDown}
    onClick={onClick}>
    <span className='toolbarBtn__icon'>{icon}</span>
    {label}
  </button>
)

ToolbarBtn.propTypes = {
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
  active: PropTypes.bool,
  onClick: PropTypes.func.isRequired,
  onPointerDown: PropTypes.func,
}

export default ToolbarBtn
