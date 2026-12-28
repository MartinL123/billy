import { useEffect } from 'react'
import { isNative } from '../../native'
import { FlairNative } from '../../native/flair'

/**
 * T-136 : l’enregistrement automatique des balades n’a plus de réglage à l’écran. S’il avait été allumé dans l’app iOS,
 * on l’éteint : Flair ne suit jamais une position sans que cela se voie. Les tracés déjà pris restent proposés.
 */
export function AutoWalkOff() {
  useEffect(() => {
    if (!isNative()) return
    FlairNative.autoWalkConfig()
      .then((config) => (config.enabled ? FlairNative.setAutoWalk({ enabled: false, homes: config.homes }) : undefined))
      .catch(() => undefined)
  }, [])
  return null
}
