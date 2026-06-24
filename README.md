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
projetoWebTCCs/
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
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   │   └── api.js      # baseURL aponta para http://localhost:8000/api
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
├── .gitattributes          # Garante LF no entrypoint.sh (obrigatório para Docker)
├── docker-compose.yml
├── Dockerfile              # Backend
├── entrypoint.sh           # Inicialização automática do backend (deve ter LF, não CRLF)
├── load.py                 # Dados iniciais (seed)
├── manage.py
└── requirements.txt
```

---

## Serviços Docker

| Serviço | Descrição | URL |
|---|---|---|
| `app-web` | API Django | http://localhost:8000 |
| `frontend` | Interface React | http://localhost:5174 |
| `db` | PostgreSQL 15 | (apenas via Adminer ou psql) |
| `db-viewer` | Adminer (cliente de banco) | http://localhost:8081 |

> **Atenção:** a porta `5432` (PostgreSQL) é um protocolo de banco de dados — não abre no browser. Use o Adminer em `localhost:8081` para inspecionar o banco.

---

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e em execução
- Windows 11 com WSL2 habilitado (recomendado pelo Docker Desktop)

---

## Como rodar

### 1. Clone o repositório

```bash
git clone https://github.com/pradohugo/projetoWebTCCs.git
cd projetoWebTCCs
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

> **Nota:** `http://localhost:8000/` retorna 404 — isso é esperado. O Django não possui rota na raiz; use `/api/` ou `/admin/`.

### 4. Criar o superusuário do Django Admin (primeira vez)

O `load.py` **não** cria superusuário automaticamente. Execute após os containers subirem:

```bash
# Cria o usuário
docker compose exec app-web python manage.py createsuperuser --username admin --email admin@admin.com --noinput

# Define a senha
docker compose exec app-web python manage.py shell -c "
from django.contrib.auth.models import User
u = User.objects.get(username='admin')
u.set_password('admin123')
u.save()
"
```

Acesse então: **http://localhost:8000/admin/**

| Campo | Valor |
|---|---|
| Usuário | `admin` |
| Senha | `admin123` |

---

## Adminer — acesso ao banco

Para conectar no Adminer (http://localhost:8081):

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

## Atenção — entrypoint.sh e line endings (Windows)

O arquivo `entrypoint.sh` **deve ter line endings Unix (LF)**, não Windows (CRLF). Caso contrário, o container do backend falha com:

```
exec /app/entrypoint.sh: no such file or directory   # shebang corrompido por CRLF
exec /app/entrypoint.sh: exec format error           # BOM UTF-8 inserido pelo PowerShell
```

O `.gitattributes` na raiz do projeto já configura o Git para manter LF nesse arquivo:

```
entrypoint.sh text eol=lf
```

Se precisar corrigir manualmente (sem Git), use:

```bash
python -c "
with open('entrypoint.sh', 'rb') as f:
    c = f.read()
if c.startswith(b'\xef\xbb\xbf'):
    c = c[3:]
c = c.replace(b'\r\n', b'\n')
with open('entrypoint.sh', 'wb') as f:
    f.write(c)
print('Corrigido!')
"
```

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
