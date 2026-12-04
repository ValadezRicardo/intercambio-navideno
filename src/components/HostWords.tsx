import { useState } from 'react'
import { BookOpen, ChevronDown, Mic, TreePine, X } from 'lucide-react'

export const HOST_WORDS_TITLE = 'Palabras para cerrar nuestro intercambio'

export const HOST_WORDS = [
  'Querida familia: antes de despedirnos, quiero tomarme un momento para dar gracias. Gracias por estar aquí, por hacer espacio en sus agendas, por los kilómetros recorridos y por las risas que llenaron esta casa. Los regalos que intercambiamos hoy son bonitos, pero el regalo más grande está alrededor de este pino: tenernos los unos a los otros.',
  'La Navidad nos recuerda que lo más valioso no se compra en ninguna tienda ni cabe en un presupuesto de quinientos pesos. Está en una llamada a tiempo, en un abrazo sincero, en una mesa compartida y en saber que, pase lo que pase, aquí siempre habrá un lugar para cada uno de nosotros.',
  'Este año también nos enseñó que la salud es un tesoro. Demos gracias por la salud que tenemos y pidamos fortaleza para quienes la están buscando. Que nunca nos falte el cuidado mutuo: preguntar "¿cómo estás?", acompañarnos en la sala de espera o en la sobremesa, y recordarnos que en esta familia nadie camina solo.',
  'Tengamos presentes también a quienes hoy no están en esta mesa, ya sea por la distancia o porque nos acompañan desde el cielo. Su amor sigue siendo parte de lo que somos.',
  'Que la unión que sentimos esta noche no se quede guardada con la envoltura de los regalos. Llevémosla a todo el año que viene: en los días buenos, para celebrar juntos, y en los difíciles, para sostenernos.',
  'Así que levantemos nuestras copas: por la familia, por la unión, por la salud de todos y por muchas Navidades más juntos. ¡Feliz Navidad!',
]

/** Discurso para que el anfitrión lo lea al cerrar el intercambio, con modo lectura en pantalla completa. */
export default function HostWords({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [reading, setReading] = useState(false)

  return (
    <>
      <details className="card host-words" open={defaultOpen}>
        <summary><h2 className="title-icon"><Mic /> {HOST_WORDS_TITLE}<ChevronDown className="chev" size={20} /></h2></summary>
        <p className="muted small">Para que el anfitrión las lea en voz alta al terminar el intercambio.</p>
        <div className="speech">
          {HOST_WORDS.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <button className="btn" onClick={() => setReading(true)}><BookOpen size={18} /> Modo lectura</button>
      </details>

      {reading && (
        <div className="reading-mode" role="dialog" aria-label={HOST_WORDS_TITLE}>
          <button className="btn small ghost reading-close" onClick={() => setReading(false)}><X size={16} /> Cerrar</button>
          <h1 className="title-icon"><TreePine size={40} /> {HOST_WORDS_TITLE}</h1>
          {HOST_WORDS.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )}
    </>
  )
}
