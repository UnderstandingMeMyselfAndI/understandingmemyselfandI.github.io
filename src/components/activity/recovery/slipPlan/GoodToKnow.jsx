import { RECOVERY_STRINGS } from '@data/dataRecovery'

const TEXT = RECOVERY_STRINGS.slip

/** Plain facts about the risks around a slip. Information only, so never word these as instructions. */
const GoodToKnow = () => (
  <section className='recovery__card' aria-labelledby='slip-know'>
    <h2 id='slip-know'>{TEXT.knowTitle}</h2>
    {TEXT.know.map((text) => (
      <p key={text}>{text}</p>
    ))}
  </section>
)

export default GoodToKnow
