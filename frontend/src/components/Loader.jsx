export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loader-wrap">
      <div className="spinner" />
      <span style={{ fontSize: 14, color: 'var(--clr-text-muted)' }}>{text}</span>
    </div>
  )
}
