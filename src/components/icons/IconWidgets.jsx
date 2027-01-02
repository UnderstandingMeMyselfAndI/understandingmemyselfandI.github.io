import './icon.scss'
import './iconAndroid.scss'
const IconWidgets = ({ className = '' }) => {
  return (
    <div className={'icon icon-widgets' + className}>
      <div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" height="48px" width="48px" fill="#e3e3e3"><path d="M33.58,24.86l-10.4-10.4l10.4-10.4l10.4,10.4l-10.4,10.4ZM6.27,21.37V6.65h14.7V21.37H6.27ZM26.68,41.73V27.08H41.35V41.73H26.68Zm-20.42,0V27.03h14.7v14.7H6.27ZM9.18,18.45h8.86V9.57H9.18v8.88Zm24.53,2.41l6.27-6.27L33.71,8.3l-6.29,6.29l6.29,6.27ZM29.6,38.82h8.83V30H29.6v8.81Zm-20.42,0h8.86V29.95H9.18v8.86Zm8.86-20.37Zm9.38-3.86ZM18.05,29.95ZM29.6,30Z"/></svg>
      </div>
    </div>
  )
}
export default IconWidgets
