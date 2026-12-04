import { Download, Timer } from 'lucide-react'
import type { GroupInfo } from '../../api/_lib/types'

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

/** Foto familiar con botón de descarga y aviso de cuándo se elimina. */
export default function FamilyPhoto({ group }: { group: GroupInfo }) {
  if (!group.photoUrl) return null
  return (
    <>
      <img className="family-photo" src={group.photoUrl} alt="Foto de la familia" />
      {group.photoDownloadUrl && (
        <a className="btn primary" href={group.photoDownloadUrl} download>
          <Download size={18} /> Descargar foto
        </a>
      )}
      {group.photoExpiresAt && (
        <p className="muted small inline-icon photo-expiry">
          <Timer size={15} /> Es un recuerdo temporal: se eliminará el {fmt(group.photoExpiresAt)}. ¡Descárgala para guardarla!
        </p>
      )}
    </>
  )
}
