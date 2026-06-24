# 🎓 Gestão de TCCs

Sistema web para gerenciamento de Trabalhos de Conclusão de Curso (TCCs), com backend Django REST e frontend React, totalmente dockerizado.

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite 5 |
| Backend | Django 5.2 + Django REST Framework |
| Banco de dados | PostgreSQL 15 |
| Gerenciamento de BD | Adminer |
| Infraestrutura | Docker + Docker Compose |

---

## Estrutura do projeto

```
projeto-gestao-tccs-main/
├── core/                   # App Django principal
│   ├── migrations/
│   ├── admin.py
│   ├── apps.py
│   ├── models.py           # Aluno, Professor, TCC, Curso, Departamento, UnidadeAcademica
│   ├── serializers.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── frontend/               # App React (Vite)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── Dockerfile
├── tcc_project/            # Configurações Django
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
├── docker-compose.yml
├── Dockerfile              # Backend
├── entrypoint.sh           # Inicialização automática do backend
├── load.py                 # Dados iniciais (seed)
├── manage.py
└── requirements.txt
```

---

## Serviços Docker

| Serviço | Descrição | Porta |
|---|---|---|
| `app-web` | API Django | `localhost:8000` |
| `frontend` | Interface React | `localhost:5174` |
| `db` | PostgreSQL 15 | `localhost:5432` |
| `db-viewer` | Adminer (cliente de banco) | `localhost:8081` |

---

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e em execução
- Windows 11 com WSL2 habilitado (recomendado pelo Docker Desktop)

---

## Como rodar

### 1. Clone o repositório

```bash
git clone <https://github.com/pradohugo/projetoWebTCCs.git>
cd projeto-gestao-tccs-main
```

### 2. Suba os containers

```bash
docker compose up --build
```

Na primeira execução, o `entrypoint.sh` executa automaticamente:

1. Aguarda o PostgreSQL ficar disponível
2. Roda `makemigrations` para detectar mudanças nos models
3. Roda `migrate` para aplicar as migrações ao banco
4. Carrega os dados iniciais via `load.py` (apenas se o banco estiver vazio)

### 3. Acesse a aplicação

| O que | URL |
|---|---|
| Interface React | http://localhost:5174 |
| API REST | http://localhost:8000/api/ |
| Painel admin Django | http://localhost:8000/admin/ |
| Adminer (banco) | http://localhost:8081 |

Para conectar no Adminer, use:

| Campo | Valor |
|---|---|
| Sistema | PostgreSQL |
| Servidor | `db` |
| Usuário | `app_user` |
| Senha | `app_pass` |
| Base de dados | `projetoTcc_db` |

---

## Comandos úteis

```bash
# Subir os containers em background
docker compose up -d

# Ver logs de um serviço específico
docker compose logs app-web
docker compose logs frontend

# Parar todos os containers
docker compose down

# Parar e apagar os volumes (reseta o banco)
docker compose down -v

# Acessar o shell do container do backend
docker compose exec app-web bash

# Rodar comandos Django manualmente
docker compose exec app-web python manage.py makemigrations
docker compose exec app-web python manage.py migrate
docker compose exec app-web python manage.py createsuperuser
```

---

## Models (core)

| Model | Descrição |
|---|---|
| `UnidadeAcademica` | Faculdades / centros da instituição |
| `Departamento` | Departamentos acadêmicos |
| `Curso` | Cursos de graduação |
| `Professor` | Professores orientadores |
| `Aluno` | Alunos autores dos TCCs |
| `TCC` | Trabalhos de Conclusão de Curso |

---

## Desenvolvimento

### Backend (Django)

Os arquivos do backend estão montados como volume no container — qualquer alteração em `core/`, `tcc_project/` ou outros arquivos Python é recarregada automaticamente pelo `StatReloader` do Django, sem precisar reiniciar o container.

### Frontend (React)

Os arquivos de `frontend/src/` também são montados como volume. O Vite tem HMR (Hot Module Replacement) ativo — salvar qualquer `.jsx` ou `.css` atualiza o browser instantaneamente.

> **Nota para Windows:** o `vite.config.js` já está configurado com `usePolling: true`, necessário para o hot-reload funcionar corretamente em volumes Docker no Windows.

---

## Variáveis de ambiente

Definidas diretamente no `docker-compose.yml`. Para ambientes de produção, mover para um arquivo `.env` e adicionar ao `.gitignore`.

| Variável | Valor padrão | Usado por |
|---|---|---|
| `POSTGRES_DB` | `projetoTcc_db` | entrypoint.sh, PostgreSQL |
| `POSTGRES_USER` | `app_user` | entrypoint.sh, PostgreSQL |
| `POSTGRES_PASSWORD` | `app_pass` | entrypoint.sh, PostgreSQL |
| `POSTGRES_HOST` | `db` | entrypoint.sh |
| `POSTGRES_PORT` | `5432` | entrypoint.sh |
| `DB_NAME` | `projetoTcc_db` | Django settings |
| `DB_HOST` | `db` | Django settings |
| `DB_USER` | `app_user` | Django settings |
| `DB_PASSWORD` | `app_pass` | Django settings |
| `DB_PORT` | `5432` | Django settings |
