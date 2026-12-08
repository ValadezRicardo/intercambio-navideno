import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  Ban,
  BookOpen,
  CalendarDays,
  Camera,
  Copy,
  Dices,
  Eye,
  Gift,
  HelpCircle,
  Hourglass,
  KeyRound,
  ListChecks,
  Lock,
  Mic,
  PartyPopper,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Shuffle,
  Sparkles,
  TreePine,
  UserPlus,
  Users,
} from 'lucide-react'
import { AUTHOR, LinkedinIcon } from '../lib/author'

function Step({ n, icon, title, children }: { n: number; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="m-step">
      <div className="m-step-num">{n}</div>
      <div className="m-step-body">
        <h3 className="title-icon">{icon} {title}</h3>
        {children}
      </div>
    </li>
  )
}

function Faq({ q, children }: { q: string; children: ReactNode }) {
  return (
    <div className="m-faq">
      <h4>{q}</h4>
      {children}
    </div>
  )
}

export default function Manual() {
  return (
    <>
      <section className="card manual-cover">
        <p className="eyebrow">Manual de usuario</p>
        <h1>Intercambio Navideño</h1>
        <p>
          Una app gratuita para organizar el intercambio de regalos de tu familia: cada integrante registra 3 opciones de regalo, se sortea el amigo
          secreto, y el día del intercambio se sortea el orden para pasar al pino.
        </p>
        <div className="m-flow">
          <span><ListChecks size={18} /> Opciones</span>
          <span><Shuffle size={18} /> Amigo secreto</span>
          <span><TreePine size={18} /> Sorteo del pino</span>
          <span><Camera size={18} /> Foto familiar</span>
        </div>
        <div className="row center-row no-print">
          <Link to="/" className="btn primary"><Sparkles size={18} /> Crear mi intercambio</Link>
          <button className="btn ghost" onClick={() => window.print()}><Printer size={18} /> Imprimir o guardar PDF</button>
        </div>
        <nav className="m-toc no-print">
          <a href="#organizador">Para el organizador</a>
          <a href="#integrantes">Para cada integrante</a>
          <a href="#calendario">Calendario sugerido</a>
          <a href="#preguntas">Preguntas frecuentes</a>
        </nav>
      </section>

      <section className="card" id="organizador">
        <h2 className="title-icon"><KeyRound /> Para el organizador</h2>
        <p className="muted">La persona que arma el intercambio. No necesita cuenta ni contraseña.</p>
        <ol className="m-steps">
          <Step n={1} icon={<Sparkles size={20} />} title="Crea el intercambio">
            <p>En la página de inicio llena:</p>
            <ul>
              <li><strong>Nombre</strong> del intercambio, por ejemplo "Intercambio Familia Valadez 2026".</li>
              <li><strong>Fecha</strong> del intercambio (por defecto, 24 de diciembre).</li>
              <li><strong>Monto máximo por opción</strong> de regalo (sugerido $500; pon el que acuerde tu familia).</li>
              <li><strong>Mensaje</strong> opcional para todos: lugar, hora, código de vestimenta…</li>
            </ul>
          </Step>
          <Step n={2} icon={<UserPlus size={20} />} title="Agrega a los integrantes">
            <p>
              Escribe <strong>nombre y apellidos</strong> de cada persona; el <strong>apodo es opcional</strong>. Se necesitan al menos 3.
            </p>
            <p className="m-tip">
              Si dos personas se llaman igual, la app te avisará. Escribe su nombre completo (con segundo nombre o ambos apellidos) o agrégale un
              apodo a alguna, por ejemplo "Ana López (Anita)".
            </p>
          </Step>
          <Step n={3} icon={<Ban size={20} />} title="Exclusiones (opcional)">
            <p>
              Indica parejas que no deben tocarse entre sí, por ejemplo esposos. El sorteo lo respeta en ambos sentidos y, cuando se puede, también
              evita que dos personas se regalen mutuamente.
            </p>
          </Step>
          <Step n={4} icon={<KeyRound size={20} />} title="Guarda tu enlace de organizador">
            <p>
              Al crear el intercambio llegas a tu <strong>panel</strong>. Su enlace es tu única llave: cópialo con "Copiar enlace del panel" y
              guárdalo. Este navegador también lo recuerda en "Mis intercambios", en la página de inicio.
            </p>
          </Step>
          <Step n={5} icon={<Share2 size={20} />} title="Manda a cada quien su enlace secreto">
            <p>
              En la lista de participantes, cada persona tiene su enlace. Usa <span className="m-chip"><Copy size={13} /> Copiar enlace</span> o el botón{' '}
              <span className="m-chip wa">WhatsApp</span>, que ya incluye un mensaje listo. Mándalo <strong>solo a esa persona</strong>.
            </p>
          </Step>
          <Step n={6} icon={<Users size={20} />} title="Da seguimiento">
            <p>
              Desde el panel puedes cambiar el <strong>monto máximo</strong> mientras el intercambio no finalice. No se puede bajar por debajo de
              una opción que alguien ya registró.
            </p>
            <p>Junto a cada nombre verás:</p>
            <ul className="m-legend">
              <li><span className="pill"><Gift size={13} /> 2/3</span> cuántas opciones de regalo ha registrado.</li>
              <li><span className="st st-ok"><Eye size={16} /></span> ya vio a quién le regala; <span className="st"><Hourglass size={16} /></span> aún no.</li>
              <li><span className="st st-ok"><BadgeCheck size={16} /></span> su amigo secreto ya eligió qué regalarle (sin revelar quién es).</li>
            </ul>
          </Step>
          <Step n={7} icon={<Dices size={20} />} title="Haz el sorteo del amigo secreto">
            <p>
              Presiona <strong>"¡Hacer el sorteo!"</strong>. Conviene esperar a que todos registren sus opciones, aunque pueden hacerlo también
              después. <strong>Ni tú puedes ver quién le tocó a quién.</strong>
            </p>
            <p className="muted small inline-icon"><RotateCcw size={14} /> Si algo salió mal, "Reiniciar sorteo" borra las asignaciones para volver a sortear.</p>
          </Step>
          <Step n={8} icon={<TreePine size={20} />} title="El día del intercambio: sorteo del pino">
            <p>
              El botón <strong>"Sortear orden para pasar al pino"</strong> se habilita en la fecha del intercambio. Define en qué orden pasa cada
              quien al pino a escoger el regalo que va a entregar. Todos ven el orden en su enlace.
            </p>
            <p className="muted small inline-icon"><CalendarDays size={14} /> ¿Cambió la fecha? Puedes ajustarla en el panel antes de este sorteo.</p>
          </Step>
          <Step n={9} icon={<PartyPopper size={20} />} title="Finaliza y sube la foto familiar">
            <p>
              Al terminar, presiona <strong>"Finalizar intercambio"</strong>. La app te pedirá una <strong>foto de toda la familia</strong>; súbela
              y todos la verán en su enlace como recuerdo.
            </p>
            <p className="m-tip">La foto está disponible <strong>7 días</strong> y después se elimina automáticamente. Pide a todos que la descarguen.</p>
          </Step>
          <Step n={10} icon={<Mic size={20} />} title="Lee las palabras de cierre">
            <p>
              En tu panel encontrarás unas <strong>palabras para cerrar el intercambio</strong>, sobre la Navidad, la familia, la unión y la salud.
              Usa <span className="m-chip"><BookOpen size={13} /> Modo lectura</span> para leerlas en letra grande.
            </p>
          </Step>
        </ol>
      </section>

      <section className="card" id="integrantes">
        <h2 className="title-icon"><Gift /> Para cada integrante</h2>
        <p className="muted">Solo necesitas el enlace que te mandó el organizador. Guárdalo: es tu acceso personal.</p>
        <ol className="m-steps">
          <Step n={1} icon={<ListChecks size={20} />} title="Registra tus 3 opciones de regalo">
            <p>Para cada opción escribe:</p>
            <ul>
              <li><strong>Qué te gustaría</strong>, por ejemplo "Bufanda roja de lana, talla única".</li>
              <li><strong>Costo</strong>: no puede superar el monto máximo del intercambio.</li>
              <li><strong>Link de compra</strong> (Amazon, Mercado Libre, Liverpool…) para que sepan dónde conseguirlo.</li>
            </ul>
            <p>Presiona <strong>"Guardar mis opciones"</strong>. Puedes editarlas hasta que el intercambio finalice.</p>
          </Step>
          <Step n={2} icon={<Gift size={20} />} title="Descubre a quién le regalas">
            <p>
              Después del sorteo, entra a tu enlace y <strong>toca el regalo</strong> para descubrir a tu amigo secreto. Asegúrate de que nadie vea tu
              pantalla.
            </p>
          </Step>
          <Step n={3} icon={<ShoppingCart size={20} />} title="Elige y compra su regalo">
            <p>
              Verás sus 3 opciones con costo y botón <span className="m-chip"><ShoppingCart size={13} /> Comprar</span>. Marca con{' '}
              <strong>"Elegir"</strong> la que le vas a regalar; tu amigo secreto no verá lo que elegiste.
            </p>
          </Step>
          <Step n={4} icon={<TreePine size={20} />} title="El día del intercambio">
            <p>Cuando el organizador haga el sorteo del pino, verás tu lugar en la fila. Pasa al pino en tu turno a escoger el regalo que vas a entregar.</p>
          </Step>
          <Step n={5} icon={<Camera size={20} />} title="Foto de recuerdo">
            <p>
              Al finalizar, la foto familiar aparecerá en tu enlace. Usa <strong>"Descargar foto"</strong> para guardarla: se elimina automáticamente
              7 días después de subirse.
            </p>
          </Step>
        </ol>
      </section>

      <section className="card" id="calendario">
        <h2 className="title-icon"><CalendarDays /> Calendario sugerido</h2>
        <table className="m-table">
          <tbody>
            <tr><th>1 al 10 de diciembre</th><td>El organizador crea el intercambio y manda los enlaces. Todos registran sus 3 opciones.</td></tr>
            <tr><th>Alrededor del 10 de diciembre</th><td>Sorteo del amigo secreto. Cada quien elige y compra su regalo.</td></tr>
            <tr><th>24 de diciembre</th><td>Sorteo del pino, entrega de regalos, palabras de cierre y foto familiar.</td></tr>
          </tbody>
        </table>
      </section>

      <section className="card" id="preguntas">
        <h2 className="title-icon"><HelpCircle /> Preguntas frecuentes</h2>
        <Faq q="Perdí mi enlace, ¿qué hago?">
          <p>
            Si eres integrante, pídele al organizador que te lo vuelva a mandar desde su panel. Si eres el organizador, búscalo en "Mis intercambios"
            en la página de inicio, desde el mismo navegador donde lo creaste.
          </p>
        </Faq>
        <Faq q="¿El organizador puede ver quién le regala a quién?">
          <p>No. Nadie puede verlo: cada persona solo ve a su propio amigo secreto.</p>
        </Faq>
        <Faq q="Alguien aún no registra sus opciones, ¿podemos sortear?">
          <p>Sí. Puede registrarlas después del sorteo y su amigo secreto las verá en cuanto entre de nuevo a su enlace.</p>
        </Faq>
        <Faq q="¿Puedo agregar o quitar a alguien?">
          <p>Sí, desde el panel, antes del sorteo. Si el sorteo ya se hizo, reinícialo, haz el cambio y vuelve a sortear.</p>
        </Faq>
        <Faq q="¿Por qué no se habilita el sorteo del pino?">
          <p>Se habilita el día del intercambio. Si la fecha cambió, ajústala en el panel del organizador.</p>
        </Faq>
        <Faq q="¿Otras familias pueden ver nuestro intercambio?">
          <p>
            No. Cada intercambio es independiente aunque tenga el mismo nombre que otro. Solo entra quien tenga un enlace, y cada enlace lleva un
            código secreto imposible de adivinar.
          </p>
        </Faq>
        <Faq q="¿Cuesta algo o necesito cuenta?">
          <p>No. Es gratis y no necesita registro ni contraseña: todo funciona con enlaces.</p>
        </Faq>
      </section>

      <section className="card">
        <h2 className="title-icon"><ShieldCheck /> Privacidad</h2>
        <p>
          Se guardan solo los datos del intercambio: nombres, opciones de regalo y el sorteo. Nadie puede verlos sin el enlace correspondiente. No
          compartas tu enlace en grupos ni redes sociales.
        </p>
        <p>
          <strong>La foto familiar es solo para compartirla entre ustedes como un recuerdo.</strong> Únicamente la ven los integrantes del
          intercambio, se muestra con enlaces temporales y <strong>se elimina automáticamente 7 días después de subirse</strong>. Descárgala antes
          de esa fecha si quieres conservarla.
        </p>
        <p className="muted small inline-icon"><Lock size={14} /> Consejo: manda cada enlace por mensaje privado, no al grupo familiar.</p>
      </section>

      <section className="card center m-credits">
        <p className="eyebrow">Hecho por</p>
        <h2>{AUTHOR.name}</h2>
        <a className="btn linkedin" href={AUTHOR.linkedin} target="_blank" rel="noopener noreferrer">
          <LinkedinIcon size={17} /> Conecta conmigo en LinkedIn
        </a>
        <p className="muted small print-only">{AUTHOR.linkedin}</p>
      </section>
    </>
  )
}
