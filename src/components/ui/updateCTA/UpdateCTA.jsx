import { useState } from 'react'
import ButtonUpdate from '@buttons/update/ButtonUpdate'
import { strings } from '@data/config'
import { installUpdate } from '@utils/appUpdate'
import './updateCTA.scss'

const UpdateCTA = () => {
  const [status, setStatus] = useState('idle')
  const busy = status === 'checking' || status === 'installing'

  return (
    <div className='update-cta'>
      <div role='status'>{strings.updates[status]}</div>
      <div>
        <ButtonUpdate
          handleUpdate={() => installUpdate(setStatus)}
          updating={busy}
          label={strings.updates.button}
        />
      </div>
    </div>
  )
}

export default UpdateCTA
