export default function Back({ label, onClick }: { label: string; onClick: () => void }) {
  return <button className="back" onClick={onClick}><span aria-hidden>←</span> {label}</button>
}
