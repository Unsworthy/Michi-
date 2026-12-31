import { tr } from './i18n'

export default function Confirm({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return <div className="modal" role="dialog" aria-modal="true">
    <div className="card enter text-center">
      <h3 className="text-xl font-bold">{tr('Keluar dari latihan?')}</h3>
      <p>{tr('Progres latihan ini akan dihapus.')}</p>
      <button className="btn" autoFocus onClick={onNo}>{tr('Lanjut mengerjakan')}</button>
      <button className="btn primary" onClick={onYes}>{tr('Ya, keluar')}</button>
    </div>
  </div>
}
