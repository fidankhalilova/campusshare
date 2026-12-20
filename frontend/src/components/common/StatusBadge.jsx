import { STATUS_LABELS } from '../../utils/statuses'

const COLOURS = {
  pending: '#92400e',
  confirmed: '#1d4ed8',
  in_progress: '#6d28d9',
  completed: '#15803d',
  rejected: '#b91c1c',
  withdrawn: '#4b5563',
  cancelled: '#4b5563',
}

export default function StatusBadge({ status }) {
  const style = {
    background: COLOURS[status],
    color: 'white',
    padding: '2px 10px',
    borderRadius: '12px',
  }
  return <span style={style}>{STATUS_LABELS[status]}</span>
}
