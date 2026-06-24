import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '../components/ui.jsx'

export default function NotFoundPage() {
  return (
    <div className="page">
      <div className="glass" style={{ marginTop: '2rem' }}>
        <EmptyState
          icon={Compass}
          title="Página não encontrada"
          text="O endereço acessado não existe neste sistema."
          action={<Link to="/" className="btn btn--primary" style={{ marginTop: '0.8rem' }}>Voltar ao painel</Link>}
        />
      </div>
    </div>
  )
}
