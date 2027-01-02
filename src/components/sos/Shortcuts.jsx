import { useState } from "react"
import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import data from "@data/tools"
import { strings } from "@data/config"
import { TOOL_DETAIL_ID } from "@data/screens"
import { SOS_FEATURES, isAvailable } from "@components/home/features"

const text = strings.sos.shortcuts
const TOOLS = data.tools.nodes

/** The tools and features someone chose for SOS, and the list to choose them from. */
const Shortcuts = () => {
  const [choosing, setChoosing] = useState(false)
  const appState = useAppStore()
  const privateState = usePrivateStore()
  const { setActivity, setAcronymID } = appState
  const { sosToolIDs, sosFeatureIDs, toggleSosTool, toggleSosFeature } = privateState

  const features = SOS_FEATURES.filter((feature) => isAvailable(feature, appState, privateState))
  const chosenTools = TOOLS.filter(({ id }) => sosToolIDs.includes(id))
  const chosenFeatures = features.filter(({ id }) => sosFeatureIDs.includes(id))
  const isEmpty = chosenTools.length + chosenFeatures.length === 0

  const openTool = (id) => {
    setAcronymID(id)
    setActivity(TOOL_DETAIL_ID)
  }

  const renderChoices = (title, items, chosenIDs, toggle) => (
    <fieldset className='sos__choices'>
      <legend>{title}</legend>
      {items.map(({ id, title: label }) => (
        <label key={id}>
          <input type='checkbox' checked={chosenIDs.includes(id)} onChange={() => toggle(id)} />
          {label}
        </label>
      ))}
    </fieldset>
  )

  return (
    <section className='sos__section' aria-labelledby='sos-shortcuts'>
      <h2 id='sos-shortcuts'>{text.title}</h2>

      {choosing ? (
        <>
          {renderChoices(text.tools, TOOLS, sosToolIDs, toggleSosTool)}
          {renderChoices(text.features, features, sosFeatureIDs, toggleSosFeature)}
        </>
      ) : (
        <>
          {isEmpty && <p className='sos__hint'>{text.empty}</p>}
          <div className='sos__shortcuts'>
            {chosenTools.map(({ id, title }) => (
              <button type='button' key={`tool-${id}`} onClick={() => openTool(id)}>
                {title}
              </button>
            ))}
            {chosenFeatures.map(({ id, title, Icon }) => (
              <button type='button' key={`feature-${id}`} onClick={() => setActivity(id)}>
                <Icon />
                {title}
              </button>
            ))}
          </div>
        </>
      )}

      <button
        type='button'
        className={"sos__btn" + (choosing ? " sos__btn--main sos__btn--sticky" : "")}
        onClick={() => setChoosing(!choosing)}>
        {choosing ? text.done : text.choose}
      </button>
    </section>
  )
}

export default Shortcuts
