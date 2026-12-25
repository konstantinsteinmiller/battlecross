/**
 * The sculpted cast (#300; owner, 2026-12-25: "wire all ready low-poly sculpted models into the game under the
 * VITE_APP_HD_MODELS=true flag, but we will probably keep them for good"). Off: the drawn cast, and neither the models nor the code
 * that reads them is ever fetched.
 *
 * DEV: `?sculpt=0` / `?sculpt=1` in the address wins over the flag, to compare both casts.
 */
export const HD_MODELS = import.meta.env.VITE_APP_HD_MODELS === 'true'

export const hdModels = (): boolean => {
  const arm = import.meta.env.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('sculpt') : null
  return arm ? arm === '1' : HD_MODELS
}
