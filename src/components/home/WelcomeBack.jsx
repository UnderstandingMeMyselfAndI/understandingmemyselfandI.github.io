import { useState } from "react"
import PropTypes from "prop-types"
import parse from "html-react-parser"
import DOMPurify from "dompurify"
import usePrivateStore from "@store/usePrivateStore"
import Logo from "@ui/logo/Logo"
import SeeTools from "./SeeTools"
import { strings } from "@data/config"

const returning = strings.activity.find((a) => a.name === "introduction").returning.content
const pick = (list) => list[Math.floor(Math.random() * list.length)]

const WelcomeBack = ({ onSeeTools, showToolsLink }) => {
  const hasSavedTools = usePrivateStore((s) => s.userToolIDs.length > 0)
  const [title] = useState(() => pick(returning.titles))
  const [message] = useState(() => pick(returning.contents))

  return (
    <section className='home__screen home__welcome home__welcome--back' id='welcome'>
      <Logo />
      <h1>{title}</h1>
      <p className='home__lead'>{parse(DOMPurify.sanitize(message))}</p>
      {showToolsLink && (
        <>
          <p className='home__hint'>{hasSavedTools ? strings.home.hintSaved : strings.home.hintNone}</p>
          <SeeTools onClick={onSeeTools} />
        </>
      )}
    </section>
  )
}

WelcomeBack.propTypes = {
  onSeeTools: PropTypes.func.isRequired,
  showToolsLink: PropTypes.bool,
}

export default WelcomeBack
