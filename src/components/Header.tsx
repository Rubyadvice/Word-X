import { BarChart3, CircleHelp, Settings2 } from 'lucide-react'

export function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
}

export function Header({ onHelp, onStats, onSettings }: {
  onHelp: () => void
  onStats: () => void
  onSettings: () => void
}) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="wordmark"><BrandMark /><span>Word<span className="wordmark-x">-X</span></span></div>
        <nav className="flex items-center gap-1" aria-label="Game tools">
          <button className="icon-button" type="button" aria-label="How to play" title="How to play" onClick={onHelp}><CircleHelp size={19} /></button>
          <button className="icon-button" type="button" aria-label="Statistics" title="Statistics" onClick={onStats}><BarChart3 size={19} /></button>
          <button className="icon-button" type="button" aria-label="Settings" title="Settings" onClick={onSettings}><Settings2 size={19} /></button>
        </nav>
      </div>
    </header>
  )
}
