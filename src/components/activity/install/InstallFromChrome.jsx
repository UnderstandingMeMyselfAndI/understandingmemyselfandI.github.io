import { useState } from "react"
import { strings } from "@data/config"
import { chromeLink } from "@utils/samsungInternet"

const { cta } = strings.activity.find(({ url }) => url === "install")
const { samsung } = cta

/** For Samsung Internet, where installing brings up a security warning. Sends people to Chrome instead. */
const InstallFromChrome = () => {
  const [copied, setCopied] = useState(null)
  const address = `${window.location.origin}/install`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className='install'>
      <p>{cta.text}</p>
      <div className='install__privacy'>
        <h2>{samsung.title}</h2>
        <p>{samsung.warning}</p>
        <p>{samsung.startsEmpty}</p>
      </div>
      <div className='install__privacy'>
        <h2>{cta.privacyTitle}</h2>
        <p>{cta.privacy}</p>
      </div>

      <a className='btn install__button' href={chromeLink(address)}>
        {samsung.open}
      </a>
      <p>{samsung.noChrome}</p>
      <p className='install__address'>{address}</p>
      <button type='button' className='install__copy' onClick={copy}>
        {samsung.copy}
      </button>
      <p role='status'>{copied === null ? "" : copied ? samsung.copied : samsung.copyFailed}</p>
      <p>{samsung.stay}</p>
    </div>
  )
}

export default InstallFromChrome
