export const OPEN_SHORTCUTS_EVENT = 'open-keyboard-shortcuts'

/** Opens the shortcuts list from anywhere; the dialog itself lives in the header. */
export const openShortcuts = () => {
  globalThis.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT))
}
