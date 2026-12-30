import { useState } from "react"
import { createPortal } from "react-dom"
import Modal from "@ui/modal/Modal"
import { strings } from "@data/config"
import { HELP_LINKS, URGENT_LINKS } from "@data/helpLinks"
import HelpLinks from "./HelpLinks"
import "./sos.scss"

const text = strings.sos

/** Public help on the lock screen. It never shows the person's own contacts or tools. */
const LockedHelp = () => {
  const [open, setOpen] = useState(() => window.location.pathname === "/sos")

  return (
    <>
      <button type='button' className='sos__btn sos__btn--main' onClick={() => setOpen(true)}>
        {text.locked.open}
      </button>
      {open && createPortal(
        <Modal
          title={text.title}
          showCancel
          cancelLabel={text.locked.back}
          onCancel={() => setOpen(false)}
          classes={["locked-help"]}>
          <p className='sos__intro'>{text.locked.intro}</p>
          <HelpLinks links={URGENT_LINKS} urgent />
          <HelpLinks links={HELP_LINKS} />
        </Modal>,
        document.getElementById("root"),
      )}
    </>
  )
}

export default LockedHelp
