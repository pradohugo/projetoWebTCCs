import EntityManager from '../components/EntityManager.jsx'
import { alunosApi, cursosApi } from '../api/client.js'

export default function AlunosPage() {
  return (
    <div>
      <div className="page__header">
        <div>
          <div className="page__eyebrow">Pessoas</div>
          <h1 className="page__title">Alunos</h1>
          <p className="page__subtitle">Estudantes autores de Trabalhos de Conclusão de Curso, vinculados a um curso de graduação.</p>
        </div>
      </div>

      <EntityManager
        resource={alunosApi}
        entityLabel="aluno"
        searchPlaceholder="Buscar por nome ou matrícula..."
        matchesSearch={(item, q) => item.nome.toLowerCase().includes(q) || item.matricula.toLowerCase().includes(q)}
        emptyTitle="Nenhum aluno cadastrado"
        emptyText="Cadastre o primeiro aluno para vinculá-lo a um TCC."
        lookups={{ cursos: { resource: cursosApi, label: (c) => `${c.nome} (${c.sigla})` } }}
        columns={[
          { key: 'nome', label: 'Nome' },
          { key: 'matricula', label: 'Matrícula', render: (i) => <span className="mono">{i.matricula}</span> },
          {
            key: 'curso', label: 'Curso',
            render: (i, lookupData) => (lookupData.cursos || []).find((c) => c.id === i.curso)?.sigla || '—',
          },
        ]}
        fields={[
          { name: 'nome', label: 'Nome completo', required: true, placeholder: 'Ex: Maria Clara Ferreira' },
          { name: 'matricula', label: 'Matrícula', required: true, placeholder: 'Ex: 20231000' },
          { name: 'curso', label: 'Curso', type: 'select', required: true, optionsKey: 'cursos' },
        ]}
        buildDeleteWarning={(item) => `Remover "${item.nome}" também excluirá todos os TCCs vinculados a este aluno. Esta ação não pode ser desfeita.`}
      />
    </div>
  )
}
