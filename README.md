# SGP | Sistema de Gestão de Projetos

Aplicação web desenvolvida para controle e acompanhamento de projetos, tarefas, marcos, riscos e cadastros base, construída com **HTML5**, **CSS3** e **JavaScript puro (Vanilla JS)** e persistência local via `localStorage`.

## Funcionalidades

- **Projetos & Painel (`tbProjeto`)**:
  - Indicadores consolidados (KPIs) de total de projetos, orçamento total, projetos em andamento/atenção e concluídos.
  - Busca dinâmica por nome do projeto ou cliente e filtro por status.
  - Cadastro, edição e exclusão de projetos com registro automático de auditoria.
- **Tarefas & Marcos (WBS)**:
  - Gerenciamento de tarefas e entregas vinculadas a cada projeto.
  - Atualização rápida de progresso (`+25%` e `Concluir`).
- **Matriz de Riscos**:
  - Registro de riscos e impedimentos com classificação de impacto, plano de mitigação e controle de status.
- **Cadastros Base**:
  - Gerenciamento de pessoas e clientes (`cadastro.tbPessoas`), tipos de projeto (`tbProjetoTipo`) e usuários (`seguranca.tbUsuarios`).
- **Interface Adaptável**:
  - Alternância entre **Tema Claro** e **Tema Escuro** com preferência salva no navegador.

## Tecnologias Utilizadas

- **HTML5**: Estrutura semântica da aplicação e modais.
- **CSS3**: Estilização responsiva com variáveis CSS (`:root` e `[data-theme="dark"]`), Grid e Flexbox.
- **JavaScript (ES6+)**: Manipulação do DOM, regras de negócio e armazenamento local via `localStorage`.

## Como Executar

1. Clone este repositório:
   
```bash
   git clone [https://github.com/seu-usuario/sistema-gestao-projetos.git](https://github.com/seu-usuario/sistema-gestao-projetos.git)
