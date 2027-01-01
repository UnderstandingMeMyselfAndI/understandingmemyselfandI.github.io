import { UNITS_STRINGS } from '@data/dataUnits'

const { about, aboutText } = UNITS_STRINGS.day

const AboutUnits = () => (
  <details className='units__about'>
    <summary>{about}</summary>
    {aboutText.map((text) => (
      <p key={text}>{text}</p>
    ))}
  </details>
)

export default AboutUnits
