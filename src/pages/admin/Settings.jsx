import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Save } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { supabase } from '../../lib/supabase'
import ThemeToggle from '../../components/ui/ThemeToggle'

export default function Settings() {
  const { autoCollapse, setAutoCollapse } = useOutletContext()
  const { user } = useAuth()
  const { toast } = useToast()

  const [account, setAccount] = useState({ next: '', confirm: '' })
  const [accountError, setAccountError] = useState('')
  const [savingAccount, setSavingAccount] = useState(false)

  const setA = (key) => (e) => setAccount((f) => ({ ...f, [key]: e.target.value }))

  const saveAccount = async (e) => {
    e.preventDefault()
    setAccountError('')
    if (account.next.length < 6) return setAccountError('New password must be at least 6 characters.')
    if (account.next !== account.confirm) return setAccountError('New passwords do not match.')
    setSavingAccount(true)
    const { error } = await supabase.auth.updateUser({ password: account.next })
    setSavingAccount(false)
    if (error) return setAccountError(error.message)
    setAccount({ next: '', confirm: '' })
    toast('Password updated', 'success')
    return undefined
  }

  return (
    <>
      <header className="admin-header">
        <div>
          <h1>Settings</h1>
          <p>Your appearance preferences and admin account.</p>
        </div>
      </header>

      <section className="card card-pad sidebar-preferences">
        <h3 style={{ fontSize: 16 }}>Appearance</h3>
        <div className="sidebar-preference mt-4">
          <span>Light / dark mode</span>
          <ThemeToggle showLabel />
        </div>
        <label className="sidebar-preference mt-4">
          <span>Auto-collapse sidebar</span>
          <input type="checkbox" role="switch" checked={autoCollapse} onChange={(e) => setAutoCollapse(e.target.checked)} />
        </label>
      </section>

      <form className="card card-pad" style={{ maxWidth: 560 }} onSubmit={saveAccount}>
        <h3 style={{ fontSize: 16 }}>Admin account</h3>
        <p className="muted small mt-2">Signed in as <strong>{user?.email}</strong></p>
        <div className="form-grid mt-4">
          <div className="field"><label>New password</label><input className="input" type="password" value={account.next} onChange={setA('next')} autoComplete="new-password" /></div>
          <div className="field"><label>Confirm new password</label><input className="input" type="password" value={account.confirm} onChange={setA('confirm')} autoComplete="new-password" /></div>
        </div>
        {accountError && <span className="form-error mt-2" style={{ display: 'block' }}>{accountError}</span>}
        <button type="submit" className="btn btn-gold mt-6" disabled={savingAccount}><Save size={16} /> {savingAccount ? 'Updating...' : 'Update password'}</button>
      </form>
    </>
  )
}
