import { useCallback, useEffect, useState } from 'react'
import { extrairMensagemErro } from '../api/client'

// Hook genérico de CRUD sobre um "recurso" (objeto com listar/criar/atualizar/remover).
// Usado pelas páginas mais simples (Alunos, Professores, Cursos, Departamentos, Unidades).
export function useResource(recurso, { autoCarregar = true } = {}) {
  const [dados, setDados] = useState([])
  const [carregando, setCarregando] = useState(autoCarregar)
  const [erro, setErro] = useState(null)

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(null)
    try {
      const resposta = await recurso.listar()
      setDados(Array.isArray(resposta) ? resposta : resposta.results || [])
    } catch (e) {
      setErro(extrairMensagemErro(e))
    } finally {
      setCarregando(false)
    }
  }, [recurso])

  useEffect(() => {
    if (autoCarregar) carregar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { dados, carregando, erro, carregar, setDados }
}
