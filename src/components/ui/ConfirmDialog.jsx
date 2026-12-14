import Modal from './Modal'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onConfirm, onClose, busy = false, confirmDisabled = false, children }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={() => { if (!busy) onClose() }}
      closeDisabled={busy}
      size={440}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={() => { if (!busy && !confirmDisabled) onConfirm() }} disabled={busy || confirmDisabled}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div aria-busy={busy}>
        <p className="muted">{message}</p>
        {children}
      </div>
    </Modal>
  )
}
