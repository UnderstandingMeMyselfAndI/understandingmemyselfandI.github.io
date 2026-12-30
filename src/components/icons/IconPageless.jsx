import './icon.scss'
import './iconAndroid.scss'
const IconPageless = ({ className = '' }) => {
  return (
    <div className={'icon icon-pageless' + className}>
      <div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" height="48px" width="48px" fill="#e3e3e3"><path d="M20.02,43.8H5.73q-1.48,0-2.51-1.03T2.2,40.27V27.98H5.12V40.27q0,0.27 0.17,0.44t0.44,0.17H20.02V43.8Zm7.96,0V40.88H42.27q0.27,0 0.44-0.17t0.17-0.44V27.98H45.8V40.27q0,1.48-1.03,2.51T42.27,43.8H27.98ZM2.2,20.04V7.73q0-1.48 1.03-2.51T5.73,4.2H20.02V7.12H5.73q-0.27,0-0.44,0.17T5.12,7.73v12.3H2.2Zm40.68,0V7.73q0-0.27-0.17-0.44T42.27,7.12H27.98V4.2H42.27q1.48,0 2.51,1.03T45.8,7.73v12.3H42.88Z"/></svg>
      </div>
    </div>
  )
}
export default IconPageless
