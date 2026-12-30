import PropTypes from "prop-types"
import { strings } from "@data/config"
import "./sos.scss"

/** Links to public help. Needs no personal data, so it can also be shown while the app is locked. */
const HelpLinks = ({ links, urgent = false }) => (
  <ul className={"help-links" + (urgent ? " help-links--urgent" : "")}>
    {links.map(({ id, title, text, source, url }) => (
      <li key={id}>
        <a href={url} target='_blank' rel='noopener noreferrer'>
          <strong>{title}</strong>
          <span>{text}</span>
          <small>
            {strings.sos.opens} {source}
          </small>
        </a>
      </li>
    ))}
  </ul>
)

HelpLinks.propTypes = {
  links: PropTypes.arrayOf(PropTypes.object).isRequired,
  urgent: PropTypes.bool,
}

export default HelpLinks
