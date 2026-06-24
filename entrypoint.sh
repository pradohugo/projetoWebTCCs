#!/bin/sh
set -e

echo ""
echo "â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”"
echo "  ðŸŽ“ GestÃ£o de TCCs â€” Iniciando..."
echo "â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”"

# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# ETAPA 1: Aguardar o PostgreSQL ficar disponÃ­vel
# O depends_on do docker-compose jÃ¡ ajuda, mas pode haver
# uma diferenÃ§a de milissegundos. Esta espera garante 100%.
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
echo ""
echo "â³ [1/4] Aguardando PostgreSQL em '$POSTGRES_HOST:$POSTGRES_PORT'..."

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
        print(f"  âœ… Banco disponÃ­vel apÃ³s {tentativa} tentativa(s)!")
        sys.exit(0)
    except psycopg2.OperationalError:
        print(f"  â†»  Banco ainda nÃ£o pronto... ({tentativa}/30)")
        time.sleep(1)

print("  âŒ PostgreSQL nÃ£o ficou disponÃ­vel em 30 segundos. Abortando.")
sys.exit(1)
PYEOF

# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# ETAPA 2: Criar migraÃ§Ãµes para mudanÃ§as nos models
# makemigrations detecta alteraÃ§Ãµes nos models e gera os
# arquivos de migraÃ§Ã£o automaticamente. Ã‰ seguro rodar sempre.
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
echo ""
echo "â³ [2/4] Gerando migraÃ§Ãµes (makemigrations)..."
python manage.py makemigrations --noinput
echo "  âœ… MigraÃ§Ãµes geradas!"

# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# ETAPA 3: Aplicar migraÃ§Ãµes ao banco
# migrate Ã© idempotente: pode rodar toda vez sem problema.
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
echo ""
echo "â³ [3/4] Aplicando migraÃ§Ãµes (migrate)..."
python manage.py migrate --noinput
echo "  âœ… MigraÃ§Ãµes aplicadas!"

# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# ETAPA 4: Carregar dados iniciais com load.py
# Verifica se algum modelo do app 'core' jÃ¡ tem dados.
# Se SIM â†’ pula (evita duplicatas).
# Se NÃƒO â†’ executa load.py.
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
echo ""
echo "â³ [4/4] Verificando dados iniciais..."

python << 'PYEOF'
import os, sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tcc_project.settings')

import django
django.setup()

from django.apps import apps

# Checa se qualquer modelo do app 'core' jÃ¡ tem registros
tem_dados = any(
    model.objects.exists()
    for model in apps.get_app_config('core').get_models()
)

if tem_dados:
    print("  â„¹ï¸  Dados jÃ¡ existem no banco. Pulando load.py.")
else:
    print("  ðŸ“¦ Banco vazio detectado. Executando load.py...")
    try:
        with open('load.py', 'r') as f:
            exec(f.read(), {'__name__': '__main__'})
        print("  âœ… Dados iniciais carregados com sucesso!")
    except FileNotFoundError:
        print("  â„¹ï¸  Arquivo load.py nÃ£o encontrado. Pulando.")
    except Exception as e:
        print(f"  âŒ Erro ao executar load.py: {e}")
        sys.exit(1)
PYEOF

# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SERVIDOR
# O "exec" substitui o processo do shell pelo Python,
# garantindo que Ctrl+C e sinais Docker funcionem corretamente.
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
echo ""
echo "â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”"
echo "  ðŸŒ API rodando em http://localhost:8000"
echo "â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”"
echo ""

exec python manage.py runserver 0.0.0.0:8000