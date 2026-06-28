import Sun from './Sun'
import StatusPill from './StatusPill'
import { useClock } from '../hooks/useClock'
import { MoonIcon, SunIcon, GoogleIcon, SignOutIcon } from './icons'

export default function TopBar({ theme, onToggleTheme, alert, user, configured, onSignIn, onSignOut, onHelp }) {
  const { utc, date } = useClock()

  return (
    <header className="topbar">
      <div className="brand">
        <Sun size={42} state={alert} />
        <div className="brand-text">
          <span className="brand-name">AGNIDOOT</span>
          <span className="brand-sub">Aditya-L1 · Solar-Flare Early-Warning Console</span>
        </div>
      </div>

      <div className="topbar-spacer" />

      <div className="topbar-tools">
        <StatusPill state={alert} />

        <div className="clock" aria-label="India Standard Time">
          <b>{utc} IST</b>
          <span>{date}</span>
        </div>

        {/* Help button */}
        <button
          className="btn-help"
          onClick={onHelp}
          aria-label="How it works — help guide"
          title="How it works"
        >
          ?
        </button>

        <button
          className="btn btn-icon"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>

        {user ? (
          <button className="btn" onClick={onSignOut} title="Sign out">
            {user.photoURL ? (
              <img className="avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
            ) : null}
            <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.displayName || 'Signed in'}
            </span>
            <SignOutIcon />
          </button>
        ) : (
          <button className="btn" onClick={onSignIn} title={configured ? 'Sign in to sync your catalogue' : 'Configure Firebase to enable cloud sync'}>
            <GoogleIcon />
            <span>{configured ? 'Sign in' : 'Demo mode'}</span>
          </button>
        )}
      </div>
    </header>
  )
}
