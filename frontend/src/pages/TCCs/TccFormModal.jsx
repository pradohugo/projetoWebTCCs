import { useEffect, useState } from 'react'
import { Modal, TextField, TextAreaField, SelectField, Combobox, FileDropField } from '../../components/ui.jsx'
import { TIPO_CHOICES, IDIOMA_CHOICES, SEMESTRE_CHOICES, STATUS_CHOICES } from '../../utils/constants.js'
import { urlArquivo } from '../../api/client.js'

const VAZIO = {
  titulo: '', resumo: '', palavras_chave: '', tipo: '', idioma: '',
  aluno: '', orientador: '', coorientador: '', presidente: '',
  primeiro_membro: '', segundo_membro: '', semestre_letivo_defesa: '', status: '0',
}

export default function TccFormModal({ open, onClose, onSubmit, editing, alunoOptions, professorOptions, saving }) {
  const [form, setForm] = useState(VAZIO)
  const [errors, setErrors] = useState({})
  const [arquivo, setArquivo] = useState(null)

  useEffect(() => {
    if (!open) return
    if (editing) {
      setForm({
        titulo: editing.titulo || '',
        resumo: editing.resumo || '',
        palavras_chave: editing.palavras_chave || '',
        tipo: editing.tipo || '',
        idioma: editing.idioma || '',
        aluno: editing.aluno ?? '',
        orientador: editing.orientador ?? '',
        coorientador: editing.coorientador ?? '',
        presidente: editing.presidente ?? '',
        primeiro_membro: editing.primeiro_membro ?? '',
        segundo_membro: editing.segundo_membro ?? '',
        semestre_letivo_defesa: editing.semestre_letivo_defesa || '',
        status: editing.status ?? '0',
      })
    } else {
      setForm(VAZIO)
    }
    setArquivo(null)
    setErrors({})
  }, [open, editing])

  function set(name, value) {
    setForm((p) => ({ ...p, [name]: value }))
  }

  const REQUIRED = ['titulo', 'resumo', 'palavras_chave', 'tipo', 'idioma', 'aluno', 'orientador', 'presidente', 'primeiro_membro', 'segundo_membro']

  function validar() {
    const errs = {}
    REQUIRED.forEach((campo) => {
      if (form[campo] === '' || form[campo] === undefined || form[campo] === null) errs[campo] = 'Campo obrigatório.'
    })
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validar()) return
    onSubmit(form, arquivo)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={editing ? 'Editar TCC' : 'Novo TCC'}
      description={editing ? `Atualize as informações de "${editing.titulo}".` : 'Preencha os dados do Trabalho de Conclusão de Curso.'}
      footer={
        <>
          <button className="btn btn--ghost" onClick={onClose} disabled={saving}>Cancelar</button>
          <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar TCC'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <div className="form-section__title">Informações gerais</div>
          <div className="form-grid">
            <div className="span-2">
              <TextField label="Título" required error={errors.titulo} value={form.titulo}
                onChange={(e) => set('titulo', e.target.value)} placeholder="Título do trabalho" />
            </div>
            <div className="span-2">
              <TextAreaField label="Resumo" required error={errors.resumo} value={form.resumo}
                onChange={(e) => set('resumo', e.target.value)} placeholder="Resumo do trabalho" rows={4} />
            </div>
            <div className="span-2">
              <TextField label="Palavras-chave" required error={errors.palavras_chave} value={form.palavras_chave}
                onChange={(e) => set('palavras_chave', e.target.value)} placeholder="Separadas por vírgula" />
            </div>
            <SelectField label="Tipo" required error={errors.tipo} placeholder="Selecione..." options={TIPO_CHOICES}
              value={form.tipo} onChange={(e) => set('tipo', e.target.value)} />
            <SelectField label="Idioma" required error={errors.idioma} placeholder="Selecione..." options={IDIOMA_CHOICES}
              value={form.idioma} onChange={(e) => set('idioma', e.target.value)} />
          </div>
        </div>

        <div className="form-section">
          <div className="form-section__title">Pessoas</div>
          <div className="form-grid">
            <Combobox label="Aluno" required error={errors.aluno} options={alunoOptions} value={form.aluno}
              onChange={(v) => set('aluno', v)} placeholder="Buscar aluno..." getSub={(o) => o.sub} />
            <Combobox label="Orientador" required error={errors.orientador} options={professorOptions} value={form.orientador}
              onChange={(v) => set('orientador', v)} placeholder="Buscar professor..." getSub={(o) => o.sub} />
            <Combobox label="Coorientador (opcional)" options={professorOptions} value={form.coorientador}
              onChange={(v) => set('coorientador', v)} placeholder="Buscar professor..." getSub={(o) => o.sub} />
          </div>
        </div>

        <div className="form-section">
          <div className="form-section__title">Banca examinadora</div>
          <div className="form-grid">
            <Combobox label="Presidente" required error={errors.presidente} options={professorOptions} value={form.presidente}
              onChange={(v) => set('presidente', v)} placeholder="Buscar professor..." getSub={(o) => o.sub} />
            <Combobox label="1º Membro" required error={errors.primeiro_membro} options={professorOptions} value={form.primeiro_membro}
              onChange={(v) => set('primeiro_membro', v)} placeholder="Buscar professor..." getSub={(o) => o.sub} />
            <Combobox label="2º Membro" required error={errors.segundo_membro} options={professorOptions} value={form.segundo_membro}
              onChange={(v) => set('segundo_membro', v)} placeholder="Buscar professor..." getSub={(o) => o.sub} />
          </div>
        </div>

        <div className="form-section">
          <div className="form-section__title">Defesa e arquivo</div>
          <div className="form-grid">
            <SelectField label="Semestre de defesa" placeholder="Opcional" options={SEMESTRE_CHOICES}
              value={form.semestre_letivo_defesa} onChange={(e) => set('semestre_letivo_defesa', e.target.value)} />
            <SelectField label="Status" required options={STATUS_CHOICES}
              value={form.status} onChange={(e) => set('status', e.target.value)} />
            <div className="span-2">
              <FileDropField
                label="Arquivo do trabalho"
                fileName={arquivo?.name}
                existingUrl={editing ? urlArquivo(editing.arquivo) : null}
                onChange={setArquivo}
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  )
}
