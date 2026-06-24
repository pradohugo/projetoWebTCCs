#!/bin/sh
set -e

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🎓 Gestão de TCCs — Iniciando..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# ─────────────────────────────────────────────────────────────
# ETAPA 1: Aguardar o PostgreSQL ficar disponível
# O depends_on do docker-compose já ajuda, mas pode haver
# uma diferença de milissegundos. Esta espera garante 100%.
# ─────────────────────────────────────────────────────────────
echo ""
echo "⏳ [1/4] Aguardando PostgreSQL em '$POSTGRES_HOST:$POSTGRES_PORT'..."

python << 'PYEOF'
import psycopg2, os, time, sys

host = os.environ.get('POSTGRES_HOST', 'db')
port = os.environ.get('POSTGRES_PORT', '5432')

for tentativa in range(1, 31):
    try:
        conn = psycopg2.connect(
            dbname=os.environ.get('POSTGRES_DB'),
            user=os.environ.get('POSTGRES_USER'),
            password=os.environ.get('POSTGRES_PASSWORD'),
            host=host,
            port=port,
        )
        conn.close()
        print(f"  ✅ Banco disponível após {tentativa} tentativa(s)!")
        sys.exit(0)
    except psycopg2.OperationalError:
        print(f"  ↻  Banco ainda não pronto... ({tentativa}/30)")
        time.sleep(1)

print("  ❌ PostgreSQL não ficou disponível em 30 segundos. Abortando.")
sys.exit(1)
PYEOF

# ─────────────────────────────────────────────────────────────
# ETAPA 2: Criar migrações para mudanças nos models
# makemigrations detecta alterações nos models e gera os
# arquivos de migração automaticamente. É seguro rodar sempre.
# ─────────────────────────────────────────────────────────────
echo ""
echo "⏳ [2/4] Gerando migrações (makemigrations)..."
python manage.py makemigrations --noinput
echo "  ✅ Migrações geradas!"

# ─────────────────────────────────────────────────────────────
# ETAPA 3: Aplicar migrações ao banco
# migrate é idempotente: pode rodar toda vez sem problema.
# ─────────────────────────────────────────────────────────────
echo ""
echo "⏳ [3/4] Aplicando migrações (migrate)..."
python manage.py migrate --noinput
echo "  ✅ Migrações aplicadas!"

# ─────────────────────────────────────────────────────────────
# ETAPA 4: Carregar dados iniciais com load.py
# Verifica se algum modelo do app 'core' já tem dados.
# Se SIM → pula (evita duplicatas).
# Se NÃO → executa load.py.
# ─────────────────────────────────────────────────────────────
echo ""
echo "⏳ [4/4] Verificando dados iniciais..."

python << 'PYEOF'
import os, sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tcc_project.settings')

import django
django.setup()

from django.apps import apps

# Checa se qualquer modelo do app 'core' já tem registros
tem_dados = any(
    model.objects.exists()
    for model in apps.get_app_config('core').get_models()
)

if tem_dados:
    print("  ℹ️  Dados já existem no banco. Pulando load.py.")
else:
    print("  📦 Banco vazio detectado. Executando load.py...")
    try:
        with open('load.py', 'r') as f:
            exec(f.read(), {'__name__': '__main__'})
        print("  ✅ Dados iniciais carregados com sucesso!")
    except FileNotFoundError:
        print("  ℹ️  Arquivo load.py não encontrado. Pulando.")
    except Exception as e:
        print(f"  ❌ Erro ao executar load.py: {e}")
        sys.exit(1)
PYEOF

# ─────────────────────────────────────────────────────────────
# SERVIDOR
# O "exec" substitui o processo do shell pelo Python,
# garantindo que Ctrl+C e sinais Docker funcionem corretamente.
# ─────────────────────────────────────────────────────────────
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🌐 API rodando em http://localhost:8000"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

exec python manage.py runserver 0.0.0.0:8000