const THEME_KEY = 'sgp_theme_pref';

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) {
        btn.textContent = theme === 'dark' ? '☀️ Tema Claro' : '🌙 Tema Escuro';
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
}

applyTheme(localStorage.getItem(THEME_KEY) || 'light');

const DB_KEY = 'sgp_database_clean_v2';

const INITIAL_DATA = {
    tbUsuarios: [
        { usuario_id: 1, nome: 'Carlos Mendes', login: 'carlos.gp', papel: 'Gerente de Projetos', atualizado_em: '2026-11-10', atualizado_por: 1 },
        { usuario_id: 2, nome: 'Mariana Silva', login: 'mariana.dev', papel: 'Membro da Equipe', atualizado_em: '2026-11-12', atualizado_por: 1 },
        { usuario_id: 3, nome: 'Roberto Almeida', login: 'roberto.sponsor', papel: 'Sponsor / Stakeholder', atualizado_em: '2026-11-15', atualizado_por: 1 },
        { usuario_id: 4, nome: 'Administrador Geral', login: 'admin.sistema', papel: 'Administrador do Sistema', atualizado_em: '2026-11-01', atualizado_por: 4 }
    ],
    tbPessoaTipo: [
        { pessoa_tipo_id: 1, nome: 'Cliente' },
        { pessoa_tipo_id: 2, nome: 'Colaborador / Equipe' },
        { pessoa_tipo_id: 3, nome: 'Sponsor' }
    ],
    tbPessoas: [
        { pessoa_id: 1, nome: 'Banco Atlântico S.A.', cpf: '12.345.678-01', nascimento: '1998-05-14', telefone: '(11) 3004-8890', pessoa_tipo_id: 1, atualizado_por: 4, atualizado_em: '2026-11-02' },
        { pessoa_id: 2, nome: 'Hospital Vida Plena', cpf: '98.765.432-02', nascimento: '2004-09-22', telefone: '(85) 3261-4400', pessoa_tipo_id: 1, atualizado_por: 1, atualizado_em: '2026-11-05' },
        { pessoa_id: 3, nome: 'Mariana Silva', cpf: '384.910.228-45', nascimento: '1994-07-19', telefone: '(85) 99812-3344', pessoa_tipo_id: 2, atualizado_por: 4, atualizado_em: '2026-11-03' },
        { pessoa_id: 4, nome: 'Lucas Teixeira', cpf: '512.604.779-10', nascimento: '1991-11-30', telefone: '(11) 98765-4321', pessoa_tipo_id: 2, atualizado_por: 1, atualizado_em: '2026-11-04' }
    ],
    tbProjetoTipo: [
        { projeto_tipo_id: 1, descricao: 'Desenvolvimento de Software' },
        { projeto_tipo_id: 2, descricao: 'Infraestrutura Cloud' },
        { projeto_tipo_id: 3, descricao: 'Consultoria & BI' }
    ],
    tbProjeto: [
        {
            projeto_id: 101,
            nome: 'Portal Open Finance & Pix',
            data_inicio: '2026-09-01',
            data_fim: '2026-12-20',
            cliente_id: 1,
            projeto_tipo_id: 1,
            valor: 250000.00,
            status: 'Em Andamento',
            atualizado_em: '2026-11-28',
            atualizado_por: 1
        },
        {
            projeto_id: 102,
            nome: 'Prontuário Eletrônico em Nuvem',
            data_inicio: '2026-08-15',
            data_fim: '2026-12-10',
            cliente_id: 2,
            projeto_tipo_id: 2,
            valor: 420000.00,
            status: 'Atenção',
            atualizado_em: '2026-11-29',
            atualizado_por: 1
        },
        {
            projeto_id: 103,
            nome: 'Dashboard Executivo de Indicadores',
            data_inicio: '2026-07-01',
            data_fim: '2026-11-15',
            cliente_id: 1,
            projeto_tipo_id: 3,
            valor: 95000.00,
            status: 'Concluído',
            atualizado_em: '2026-11-15',
            atualizado_por: 3
        }
    ],
    tarefas: [
        { id: 1, projeto_id: 101, titulo: 'Arquitetura e APIs Pix', responsavel_id: 3, tipo: 'Tarefa', progresso: 100 },
        { id: 2, projeto_id: 101, titulo: 'Entrega Homologação BACEN', responsavel_id: 4, tipo: 'Marco', progresso: 75 },
        { id: 3, projeto_id: 102, titulo: 'Migração Base de Dados Médicos', responsavel_id: 3, tipo: 'Tarefa', progresso: 50 },
        { id: 4, projeto_id: 103, titulo: 'Aceite Final do Sponsor', responsavel_id: 4, tipo: 'Marco', progresso: 100 }
    ],
    riscos: [
        { id: 1, projeto_id: 102, descricao: 'Atraso na conversão de dados legados', impacto: 'Alto', mitigacao: 'Executar carga incremental nos finais de semana', status: 'Ativo' },
        { id: 2, projeto_id: 101, descricao: 'Atualização normativa do Open Finance', impacto: 'Médio', mitigacao: 'Reservar 40h técnicas na sprint final', status: 'Monitorando' }
    ]
};

let db = JSON.parse(localStorage.getItem(DB_KEY)) || structuredClone(INITIAL_DATA);
const activeUserId = 1;
let currentTab = 'projetos';
let searchFilter = '';
let statusFilter = '';

function saveDB() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function resetDatabase() {
    db = structuredClone(INITIAL_DATA);
    saveDB();
    renderCurrentTab();
    showToast('Dados iniciais restaurados com sucesso!');
}

const today = () => new Date().toISOString().slice(0, 10);
const formatBRL = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const formatDate = (d) => d ? d.split('-').reverse().join('/') : '—';

const getUsuarioNome = (id) => db.tbUsuarios.find(u => u.usuario_id == id)?.nome || '—';
const getPessoaNome = (id) => db.tbPessoas.find(p => p.pessoa_id == id)?.nome || '—';
const getPessoaTipo = (id) => db.tbPessoaTipo.find(t => t.pessoa_tipo_id == id)?.nome || '—';
const getProjetoTipo = (id) => db.tbProjetoTipo.find(t => t.projeto_tipo_id == id)?.descricao || '—';
const getProjetoNome = (id) => db.tbProjeto.find(p => p.projeto_id == id)?.nome || '—';

function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.display = 'none'; }, 2800);
}

function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBackdrop').classList.add('open');
}

function closeModal() {
    document.getElementById('modalBackdrop').classList.remove('open');
}

function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    renderCurrentTab();
}

function renderCurrentTab() {
    const view = document.getElementById('appView');
    if (currentTab === 'projetos') view.innerHTML = renderProjetos();
    else if (currentTab === 'tarefas') view.innerHTML = renderTarefas();
    else if (currentTab === 'riscos') view.innerHTML = renderRiscos();
    else if (currentTab === 'cadastros') view.innerHTML = renderCadastros();
}

function renderProjetos() {
    const totalValor = db.tbProjeto.reduce((acc, p) => acc + Number(p.valor || 0), 0);
    const emAndamento = db.tbProjeto.filter(p => p.status === 'Em Andamento').length;
    const emAtencao = db.tbProjeto.filter(p => p.status === 'Atenção').length;
    const concluidos = db.tbProjeto.filter(p => p.status === 'Concluído').length;

    const filtrados = db.tbProjeto.filter(p => {
        const matchText = p.nome.toLowerCase().includes(searchFilter.toLowerCase()) ||
                          getPessoaNome(p.cliente_id).toLowerCase().includes(searchFilter.toLowerCase());
        const matchStatus = !statusFilter || p.status === statusFilter;
        return matchText && matchStatus;
    });

    const statusBadge = (st) => {
        if (st === 'Concluído') return '<span class="badge badge-success">Concluído</span>';
        if (st === 'Atenção') return '<span class="badge badge-warning">Atenção</span>';
        return '<span class="badge badge-primary">Em Andamento</span>';
    };

    return `
        <div class="kpi-grid">
            <div class="card">
                <div class="kpi-label">Total de Projetos</div>
                <div class="kpi-value">${db.tbProjeto.length}</div>
            </div>
            <div class="card">
                <div class="kpi-label">Orçamento Total</div>
                <div class="kpi-value">${formatBRL(totalValor)}</div>
            </div>
            <div class="card">
                <div class="kpi-label">Em Andamento / Atenção</div>
                <div class="kpi-value">${emAndamento} / ${emAtencao}</div>
            </div>
            <div class="card">
                <div class="kpi-label">Concluídos</div>
                <div class="kpi-value">${concluidos}</div>
            </div>
        </div>

        <div class="card">
            <div class="toolbar">
                <div style="display:flex; gap:0.6rem; flex-wrap:wrap; flex:1; max-width:540px;">
                    <input type="text" placeholder="Buscar projeto ou cliente..." value="${searchFilter}"
                        oninput="searchFilter=this.value; renderCurrentTab();" style="flex:1; min-width:180px;">
                    <select onchange="statusFilter=this.value; renderCurrentTab();" style="width:165px;">
                        <option value="">Todos os Status</option>
                        <option value="Em Andamento" ${statusFilter==='Em Andamento'?'selected':''}>Em Andamento</option>
                        <option value="Atenção" ${statusFilter==='Atenção'?'selected':''}>Atenção</option>
                        <option value="Concluído" ${statusFilter==='Concluído'?'selected':''}>Concluído</option>
                    </select>
                </div>
                <button class="btn btn-primary" onclick="modalNovoProjeto()">+ Novo Projeto</button>
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Projeto</th>
                            <th>Cliente</th>
                            <th>Tipo</th>
                            <th>Período</th>
                            <th>Valor</th>
                            <th>Status</th>
                            <th>Auditoria</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filtrados.length ? filtrados.map(p => `
                            <tr>
                                <td>#${p.projeto_id}</td>
                                <td><strong>${p.nome}</strong></td>
                                <td>${getPessoaNome(p.cliente_id)}</td>
                                <td>${getProjetoTipo(p.projeto_tipo_id)}</td>
                                <td>${formatDate(p.data_inicio)} a ${formatDate(p.data_fim)}</td>
                                <td>${formatBRL(p.valor)}</td>
                                <td>${statusBadge(p.status)}</td>
                                <td style="font-size:0.75rem; color:var(--text-secondary);">
                                    ${getUsuarioNome(p.atualizado_por)}<br>${formatDate(p.atualizado_em)}
                                </td>
                                <td>
                                    <button class="btn btn-sm" onclick="modalNovoProjeto(${p.projeto_id})">Editar</button>
                                    <button class="btn btn-sm btn-danger" onclick="excluirProjeto(${p.projeto_id})">Excluir</button>
                                </td>
                            </tr>
                        `).join('') : '<tr><td colspan="9" style="text-align:center; color:var(--text-muted);">Nenhum projeto encontrado.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function modalNovoProjeto(editId = null) {
    const proj = editId ? db.tbProjeto.find(p => p.projeto_id === editId) : null;
    const clientes = db.tbPessoas.filter(p => p.pessoa_tipo_id == 1);

    openModal(proj ? `Editar Projeto #${proj.projeto_id}` : 'Novo Projeto (tbProjeto)', `
        <form onsubmit="salvarProjeto(event, ${editId})">
            <div class="form-group">
                <label>Nome do Projeto</label>
                <input id="p_nome" required value="${proj ? proj.nome : ''}" placeholder="Ex: Sistema Integrado ERP">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Cliente (cliente_id)</label>
                    <select id="p_cliente" required>
                        ${clientes.map(c => `<option value="${c.pessoa_id}" ${proj && proj.cliente_id == c.pessoa_id ? 'selected' : ''}>${c.nome}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Tipo (projeto_tipo_id)</label>
                    <select id="p_tipo" required>
                        ${db.tbProjetoTipo.map(t => `<option value="${t.projeto_tipo_id}" ${proj && proj.projeto_tipo_id == t.projeto_tipo_id ? 'selected' : ''}>${t.descricao}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Data Início (data_inicio)</label>
                    <input type="date" id="p_inicio" required value="${proj ? proj.data_inicio : today()}">
                </div>
                <div class="form-group">
                    <label>Data Fim (data_fim)</label>
                    <input type="date" id="p_fim" required value="${proj ? proj.data_fim : today()}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Valor (R$)</label>
                    <input type="number" step="0.01" id="p_valor" required value="${proj ? proj.valor : '50000'}">
                </div>
                <div class="form-group">
                    <label>Status / Semáforo</label>
                    <select id="p_status">
                        <option value="Em Andamento" ${proj && proj.status === 'Em Andamento' ? 'selected' : ''}>Em Andamento</option>
                        <option value="Atenção" ${proj && proj.status === 'Atenção' ? 'selected' : ''}>Atenção</option>
                        <option value="Concluído" ${proj && proj.status === 'Concluído' ? 'selected' : ''}>Concluído</option>
                    </select>
                </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1rem;">
                <button type="button" class="btn" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Salvar Projeto</button>
            </div>
        </form>
    `);
}

function salvarProjeto(e, editId) {
    e.preventDefault();
    const payload = {
        nome: document.getElementById('p_nome').value.trim(),
        cliente_id: Number(document.getElementById('p_cliente').value),
        projeto_tipo_id: Number(document.getElementById('p_tipo').value),
        data_inicio: document.getElementById('p_inicio').value,
        data_fim: document.getElementById('p_fim').value,
        valor: Number(document.getElementById('p_valor').value),
        status: document.getElementById('p_status').value,
        atualizado_em: today(),
        atualizado_por: activeUserId
    };

    if (editId) {
        const idx = db.tbProjeto.findIndex(p => p.projeto_id === editId);
        db.tbProjeto[idx] = { ...db.tbProjeto[idx], ...payload };
        showToast('Projeto atualizado!');
    } else {
        const nextId = Math.max(...db.tbProjeto.map(p => p.projeto_id), 100) + 1;
        db.tbProjeto.push({ projeto_id: nextId, ...payload });
        showToast('Novo projeto cadastrado!');
    }
    saveDB();
    closeModal();
    renderCurrentTab();
}

function excluirProjeto(id) {
    db.tbProjeto = db.tbProjeto.filter(p => p.projeto_id !== id);
    db.tarefas = db.tarefas.filter(t => t.projeto_id !== id);
    db.riscos = db.riscos.filter(r => r.projeto_id !== id);
    saveDB();
    renderCurrentTab();
    showToast('Projeto removido.');
}

function renderTarefas() {
    return `
        <div class="card">
            <div class="toolbar">
                <div>
                    <h2 style="font-size:1.05rem;">Estrutura de Tarefas e Marcos (WBS)</h2>
                    <p style="font-size:0.82rem; color:var(--text-secondary);">Acompanhamento de entregas e percentual concluído</p>
                </div>
                <button class="btn btn-primary" onclick="modalNovaTarefa()">+ Nova Tarefa / Marco</button>
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Projeto</th>
                            <th>Tipo</th>
                            <th>Atividade / Entrega</th>
                            <th>Responsável</th>
                            <th style="width:180px;">Progresso</th>
                            <th>Ações Rápidas</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${db.tarefas.map(t => `
                            <tr>
                                <td>${getProjetoNome(t.projeto_id)}</td>
                                <td><span class="badge ${t.tipo === 'Marco' ? 'badge-warning' : 'badge-primary'}">${t.tipo}</span></td>
                                <td><strong>${t.titulo}</strong></td>
                                <td>${getPessoaNome(t.responsavel_id)}</td>
                                <td>
                                    <div style="display:flex; align-items:center; gap:0.5rem;">
                                        <div class="progress-bar"><div class="progress-fill" style="width:${t.progresso}%"></div></div>
                                        <span style="font-size:0.78rem; font-weight:600;">${t.progresso}%</span>
                                    </div>
                                </td>
                                <td>
                                    <button class="btn btn-sm" onclick="atualizarProgresso(${t.id}, 25)">+25%</button>
                                    <button class="btn btn-sm" onclick="atualizarProgresso(${t.id}, 100)">Concluir</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function modalNovaTarefa() {
    const equipe = db.tbPessoas.filter(p => p.pessoa_tipo_id == 2);
    openModal('Nova Tarefa ou Marco', `
        <form onsubmit="salvarTarefa(event)">
            <div class="form-group">
                <label>Projeto</label>
                <select id="t_projeto" required>
                    ${db.tbProjeto.map(p => `<option value="${p.projeto_id}">${p.nome}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Título da Tarefa / Marco</label>
                <input id="t_titulo" required placeholder="Ex: Homologação com Usuário">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Tipo</label>
                    <select id="t_tipo">
                        <option value="Tarefa">Tarefa</option>
                        <option value="Marco">Marco (Entrega)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Responsável</label>
                    <select id="t_resp">
                        ${equipe.map(e => `<option value="${e.pessoa_id}">${e.nome}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1rem;">
                <button type="button" class="btn" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Adicionar</button>
            </div>
        </form>
    `);
}

function salvarTarefa(e) {
    e.preventDefault();
    db.tarefas.push({
        id: Date.now(),
        projeto_id: Number(document.getElementById('t_projeto').value),
        titulo: document.getElementById('t_titulo').value.trim(),
        tipo: document.getElementById('t_tipo').value,
        responsavel_id: Number(document.getElementById('t_resp').value),
        progresso: 0
    });
    saveDB();
    closeModal();
    renderCurrentTab();
    showToast('Atividade adicionada!');
}

function atualizarProgresso(id, delta) {
    const t = db.tarefas.find(x => x.id === id);
    if (!t) return;
    t.progresso = delta === 100 ? 100 : Math.min(100, t.progresso + delta);
    saveDB();
    renderCurrentTab();
    showToast(`Progresso atualizado para ${t.progresso}%`);
}

function renderRiscos() {
    return `
        <div class="card">
            <div class="toolbar">
                <div>
                    <h2 style="font-size:1.05rem;">Matriz de Riscos e Impedimentos</h2>
                    <p style="font-size:0.82rem; color:var(--text-secondary);">Identificação e planos de mitigação</p>
                </div>
                <button class="btn btn-primary" onclick="modalNovoRisco()">+ Registrar Risco</button>
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Projeto</th>
                            <th>Descrição do Risco</th>
                            <th>Impacto</th>
                            <th>Plano de Mitigação</th>
                            <th>Status</th>
                            <th>Ação</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${db.riscos.map(r => `
                            <tr>
                                <td>${getProjetoNome(r.projeto_id)}</td>
                                <td><strong>${r.descricao}</strong></td>
                                <td><span class="badge ${r.impacto === 'Alto' ? 'badge-danger' : 'badge-warning'}">${r.impacto}</span></td>
                                <td>${r.mitigacao}</td>
                                <td><span class="badge ${r.status === 'Mitigado' ? 'badge-success' : 'badge-primary'}">${r.status}</span></td>
                                <td>
                                    ${r.status !== 'Mitigado' ? `<button class="btn btn-sm" onclick="mitigarRisco(${r.id})">Mitigar</button>` : '—'}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function modalNovoRisco() {
    openModal('Registrar Novo Risco', `
        <form onsubmit="salvarRisco(event)">
            <div class="form-group">
                <label>Projeto</label>
                <select id="r_projeto" required>
                    ${db.tbProjeto.map(p => `<option value="${p.projeto_id}">${p.nome}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Descrição do Risco</label>
                <input id="r_desc" required placeholder="Ex: Indisponibilidade de ambiente externo">
            </div>
            <div class="form-group">
                <label>Nível de Impacto</label>
                <select id="r_impacto">
                    <option value="Alto">Alto</option>
                    <option value="Médio">Médio</option>
                    <option value="Baixo">Baixo</option>
                </select>
            </div>
            <div class="form-group">
                <label>Ação de Mitigação</label>
                <input id="r_mitigacao" required placeholder="Ex: Configurar ambiente mock local">
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1rem;">
                <button type="button" class="btn" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Salvar Risco</button>
            </div>
        </form>
    `);
}

function salvarRisco(e) {
    e.preventDefault();
    db.riscos.push({
        id: Date.now(),
        projeto_id: Number(document.getElementById('r_projeto').value),
        descricao: document.getElementById('r_desc').value.trim(),
        impacto: document.getElementById('r_impacto').value,
        mitigacao: document.getElementById('r_mitigacao').value.trim(),
        status: 'Ativo'
    });
    saveDB();
    closeModal();
    renderCurrentTab();
    showToast('Risco registrado!');
}

function mitigarRisco(id) {
    const r = db.riscos.find(x => x.id === id);
    if (r) r.status = 'Mitigado';
    saveDB();
    renderCurrentTab();
    showToast('Risco marcado como mitigado!');
}

function renderCadastros() {
    return `
        <div class="card" style="margin-bottom:1.25rem;">
            <div class="toolbar">
                <div>
                    <h2 style="font-size:1.05rem;">Pessoas & Clientes (cadastro.tbPessoas)</h2>
                    <p style="font-size:0.82rem; color:var(--text-secondary);">Clientes, colaboradores e stakeholders cadastrados</p>
                </div>
                <button class="btn btn-primary" onclick="modalNovaPessoa()">+ Nova Pessoa</button>
            </div>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nome</th>
                            <th>CPF</th>
                            <th>Nascimento</th>
                            <th>Telefone</th>
                            <th>Tipo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${db.tbPessoas.map(p => `
                            <tr>
                                <td>#${p.pessoa_id}</td>
                                <td><strong>${p.nome}</strong></td>
                                <td>${p.cpf}</td>
                                <td>${formatDate(p.nascimento)}</td>
                                <td>${p.telefone}</td>
                                <td><span class="badge badge-primary">${getPessoaTipo(p.pessoa_tipo_id)}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="grid-2">
            <div class="card">
                <div class="toolbar">
                    <h3 style="font-size:0.95rem;">Tipos de Projeto (tbProjetoTipo)</h3>
                    <button class="btn btn-sm btn-primary" onclick="modalNovoTipoProjeto()">+ Tipo</button>
                </div>
                <table>
                    <thead><tr><th>ID</th><th>Descrição</th></tr></thead>
                    <tbody>
                        ${db.tbProjetoTipo.map(t => `<tr><td>#${t.projeto_tipo_id}</td><td>${t.descricao}</td></tr>`).join('')}
                    </tbody>
                </table>
            </div>

            <div class="card">
                <div class="toolbar">
                    <h3 style="font-size:0.95rem;">Usuários (seguranca.tbUsuarios)</h3>
                    <button class="btn btn-sm btn-primary" onclick="modalNovoUsuario()">+ Usuário</button>
                </div>
                <table>
                    <thead><tr><th>ID</th><th>Nome</th><th>Login</th><th>Papel</th></tr></thead>
                    <tbody>
                        ${db.tbUsuarios.map(u => `<tr><td>#${u.usuario_id}</td><td>${u.nome}</td><td>${u.login}</td><td>${u.papel}</td></tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function modalNovaPessoa() {
    openModal('Cadastrar Pessoa (cadastro.tbPessoas)', `
        <form onsubmit="salvarPessoa(event)">
            <div class="form-group">
                <label>Nome Completo / Razão Social</label>
                <input id="pes_nome" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>CPF</label>
                    <input id="pes_cpf" required placeholder="000.000.000-00">
                </div>
                <div class="form-group">
                    <label>Nascimento</label>
                    <input type="date" id="pes_nasc" required value="1995-01-01">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Telefone</label>
                    <input id="pes_tel" required placeholder="(85) 99999-0000">
                </div>
                <div class="form-group">
                    <label>Tipo de Pessoa</label>
                    <select id="pes_tipo">
                        ${db.tbPessoaTipo.map(t => `<option value="${t.pessoa_tipo_id}">${t.nome}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1rem;">
                <button type="button" class="btn" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Salvar</button>
            </div>
        </form>
    `);
}

function salvarPessoa(e) {
    e.preventDefault();
    const cpf = document.getElementById('pes_cpf').value.trim();
    if (db.tbPessoas.some(p => p.cpf === cpf)) {
        showToast('Erro: CPF já cadastrado no sistema!');
        return;
    }
    const nextId = Math.max(...db.tbPessoas.map(p => p.pessoa_id), 0) + 1;
    db.tbPessoas.push({
        pessoa_id: nextId,
        nome: document.getElementById('pes_nome').value.trim(),
        cpf,
        nascimento: document.getElementById('pes_nasc').value,
        telefone: document.getElementById('pes_tel').value.trim(),
        pessoa_tipo_id: Number(document.getElementById('pes_tipo').value),
        atualizado_por: activeUserId,
        atualizado_em: today()
    });
    saveDB();
    closeModal();
    renderCurrentTab();
    showToast('Pessoa cadastrada!');
}

function modalNovoTipoProjeto() {
    openModal('Novo Tipo de Projeto', `
        <form onsubmit="salvarTipoProjeto(event)">
            <div class="form-group">
                <label>Descrição</label>
                <input id="tp_desc" required placeholder="Ex: Segurança da Informação">
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
                <button type="button" class="btn" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Salvar</button>
            </div>
        </form>
    `);
}

function salvarTipoProjeto(e) {
    e.preventDefault();
    const nextId = Math.max(...db.tbProjetoTipo.map(x => x.projeto_tipo_id), 0) + 1;
    db.tbProjetoTipo.push({
        projeto_tipo_id: nextId,
        descricao: document.getElementById('tp_desc').value.trim()
    });
    saveDB();
    closeModal();
    renderCurrentTab();
    showToast('Tipo de projeto adicionado!');
}

function modalNovoUsuario() {
    openModal('Novo Usuário (seguranca.tbUsuarios)', `
        <form onsubmit="salvarUsuario(event)">
            <div class="form-group">
                <label>Nome</label>
                <input id="u_nome" required>
            </div>
            <div class="form-group">
                <label>Login (UNIQUE)</label>
                <input id="u_login" required>
            </div>
            <div class="form-group">
                <label>Papel / Ator</label>
                <select id="u_papel">
                    <option value="Gerente de Projetos">Gerente de Projetos</option>
                    <option value="Membro da Equipe">Membro da Equipe</option>
                    <option value="Sponsor / Stakeholder">Sponsor / Stakeholder</option>
                    <option value="PMO / Coordenador">PMO / Coordenador</option>
                    <option value="Administrador do Sistema">Administrador do Sistema</option>
                </select>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
                <button type="button" class="btn" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Salvar</button>
            </div>
        </form>
    `);
}

function salvarUsuario(e) {
    e.preventDefault();
    const login = document.getElementById('u_login').value.trim();
    if (db.tbUsuarios.some(u => u.login === login)) {
        showToast('Erro: Login já existe!');
        return;
    }
    const nextId = Math.max(...db.tbUsuarios.map(x => x.usuario_id), 0) + 1;
    db.tbUsuarios.push({
        usuario_id: nextId,
        nome: document.getElementById('u_nome').value.trim(),
        login,
        papel: document.getElementById('u_papel').value,
        atualizado_em: today(),
        atualizado_por: activeUserId
    });
    saveDB();
    closeModal();
    renderCurrentTab();
    showToast('Usuário cadastrado!');
}

window.onload = function () {
    renderCurrentTab();
};
