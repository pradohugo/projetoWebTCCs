import { useState } from 'react'
import { Landmark, Building2, BookMarked } from 'lucide-react'
import { Tabs } from '../components/ui.jsx'
import EntityManager from '../components/EntityManager.jsx'
import { unidadesApi, departamentosApi, cursosApi } from '../api/client.js'

export default function EstruturaAcademicaPage() {
  const [tab, setTab] = useState('unidades')

  return (
    <div>
      <div className="page__header">
        <div>
          <div className="page__eyebrow">Organização</div>
          <h1 className="page__title">Estrutura Acadêmica</h1>
          <p className="page__subtitle">Unidades acadêmicas, departamentos e cursos que dão base à organização dos TCCs.</p>
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: 'unidades', label: 'Unidades Acadêmicas', icon: Landmark },
          { value: 'departamentos', label: 'Departamentos', icon: Building2 },
          { value: 'cursos', label: 'Cursos', icon: BookMarked },
        ]}
      />

      {tab === 'unidades' && (
        <EntityManager
          resource={unidadesApi}
          entityLabel="unidade acadêmica"
          searchPlaceholder="Buscar por nome ou sigla..."
          matchesSearch={(item, q) => item.nome.toLowerCase().includes(q) || item.sigla.toLowerCase().includes(q)}
          emptyTitle="Nenhuma unidade acadêmica cadastrada"
          emptyText="Cadastre a primeira unidade (faculdade/escola/instituto) para organizar os departamentos."
          columns={[
            { key: 'nome', label: 'Nome' },
            { key: 'sigla', label: 'Sigla', render: (i) => <span className="mono">{i.sigla}</span> },
          ]}
          fields={[
            { name: 'nome', label: 'Nome', required: true, placeholder: 'Ex: Instituto de Ciências Exatas e Tecnológicas' },
            { name: 'sigla', label: 'Sigla', required: true, maxLength: 10, placeholder: 'Ex: ICET' },
          ]}
          buildDeleteWarning={(item) => `Remover "${item.nome}" também excluirá todos os departamentos, professores e TCCs vinculados a esta unidade. Esta ação não pode ser desfeita.`}
        />
      )}

      {tab === 'departamentos' && (
        <EntityManager
          resource={departamentosApi}
          entityLabel="departamento"
          searchPlaceholder="Buscar por nome ou sigla..."
          matchesSearch={(item, q) => item.nome.toLowerCase().includes(q) || item.sigla.toLowerCase().includes(q)}
          emptyTitle="Nenhum departamento cadastrado"
          emptyText="Cadastre o primeiro departamento, vinculado a uma unidade acadêmica."
          lookups={{ unidades: { resource: unidadesApi, label: (u) => `${u.nome} (${u.sigla})` } }}
          columns={[
            { key: 'nome', label: 'Nome' },
            { key: 'sigla', label: 'Sigla', render: (i) => <span className="mono">{i.sigla}</span> },
            {
              key: 'unidade_academica', label: 'Unidade Acadêmica',
              render: (i, lookupData) => (lookupData.unidades || []).find((u) => u.id === i.unidade_academica)?.sigla || '—',
            },
          ]}
          fields={[
            { name: 'nome', label: 'Nome', required: true, placeholder: 'Ex: Ciência da Computação' },
            { name: 'sigla', label: 'Sigla', required: true, maxLength: 10, placeholder: 'Ex: DCC' },
            { name: 'unidade_academica', label: 'Unidade Acadêmica', type: 'select', required: true, optionsKey: 'unidades' },
          ]}
          buildDeleteWarning={(item) => `Remover "${item.nome}" também excluirá os professores e TCCs vinculados a este departamento. Esta ação não pode ser desfeita.`}
        />
      )}

      {tab === 'cursos' && (
        <EntityManager
          resource={cursosApi}
          entityLabel="curso"
          searchPlaceholder="Buscar por nome, sigla ou código..."
          matchesSearch={(item, q) => item.nome.toLowerCase().includes(q) || item.sigla.toLowerCase().includes(q) || item.codigo.toLowerCase().includes(q)}
          emptyTitle="Nenhum curso cadastrado"
          emptyText="Cadastre o primeiro curso de graduação para vincular alunos a ele."
          columns={[
            { key: 'nome', label: 'Nome' },
            { key: 'sigla', label: 'Sigla', render: (i) => <span className="mono">{i.sigla}</span> },
            { key: 'codigo', label: 'Código', render: (i) => <span className="mono">{i.codigo}</span> },
          ]}
          fields={[
            { name: 'nome', label: 'Nome', required: true, placeholder: 'Ex: Ciência da Computação' },
            { name: 'sigla', label: 'Sigla', required: true, maxLength: 10, placeholder: 'Ex: BCC' },
            { name: 'codigo', label: 'Código', required: true, placeholder: 'Ex: G010' },
          ]}
          buildDeleteWarning={(item) => `Remover "${item.nome}" também excluirá os alunos e TCCs vinculados a este curso. Esta ação não pode ser desfeita.`}
        />
      )}
    </div>
  )
}
