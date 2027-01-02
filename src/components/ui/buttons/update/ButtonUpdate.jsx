import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined'
import './styles.css'
import PropTypes from 'prop-types'
const ButtonUpdate = ({ handleUpdate, updating, label }) => {
  return (
    <button
      onClick={handleUpdate}
      disabled={updating}
      className={'update-btn btn' + (updating ? ' updating' : '')}
      aria-label={'Update App'}
    >
      <RefreshOutlinedIcon className={updating ? 'spin' : ''} />
      <div>{label}</div>
    </button>
  )
}
ButtonUpdate.propTypes = {
  label: PropTypes.string,
  handleUpdate: PropTypes.func,
  updating: PropTypes.bool,
}
export default ButtonUpdate
