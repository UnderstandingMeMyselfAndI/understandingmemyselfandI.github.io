import { useThemeStore } from '@store/useThemeStore'
import { THEMES } from '@components/theme/applyTheme'
import { strings } from '@data/config'
import './themePicker.scss'

const ThemePicker = () => {
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)

  return (
    <fieldset className='theme-picker'>
      <legend>{strings.themes.title}</legend>
      <div className='theme-picker__options'>
        {THEMES.map((name) => (
          <label className='theme-picker__option' key={name}>
            <input type='radio' name='theme' value={name} checked={theme === name} onChange={() => setTheme(name)} />
            <span className={`theme-picker__sample theme-picker__sample--${name}`} aria-hidden='true'>
              <span />
              <span />
              <span />
            </span>
            <span className='theme-picker__name'>{strings.themes.names[name]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default ThemePicker
