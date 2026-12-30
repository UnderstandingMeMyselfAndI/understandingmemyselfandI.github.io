import PropTypes from "prop-types"
import parse from "html-react-parser"
import DOMPurify from "dompurify"
import usePrivateStore from "@store/usePrivateStore"
import { strings } from "@data/config.js"
import "./toolViews.scss"

const text = strings.home.views

/** Switches between saved and all tools, and lets people open the app on their own. */
const ToolViews = ({ showingMine }) => {
  const savedCount = usePrivateStore((s) => s.userToolIDs.length)
  const myToolsHome = usePrivateStore((s) => s.myToolsHome)
  const setMyToolsHome = usePrivateStore((s) => s.setMyToolsHome)
  const setFilterTools = usePrivateStore((s) => s.setFilterTools)

  if (savedCount === 0) return <p className='tools__views tools__views-empty'>{text.empty}</p>

  return (
    <div className='tools__views'>
      <div className='tools__switch' role='group' aria-label={text.label}>
        <button type='button' aria-pressed={showingMine} onClick={() => setFilterTools(true)}>
          {text.mine} ({savedCount})
        </button>
        <button type='button' aria-pressed={!showingMine} onClick={() => setFilterTools(false)}>
          {text.all}
        </button>
      </div>
      {showingMine && (
        <label className='tools__open-on-mine'>
          <input type='checkbox' checked={myToolsHome} onChange={(e) => setMyToolsHome(e.target.checked)} />
          <span>{parse(DOMPurify.sanitize(text.openOnMine))}</span>
        </label>
      )}
    </div>
  )
}

ToolViews.propTypes = { showingMine: PropTypes.bool }

export default ToolViews
