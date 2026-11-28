import { Contrast, Moon, Sun } from 'lucide-react'
import type { Settings, Theme } from '../types/game'
import { Modal } from './Modal'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'contrast', label: 'High contrast', icon: Contrast },
] satisfies Array<{ value: Theme; label: string; icon: typeof Sun }>

export function SettingsModal({ settings, onChange, onClose }: {
  settings: Settings
  onChange: (settings: Settings) => void
  onClose: () => void
}) {
  return (
    <Modal title="Settings" onClose={onClose}>
      <fieldset className="theme-picker">
        <legend>Theme</legend>
        <div className="theme-options">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <label key={value} className="theme-option">
              <input type="radio" name="theme" value={value} checked={settings.theme === value}
                onChange={() => onChange({ ...settings, theme: value })} />
              <span><Icon size={18} aria-hidden="true" />{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="setting-row">
        <span><strong>Hard mode</strong><small>Reuse all revealed hints in every new guess.</small></span>
        <input type="checkbox" role="switch" checked={settings.hardMode}
          onChange={(event) => onChange({ ...settings, hardMode: event.target.checked })} />
      </label>
      <label className="setting-row">
        <span><strong>Strict dictionary check</strong><small>Check unfamiliar words online when available.</small></span>
        <input type="checkbox" role="switch" checked={settings.strictDictionary}
          onChange={(event) => onChange({ ...settings, strictDictionary: event.target.checked })} />
      </label>
    </Modal>
  )
}
