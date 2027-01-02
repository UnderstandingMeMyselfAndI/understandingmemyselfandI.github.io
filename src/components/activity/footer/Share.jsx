import QRCode from '@ui/QRCode/QRCode.jsx'
import './footer.scss'

const Share = () => (
  <div className='activity activity-footer show'>
    <section className='qr' id='share'>
      <h3>
        <u className='yellow-ul'>Spread the love</u>
      </h3>
      <p>
        <b>
          {' '}
          <u>Share the app,</u> <br />
          <u>scan the QR Code</u>
        </b>
      </p>
      <QRCode label='' />
      <p>app.ummi.now</p>
    </section>
  </div>
)

export default Share
