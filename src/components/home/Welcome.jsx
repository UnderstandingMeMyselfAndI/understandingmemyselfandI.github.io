import PropTypes from "prop-types"
import useAppStore from "@store/useAppStore"
import SeeTools from "./SeeTools"
import { strings } from "@data/config"

const Welcome = ({ onSeeTools, showToolsLink }) => {
  const setTourOpen = useAppStore((s) => s.setTourOpen)
  const { title, intro, points } = strings.home.welcome

  return (
    <section className='home__screen home__welcome' id='welcome'>
      <h1>{title}</h1>
      <p className='home__lead'>{intro}</p>
      <ul className='home__points'>
        {points.map((point) => (
          <li key={point.title}>
            <strong>{point.title}</strong>
            <span>{point.text}</span>
          </li>
        ))}
      </ul>
      {showToolsLink && (
        <>
          <button type='button' className='btn' onClick={() => setTourOpen(true)}>
            {strings.home.takeTour}
          </button>
          <SeeTools onClick={onSeeTools} />
        </>
      )}
    </section>
  )
}

Welcome.propTypes = {
  onSeeTools: PropTypes.func.isRequired,
  showToolsLink: PropTypes.bool,
}

export default Welcome
