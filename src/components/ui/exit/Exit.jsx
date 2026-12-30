import ExitToAppOutlinedIcon from '@mui/icons-material/ExitToAppOutlined'
import useAppStore from '@store/useAppStore'
import { strings } from '@data/config'
import { HOME_IDS, MORE_ID, SOS_ID } from '@data/screens'
import { leaveNow } from '@utils/quickExit'
import './quickExit.scss'

// Screens with nothing in the top right corner. The others have their close button there.
const FREE_CORNER_IDS = [...HOME_IDS, MORE_ID, SOS_ID]

/** Always at the top right. One tap leaves Ummi. */
const Exit = () => {
  const activity = useAppStore((state) => state.activity)

  return (
    <button
      type='button'
      className={'quick-exit' + (FREE_CORNER_IDS.includes(activity) ? '' : ' quick-exit--beside-close')}
      aria-label={strings.quickExit.label}
      title={strings.quickExit.label}
      onClick={leaveNow}>
      <ExitToAppOutlinedIcon />
    </button>
  )
}

export default Exit
