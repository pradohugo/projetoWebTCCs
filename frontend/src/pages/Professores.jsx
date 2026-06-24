import EntityManager from '../components/EntityManager.jsx'
import { professoresApi, departamentosApi } from '../api/client.js'

export default function ProfessoresPage() {
  return (
    <div>
      <div className="page__header">
        <div>
          <div className="page__eyebrow">Pessoas</div>
          <h1 className="page__title">Professores</h1>
          <p className="page__subtitle">Docentes que orientam, coorientam ou compõem bancas examinadoras de TCCs.</p>
        </div>
      </div>

      <EntityManager
        resource={professoresApi}
        entityLabel="professor"
        searchPlaceholder="Buscar por nome..."
        matchesSearch={(item, q) => item.nome.toLowerCase().includes(q)}
        emptyTitle="Nenhum professor cadastrado"
        emptyText="Cadastre o primeiro professor para vinculá-lo como orientador ou membro de banca."
        lookups={{ departamentos: { resource: departamentosApi, label: (d) => `${d.nome} (${d.sigla})` } }}
        columns={[
          { key: 'nome', label: 'Nome' },
          {
            key: 'departamento', label: 'Departamento',
            render: (i, lookupData) => (lookupData.departamentos || []).find((d) => d.id === i.departamento)?.sigla || '—',
          },
        ]}
        fields={[
          { name: 'nome', label: 'Nome completo', required: true, placeholder: 'Ex: Ana Paula Ribeiro' },
          { name: 'departamento', label: 'Departamento', type: 'select', required: true, optionsKey: 'departamentos' },
        ]}
        buildDeleteWarning={(item) => `Remover "${item.nome}" também excluirá os TCCs em que ele(a) é orientador, presidente ou membro de banca. Esta ação não pode ser desfeita.`}
      />
    </div>
  )
}
