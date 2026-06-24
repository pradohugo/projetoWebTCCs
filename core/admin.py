from django.contrib import admin
from .models import UnidadeAcademica, Departamento, Curso, Aluno, Professor, TCC

# "VER O SITE" no header do admin aponta para o frontend React
admin.site.site_url = 'http://localhost:5174'

@admin.register(UnidadeAcademica)
class UnidadeAcademicaAdmin(admin.ModelAdmin):
    list_display = ('nome', 'sigla')
    view_on_site = False

@admin.register(Departamento)
class DepartamentoAdmin(admin.ModelAdmin):
    list_display = ('nome', 'sigla', 'unidade_academica')
    view_on_site = False

@admin.register(Curso)
class CursoAdmin(admin.ModelAdmin):
    list_display = ('nome', 'sigla', 'codigo')
    view_on_site = False

@admin.register(Aluno)
class AlunoAdmin(admin.ModelAdmin):
    list_display = ('nome', 'matricula', 'curso')
    view_on_site = False

@admin.register(Professor)
class ProfessorAdmin(admin.ModelAdmin):
    list_display = ('nome', 'departamento')
    view_on_site = False

@admin.register(TCC)
class TCCAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'aluno', 'orientador', 'status', 'tipo', 'semestre_letivo_defesa')
    list_filter = ('status', 'tipo', 'semestre_letivo_defesa', 'idioma')
    search_fields = ('titulo', 'resumo', 'palavras_chave')
    view_on_site = False
