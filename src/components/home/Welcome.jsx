import PropTypes from "prop-types"
import useAppStore from "@store/useAppStore"
import SeeTools from "./SeeTools"
import { strings } from "@data/config"
import { QUICK_TOUR } from "@data/screens"

const Welcome = ({ onSeeTools, showToolsLink }) => {
  const setTour = useAppStore((s) => s.setTour)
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
          <button type='button' className='btn' onClick={() => setTour(QUICK_TOUR)}>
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
