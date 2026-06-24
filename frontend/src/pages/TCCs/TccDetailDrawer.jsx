import { Pencil, Trash2, Download, FileX2 } from 'lucide-react'
import { Drawer, DetailField, StatusBadge } from '../../components/ui.jsx'
import { statusLabel, statusTone, tipoLabel, idiomaLabel } from '../../utils/constants.js'
import { urlArquivo } from '../../api/client.js'

export default function TccDetailDrawer({ open, onClose, tcc, getAlunoNome, getProfessorNome, onEdit, onDelete }) {
  if (!tcc) return null
  const arquivoUrl = urlArquivo(tcc.arquivo)

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={tcc.titulo}
      subtitle={`${tipoLabel(tcc.tipo)} · ${idiomaLabel(tcc.idioma)}`}
      footer={
        <>
          <button className="btn btn--ghost" onClick={onClose}>Fechar</button>
          <button className="btn btn--danger" onClick={() => onDelete(tcc)}><Trash2 size={15} /> Remover</button>
          <button className="btn btn--primary btn--full" onClick={() => onEdit(tcc)}><Pencil size={15} /> Editar</button>
        </>
      }
    >
      <div className="row gap-2">
        <StatusBadge tone={statusTone(tcc.status)}>{statusLabel(tcc.status)}</StatusBadge>
        {tcc.semestre_letivo_defesa && <StatusBadge tone="neutral">{tcc.semestre_letivo_defesa}</StatusBadge>}
      </div>

      <div>
        <div className="detail-block__label">Resumo</div>
        <p className="detail-block__value text-sm" style={{ lineHeight: 1.6 }}>{tcc.resumo}</p>
      </div>

      <DetailField label="Palavras-chave" value={tcc.palavras_chave} />

      <div className="detail-grid">
        <DetailField label="Aluno" value={getAlunoNome(tcc.aluno)} />
        <DetailField label="Orientador" value={getProfessorNome(tcc.orientador)} />
        <DetailField label="Coorientador" value={tcc.coorientador ? getProfessorNome(tcc.coorientador) : '—'} />
        <DetailField label="Presidente da banca" value={getProfessorNome(tcc.presidente)} />
        <DetailField label="1º Membro" value={getProfessorNome(tcc.primeiro_membro)} />
        <DetailField label="2º Membro" value={getProfessorNome(tcc.segundo_membro)} />
      </div>

      <div>
        <div className="detail-block__label" style={{ marginBottom: '0.5rem' }}>Arquivo</div>
        {arquivoUrl ? (
          <a href={arquivoUrl} target="_blank" rel="noreferrer" className="btn btn--glass btn--sm">
            <Download size={14} /> Baixar arquivo
          </a>
        ) : (
          <span className="text-muted text-sm row gap-1"><FileX2 size={14} /> Nenhum arquivo enviado</span>
        )}
      </div>
    </Drawer>
  )
}
