import { CircleAlert, Info } from 'lucide-react'

export function Toast({ message, invalid, id }: { message: string; invalid: boolean; id: number }) {
  const Icon = invalid ? CircleAlert : Info
  return (
    <div className="toast-zone" role="status" aria-atomic="true">
      {message && <div key={id} className="toast"><Icon size={16} aria-hidden="true" />{message}</div>}
    </div>
  )
}
