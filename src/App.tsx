import { Link, Route, Routes } from 'react-router-dom'
import { BookOpen, SearchX, TreePine } from 'lucide-react'
import Snow from './components/Snow'
import Home from './pages/Home'
import Admin from './pages/Admin'
import Participant from './pages/Participant'
import Manual from './pages/Manual'
import { AUTHOR, LinkedinIcon } from './lib/author'

export default function App() {
  return (
    <>
      <Snow />
      <header className="topbar">
        <Link to="/" className="brand"><TreePine size={26} strokeWidth={2.2} /> Intercambio Navideño</Link>
        <Link to="/manual" className="topbar-link"><BookOpen size={17} /> Manual</Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/manual" element={<Manual />} />
          <Route path="/organizar/:id/:token" element={<Admin />} />
          <Route path="/p/:token" element={<Participant />} />
          <Route path="*" element={<div className="card center"><h2 className="title-icon"><SearchX /> Página no encontrada</h2><Link to="/">Volver al inicio</Link></div>} />
        </Routes>
      </main>
      <footer className="footer">
        <p className="footer-line">Hecho con amor para la familia · ¡Feliz Navidad!</p>
        <p className="made-by">
          Hecho por{' '}
          <a href={AUTHOR.linkedin} target="_blank" rel="noopener noreferrer" className="inline-icon">
            <LinkedinIcon /> {AUTHOR.name}
          </a>
        </p>
      </footer>
    </>
  )
}
