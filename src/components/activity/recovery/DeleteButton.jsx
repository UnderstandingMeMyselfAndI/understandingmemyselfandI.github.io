import { useState } from 'react'
import PropTypes from 'prop-types'
import Dialog from '@ui/dialog/Dialog'
import { RECOVERY_STRINGS } from '@data/dataRecovery'

/** Asks before it deletes. */
const DeleteButton = ({ title, onDelete }) => {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <button type='button' className='recovery__button' onClick={() => setAsking(true)}>
        {RECOVERY_STRINGS.delete}
      </button>
      {asking && (
        <Dialog
          show
          title={title}
          instruction={RECOVERY_STRINGS.deleteText}
          confirmLabel={RECOVERY_STRINGS.delete}
          onConfirm={onDelete}
          onCancel={() => setAsking(false)}
        />
      )}
    </>
  )
}

DeleteButton.propTypes = { title: PropTypes.string.isRequired, onDelete: PropTypes.func.isRequired }

export default DeleteButton
