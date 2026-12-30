import './icon.scss'
const IconShare = ({ className = '' }) => {
  return (
    <div className={'icon icon-share ' + className}>
      <div>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="48px" width="48px" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="18" cy="5" r="2.75" />
          <circle cx="6" cy="12" r="2.75" />
          <circle cx="18" cy="19" r="2.75" />
          <path d="M8.4 10.6L15.6 6.4M8.4 13.4L15.6 17.6" />
        </svg>
      </div>
    </div>
  )
}
export default IconShare
