import usePrivateStore from "@store/usePrivateStore"
import { strings } from "@data/config"
import { HELP_LINKS, URGENT_LINKS } from "@data/helpLinks"
import HelpLinks from "./HelpLinks"
import Contacts from "./Contacts"
import Shortcuts from "./Shortcuts"
import "./sos.scss"

const text = strings.sos

const SosScreen = () => {
  const settingsReady = usePrivateStore((s) => s.hydrated)

  return (
    <div className='sos' id='sos'>
      <h1>{text.title}</h1>
      {/* Saving before the saved choices are loaded would replace them. */}
      {settingsReady && <Shortcuts />}

      <section className='sos__section' aria-labelledby='sos-urgent'>
        <h2 id='sos-urgent'>{text.urgent}</h2>
        <p className='sos__intro'>{text.intro}</p>
        <HelpLinks links={URGENT_LINKS} urgent />
      </section>

      {settingsReady && <Contacts />}

      <section className='sos__section' aria-labelledby='sos-more'>
        <h2 id='sos-more'>{text.moreHelp}</h2>
        <HelpLinks links={HELP_LINKS} />
        <p className='sos__hint'>{text.linksNote}</p>
      </section>
    </div>
  )
}

export default SosScreen
