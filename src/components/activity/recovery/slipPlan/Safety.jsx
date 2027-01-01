import { RECOVERY_STRINGS } from '@data/dataRecovery'

const TEXT = RECOVERY_STRINGS.slip

/** The risks that can kill. Shown in full, never folded away. */
const Safety = () => (
  <section className='slip__safety' aria-labelledby='slip-safety'>
    <h2 id='slip-safety'>{TEXT.safetyTitle}</h2>
    <ul>
      {TEXT.safety.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
    <p>{TEXT.naloxone}</p>
    <p>{TEXT.notAdvice}</p>
  </section>
)

export default Safety
