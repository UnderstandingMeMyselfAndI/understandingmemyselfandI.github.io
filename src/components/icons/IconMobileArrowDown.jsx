import './icon.scss'
const IconMobileArrowDown = ({ className = '' }) => {
  return (
    <div className={'icon icon-mobile-arrow-down ' + className}>
      <div>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" height="48px" width="48px" fill="#e3e3e3"><path d="M13.78,45.8q-1.48,0-2.51-1.03t-1.03-2.51V5.73q0-1.41 1.05-2.47T13.78,2.2H34.21q1.44,0 2.49,1.03t1.04,2.51v7.02q0.84,0.12 1.45,0.8t0.61,1.53V18.6q0,0.91-0.61,1.59t-1.45,0.8V42.27q0,1.48-1.04,2.51T34.21,45.8H13.78Zm-0.05-2.92H34.21q0.27,0 0.44-0.17t0.17-0.44V5.68q0-0.27-0.17-0.44T34.21,5.07H13.73q-0.27,0-0.44,0.17T13.12,5.68V42.27q0,0.27 0.17,0.44t0.44,0.17Zm-0.62,0q0,0 0-0.17t0-0.44V5.68q0-0.27 0-0.44t0-0.17q0,0 0,0.17t0,0.44V42.27q0,0.27 0,0.44t0,0.17ZM24,31.94l7.68-7.68l-2.1-2.08l-4.1,4.17v-9.7H22.57v9.7l-4.1-4.17l-2.08,2.08L24,31.94Z"/></svg>
      </div>
    </div>
  )
}
export default IconMobileArrowDown
