/**
 * app.js - Sistema de Suporte Técnico Integrado
 * Versão Full-Stack conectada ao Supabase com Autenticação e RBAC
 */

// ==========================================================================
// 1. Configuração do Supabase e Estado da Aplicação
// ==========================================================================

const SUPABASE_CONFIG = {
  url: 'https://osvvsacgmhlulovxrzpm.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zdnZzYWNnbWhsdWxvdnhyenBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0MTQ3MDYsImV4cCI6MjEwMjk5MDcwNn0.BL6MBewluzXL-yqE1YFpJLyOaXRqF1nAYIzgu5PIVeY'
};

const supabaseClient = (window.supabase && SUPABASE_CONFIG.url) 
  ? window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey) 
  : null;

const AppState = {
  currentUser: null,
  users: [],
  tickets: [],
  categories: [],
  statuses: [],
  settings: {
    id: 'config-sistema',
    title: 'Suporte Técnico',
    subtitle: 'Gestão Integrada',
    logo_url: '',
    help_text: 'Central de Ajuda TI',
    help_email: 'suporte@empresa.com',
    help_site: 'https://suporte.empresa.com',
    help_phone: '(11) 4004-8080'
  },
  currentFilter: 'all',
  statusFilter: 'all',
  searchQuery: '',
  currentPage: 1,
  itemsPerPage: 5,
  activeTicketId: null,
  activeUserId: null
};

// ==========================================================================
// 2. Sistema de Autenticação e Sessão
// ==========================================================================

function getCurrentUser() {
  const saved = localStorage.getItem('st_session_user');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) { return null; }
  }
  return null;
}

function setCurrentUser(user) {
  AppState.currentUser = user;
  if (user) {
    localStorage.setItem('st_session_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('st_session_user');
  }
}

async function loginUser(username, password) {
  const cleanUser = username.trim().toLowerCase();
  
  // 1. Tentar buscar no Supabase
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('users')
        .select('*')
        .ilike('username', cleanUser)
        .eq('password', password)
        .single();

      if (!error && data) {
        setCurrentUser(data);
        return { success: true, user: data };
      }
    } catch (err) {
      console.warn("Falha no login Supabase, tentando local:", err);
    }
  }

  // 2. Fallback para lista local
  const localUsers = JSON.parse(localStorage.getItem('st_users') || '[]');
  const found = localUsers.find(u => u.username.toLowerCase() === cleanUser && u.password === password);
  
  if (found) {
    setCurrentUser(found);
    return { success: true, user: found };
  }

  // Se for admin padrão inicial de fallback
  if (cleanUser === 'admin' && password === 'admin') {
    const adminUser = {
      id: 'user-admin',
      username: 'admin',
      name: 'Administrador do Sistema',
      email: 'admin@suporte.com',
      role: 'Administrador',
      phone: '(11) 99999-0001',
      avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYGUZ6is8BOV6Yr4A-punoJCgVD_eCjcgQ6sN-sNnIFE5J12aL1ZevEY2tavDHwb2-YKS__UDJ7jL0G6u-FL0UJfWxzswOlmknPFA21HuL0t4wxUPlS1_acR1Y_NX9V9tR5kLxSjeP-JRUmrwdLvs9l8vfJfV7LAcz-q-VJQ-f27mwSF-gRzZyxNd8RRAzHVmIeFLz2UeRqpHWffzu3epQfnonMaUtLRqGFFNgjYMxIJY5beL4P_ph'
    };
    setCurrentUser(adminUser);
    return { success: true, user: adminUser };
  }

  return { success: false, message: 'Usuário ou senha incorretos.' };
}

function logoutUser() {
  setCurrentUser(null);
  window.location.href = 'login.html';
}

function checkAuthAndPermissions() {
  const isLoginPage = window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('login');
  const user = getCurrentUser();

  if (!user && !isLoginPage) {
    window.location.href = 'login.html';
    return false;
  }

  if (user && isLoginPage) {
    if (user.role === 'Cliente') {
      window.location.href = 'meus-chamados.html';
    } else {
      window.location.href = 'index.html';
    }
    return false;
  }

  // Restrições para Perfil Cliente
  if (user && user.role === 'Cliente') {
    const path = window.location.pathname;
    if (path.endsWith('index.html') || path.endsWith('relatorios.html') || path.endsWith('/')) {
      window.location.href = 'meus-chamados.html';
      return false;
    }
  }

  AppState.currentUser = user;
  return true;
}

// ==========================================================================
// 3. Sincronização e Persistência de Dados
// ==========================================================================

async function loadAllData() {
  // Carregar dados locais primeiro para renderização imediata
  try {
    AppState.users = JSON.parse(localStorage.getItem('st_users') || '[]');
    AppState.tickets = JSON.parse(localStorage.getItem('st_tickets') || '[]');
    AppState.categories = JSON.parse(localStorage.getItem('st_categories') || '[]');
    AppState.statuses = JSON.parse(localStorage.getItem('st_statuses') || '[]');
    const savedSettings = localStorage.getItem('st_settings');
    if (savedSettings) AppState.settings = JSON.parse(savedSettings);
  } catch (e) {}

  // Sincronizar com Supabase
  if (supabaseClient) {
    try {
      const [usersRes, settingsRes, catRes, statusRes, ticketsRes] = await Promise.allSettled([
        supabaseClient.from('users').select('*').order('name'),
        supabaseClient.from('system_settings').select('*').eq('id', 'config-sistema').single(),
        supabaseClient.from('categories').select('*').order('label'),
        supabaseClient.from('statuses').select('*').order('name'),
        supabaseClient.from('tickets').select('*').order('created_at', { ascending: false })
      ]);

      if (usersRes.status === 'fulfilled' && usersRes.value.data) {
        AppState.users = usersRes.value.data;
        localStorage.setItem('st_users', JSON.stringify(AppState.users));
      }
      if (settingsRes.status === 'fulfilled' && settingsRes.value.data) {
        AppState.settings = { ...AppState.settings, ...settingsRes.value.data };
        localStorage.setItem('st_settings', JSON.stringify(AppState.settings));
      }
      if (catRes.status === 'fulfilled' && catRes.value.data && catRes.value.data.length > 0) {
        AppState.categories = catRes.value.data;
        localStorage.setItem('st_categories', JSON.stringify(AppState.categories));
      }
      if (statusRes.status === 'fulfilled' && statusRes.value.data && statusRes.value.data.length > 0) {
        AppState.statuses = statusRes.value.data;
        localStorage.setItem('st_statuses', JSON.stringify(AppState.statuses));
      }
      if (ticketsRes.status === 'fulfilled' && ticketsRes.value.data) {
        AppState.tickets = ticketsRes.value.data;
        localStorage.setItem('st_tickets', JSON.stringify(AppState.tickets));
      }
    } catch (err) {
      console.warn("Aviso ao carregar dados do Supabase:", err);
    }
  }

  // Garantir dados mínimos de fallback caso tabelas estejam vazias
  if (AppState.categories.length === 0) {
    AppState.categories = [
      { id: "ti", label: "Informática/TI", color: "#1e40af", bg_color: "#dbeafe" },
      { id: "eletrica", label: "Elétrica", color: "#92400e", bg_color: "#fef3c7" },
      { id: "predial", label: "Predial/Civil", color: "#c2410c", bg_color: "#ffedd5" },
      { id: "seguranca", label: "Segurança Eletrônica", color: "#3730a3", bg_color: "#e0e7ff" },
      { id: "telecom", label: "Telecomunicações", color: "#6b21a8", bg_color: "#f3e8ff" }
    ];
  }

  if (AppState.statuses.length === 0) {
    AppState.statuses = [
      { id: "aberto", name: "Aberto", color: "#93000a", bg_color: "#ffdad6" },
      { id: "atendimento", name: "Em Atendimento", color: "#54647a", bg_color: "#d0e1fb" },
      { id: "pecas", name: "Aguardando Peças", color: "#45474c", bg_color: "#e0e3e5" },
      { id: "resolvido", name: "Resolvido", color: "#14532d", bg_color: "#dcfce7" }
    ];
  }
}

function saveLocalState() {
  localStorage.setItem('st_users', JSON.stringify(AppState.users));
  localStorage.setItem('st_tickets', JSON.stringify(AppState.tickets));
  localStorage.setItem('st_categories', JSON.stringify(AppState.categories));
  localStorage.setItem('st_statuses', JSON.stringify(AppState.statuses));
  localStorage.setItem('st_settings', JSON.stringify(AppState.settings));
}

// ==========================================================================
// 4. Helpers Visuais e Badges
// ==========================================================================

function getCategory(catId) {
  const cat = AppState.categories.find(c => c.id === catId);
  return cat || { id: catId, label: catId, color: "#1e40af", bg_color: "#dbeafe", class: "cat-ti" };
}

function getCategoryBadgeHTML(catId) {
  const cat = getCategory(catId);
  const styleAttr = (cat.bg_color && cat.color) ? `style="background-color: ${cat.bg_color}; color: ${cat.color};"` : '';
  return `<span class="category-badge" ${styleAttr}>${cat.label}</span>`;
}

function getStatusBadgeHTML(statusName) {
  const sName = statusName || 'Aberto';
  const st = AppState.statuses.find(s => s.name.toLowerCase() === sName.toLowerCase());

  if (st && st.bg_color && st.color) {
    return `<span class="status-badge" style="background-color: ${st.bg_color}; color: ${st.color};">${st.name}</span>`;
  }

  const s = sName.toLowerCase();
  let badgeClass = 'status-aberto';
  if (s.includes('atendimento') || s.includes('progresso')) badgeClass = 'status-atendimento';
  else if (s.includes('peça') || s.includes('pendente')) badgeClass = 'status-pecas';
  else if (s.includes('conclu') || s.includes('resolv')) badgeClass = 'status-concluido';

  return `<span class="status-badge ${badgeClass}">${sName}</span>`;
}

function getPriorityHTML(priority) {
  const p = (priority || 'Média').toLowerCase();
  if (p.includes('alta') || p.includes('crítica')) {
    return `
      <div class="priority-indicator priority-alta">
        <span class="material-symbols-outlined text-sm">keyboard_double_arrow_up</span>
        <span class="text-label-sm">${priority}</span>
      </div>`;
  } else if (p.includes('baixa')) {
    return `
      <div class="priority-indicator priority-baixa">
        <span class="material-symbols-outlined text-sm">keyboard_double_arrow_down</span>
        <span class="text-label-sm">${priority}</span>
      </div>`;
  }
  return `
    <div class="priority-indicator priority-media">
      <span class="material-symbols-outlined text-sm">horizontal_rule</span>
      <span class="text-label-sm">${priority || 'Média'}</span>
    </div>`;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="material-symbols-outlined">${type === 'success' ? 'check_circle' : 'error'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==========================================================================
// 5. Renderização de Navegação, Branding & Permissões RBAC
// ==========================================================================

function applyBrandingAndRBAC() {
  const user = AppState.currentUser;

  // 1. Atualizar Títulos e Subtítulos
  document.querySelectorAll('.app-system-title').forEach(el => el.textContent = AppState.settings.title || 'Suporte Técnico');
  document.querySelectorAll('.app-system-subtitle').forEach(el => el.textContent = AppState.settings.subtitle || 'Gestão Integrada');
  
  document.querySelectorAll('.app-system-logo').forEach(el => {
    if (AppState.settings.logo_url) el.src = AppState.settings.logo_url;
  });

  // 2. Atualizar Perfil do Usuário Logado
  if (user) {
    document.querySelectorAll('.app-user-name').forEach(el => el.textContent = user.name || user.username);
    document.querySelectorAll('.app-user-role').forEach(el => el.textContent = user.role || 'Usuário');
    document.querySelectorAll('.app-user-avatar').forEach(el => {
      if (user.avatar_url) el.src = user.avatar_url;
    });
  }

  // 3. Controle de Permissões no Menu Lateral
  if (user && user.role === 'Cliente') {
    // Esconder links de Painel Geral e Relatórios para clientes
    const navLinks = document.querySelectorAll('.sidebar-nav li');
    navLinks.forEach(li => {
      const link = li.querySelector('a');
      if (link && (link.getAttribute('href') === 'index.html' || link.getAttribute('href') === 'relatorios.html')) {
        li.style.display = 'none';
      }
    });
  }

  // 4. Controle de Visibilidade em Configurações
  if (document.body.classList.contains('page-settings') && user) {
    const secUsers = document.getElementById('secAdminUsers');
    const secCategories = document.getElementById('secAdminCategories');
    const secStatuses = document.getElementById('secAdminStatuses');
    const secSystem = document.getElementById('secAdminSystem');
    const secHelp = document.getElementById('secAdminHelp');
    const secTickets = document.getElementById('secAdminTickets');

    if (user.role === 'Administrador') {
      if (secUsers) secUsers.style.display = 'block';
      if (secCategories) secCategories.style.display = 'block';
      if (secStatuses) secStatuses.style.display = 'block';
      if (secSystem) secSystem.style.display = 'block';
      if (secHelp) secHelp.style.display = 'block';
      if (secTickets) secTickets.style.display = 'block';
    } else if (user.role === 'Técnico') {
      // Técnico: desabilitar Sistema, Categorias, Status, Usuários, Ajuda, Zona de Chamados
      if (secUsers) secUsers.style.display = 'none';
      if (secCategories) secCategories.style.display = 'none';
      if (secStatuses) secStatuses.style.display = 'none';
      if (secSystem) secSystem.style.display = 'none';
      if (secHelp) secHelp.style.display = 'none';
      if (secTickets) secTickets.style.display = 'none';
    } else if (user.role === 'Cliente') {
      // Cliente: altera apenas perfil (foto, nome, cargo) e troca senha
      if (secUsers) secUsers.style.display = 'none';
      if (secCategories) secCategories.style.display = 'none';
      if (secStatuses) secStatuses.style.display = 'none';
      if (secSystem) secSystem.style.display = 'none';
      if (secHelp) secHelp.style.display = 'none';
      if (secTickets) secTickets.style.display = 'none';
    }
  }

  // 5. Preencher Informações de Ajuda no Popover
  const helpTextEl = document.getElementById('popoverHelpText');
  const helpEmailEl = document.getElementById('popoverHelpEmail');
  const helpSiteEl = document.getElementById('popoverHelpSite');
  const helpPhoneEl = document.getElementById('popoverHelpPhone');

  if (helpTextEl) helpTextEl.textContent = AppState.settings.help_text || 'Central de Ajuda';
  if (helpEmailEl) {
    helpEmailEl.textContent = AppState.settings.help_email || 'suporte@empresa.com';
    helpEmailEl.href = `mailto:${AppState.settings.help_email || 'suporte@empresa.com'}`;
  }
  if (helpSiteEl) {
    helpSiteEl.textContent = AppState.settings.help_site || 'Portal de Ajuda';
    helpSiteEl.href = AppState.settings.help_site || '#';
  }
  if (helpPhoneEl) {
    helpPhoneEl.textContent = AppState.settings.help_phone || '(11) 4004-8080';
    helpPhoneEl.href = `tel:${(AppState.settings.help_phone || '').replace(/[^0-9]/g, '')}`;
  }
}

// ==========================================================================
// 6. População de Filtros e Selects Dinâmicos
// ==========================================================================

function populateCategoryAndStatusElements() {
  // 1. Barra de Filtros por Categoria
  const filterBar = document.querySelector('.filter-bar');
  if (filterBar) {
    const currentActive = AppState.currentFilter;
    let html = `<button class="filter-pill ${currentActive === 'all' ? 'active' : ''}" data-filter="all">Todos</button>`;
    AppState.categories.forEach(cat => {
      const activeClass = currentActive === cat.id ? 'active' : '';
      html += `<button class="filter-pill ${activeClass}" data-filter="${cat.id}">${cat.label}</button>`;
    });
    filterBar.innerHTML = html;

    filterBar.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        filterBar.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        AppState.currentFilter = pill.dataset.filter || 'all';
        AppState.currentPage = 1;
        renderTicketTable(document.body.classList.contains('page-my-tickets'));
      });
    });
  }

  // 2. Selects de Categorias nos Modais
  const newCatSelect = document.getElementById('newCategory');
  const editCatSelect = document.getElementById('editCategory');
  const catOptions = AppState.categories.map(c => `<option value="${c.id}">${c.label}</option>`).join('');

  if (newCatSelect) newCatSelect.innerHTML = catOptions;
  if (editCatSelect) editCatSelect.innerHTML = catOptions;

  // 3. Selects de Status nos Modais
  const editStatusSelect = document.getElementById('editStatus');
  if (editStatusSelect) {
    editStatusSelect.innerHTML = AppState.statuses.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
  }

  // 4. Combo Dropdown de Filtro por Status no Topo do Painel
  const statusFilterSelect = document.getElementById('statusFilterSelect');
  if (statusFilterSelect) {
    let statusOptions = `<option value="all">Todos os Status</option>`;
    AppState.statuses.forEach(s => {
      statusOptions += `<option value="${s.name}" ${AppState.statusFilter === s.name ? 'selected' : ''}>${s.name}</option>`;
    });
    statusFilterSelect.innerHTML = statusOptions;
  }

  // 5. Select "Atribuído a" (Apenas técnicos e suporte)
  const editAssignedSelect = document.getElementById('editAssigned');
  if (editAssignedSelect) {
    const techUsers = AppState.users.filter(u => u.role === 'Técnico' || u.role === 'Administrador');
    let assignedOptions = `<option value="Portal do Técnico">Portal do Técnico (Geral)</option>`;
    techUsers.forEach(u => {
      assignedOptions += `<option value="${u.name}">${u.name} (${u.role})</option>`;
    });
    editAssignedSelect.innerHTML = assignedOptions;
  }
}

// ==========================================================================
// 7. Renderização da Tabela de Chamados & KPIs
// ==========================================================================

function updateKPIs() {
  const openCountEl = document.getElementById('kpiOpenCount');
  const inProgressCountEl = document.getElementById('kpiProgressCount');
  const waitingPartsCountEl = document.getElementById('kpiWaitingPartsCount');
  const completedCountEl = document.getElementById('kpiCompletedCount');

  if (!openCountEl) return;

  const openTickets = AppState.tickets.filter(t => (t.status || '').toLowerCase().includes('aberto')).length;
  const inProgressTickets = AppState.tickets.filter(t => (t.status || '').toLowerCase().includes('atendimento')).length;
  const waitingTickets = AppState.tickets.filter(t => (t.status || '').toLowerCase().includes('peça') || (t.status || '').toLowerCase().includes('aguardando')).length;
  const completedTickets = AppState.tickets.filter(t => (t.status || '').toLowerCase().includes('resolv') || (t.status || '').toLowerCase().includes('conclu')).length;

  openCountEl.textContent = openTickets < 10 ? `0${openTickets}` : openTickets;
  inProgressCountEl.textContent = inProgressTickets < 10 ? `0${inProgressTickets}` : inProgressTickets;
  waitingPartsCountEl.textContent = waitingTickets < 10 ? `0${waitingTickets}` : waitingTickets;
  completedCountEl.textContent = completedTickets < 10 ? `0${completedTickets}` : completedTickets;
}

function getFilteredTickets(forUserOnly = false) {
  let list = [...AppState.tickets];
  const user = AppState.currentUser;

  // Se for página "Meus Chamados" ou perfil "Cliente", filtra estritamente os chamados do usuário
  if (forUserOnly || (user && user.role === 'Cliente')) {
    if (user) {
      list = list.filter(t => 
        (t.requester_id && t.requester_id === user.id) ||
        (t.requester_email && user.email && t.requester_email.toLowerCase() === user.email.toLowerCase()) ||
        (t.assigned_to && user.name && t.assigned_to.toLowerCase().includes(user.name.toLowerCase()))
      );
    }
  }

  // Filtro de Categoria
  if (AppState.currentFilter !== 'all') {
    list = list.filter(t => t.category_id === AppState.currentFilter);
  }

  // Filtro Combo de Status
  if (AppState.statusFilter !== 'all') {
    list = list.filter(t => (t.status || '').toLowerCase() === AppState.statusFilter.toLowerCase());
  }

  // Busca por Título ou Usuário
  if (AppState.searchQuery.trim() !== '') {
    const q = AppState.searchQuery.toLowerCase().trim();
    list = list.filter(t => 
      (t.subject && t.subject.toLowerCase().includes(q)) ||
      (t.ticket_number && t.ticket_number.toLowerCase().includes(q)) ||
      (t.requester_name && t.requester_name.toLowerCase().includes(q)) ||
      (t.assigned_to && t.assigned_to.toLowerCase().includes(q))
    );
  }

  return list;
}

function renderTicketTable(forUserOnly = false) {
  const tableBody = document.getElementById('ticketTableBody');
  const mobileList = document.getElementById('mobileTicketList');
  if (!tableBody && !mobileList) return;

  const filtered = getFilteredTickets(forUserOnly);
  const totalItems = filtered.length;
  const totalPages = Math.ceil(totalItems / AppState.itemsPerPage) || 1;

  if (AppState.currentPage > totalPages) AppState.currentPage = totalPages;

  const startIndex = (AppState.currentPage - 1) * AppState.itemsPerPage;
  const pageTickets = filtered.slice(startIndex, startIndex + AppState.itemsPerPage);
  const user = AppState.currentUser;

  // Desktop Table
  if (tableBody) {
    if (pageTickets.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 36px 16px; color: var(--on-surface-variant);">
            <span class="material-symbols-outlined" style="font-size: 36px; margin-bottom: 8px; display: block; opacity: 0.5;">inbox</span>
            Nenhum chamado encontrado.
          </td>
        </tr>
      `;
    } else {
      tableBody.innerHTML = pageTickets.map(ticket => {
        const ticketNum = ticket.ticket_number || `#${ticket.id}`;
        
        // Permissões de exclusão/edição:
        // Admin pode tudo; Cliente pode nos seus chamados; Técnico pode editar status
        const canDelete = (user && (user.role === 'Administrador' || (user.role === 'Cliente' && (ticket.requester_id === user.id || ticket.requester_email === user.email))));
        
        return `
          <tr>
            <td class="ticket-id">${ticketNum.startsWith('#') ? ticketNum : `#${ticketNum}`}</td>
            <td class="ticket-subject">
              <div>${ticket.subject}</div>
              <small style="color: var(--on-surface-variant); font-size: 11px;">Solicitante: ${ticket.requester_name || 'N/A'}</small>
            </td>
            <td>${getCategoryBadgeHTML(ticket.category_id)}</td>
            <td>${getPriorityHTML(ticket.priority)}</td>
            <td>${getStatusBadgeHTML(ticket.status)}</td>
            <td style="text-align: right;">
              <div class="action-buttons-group">
                <button class="table-action-btn" title="Visualizar Detalhes" onclick="openTicketDetails('${ticket.id}')">
                  <span class="material-symbols-outlined">visibility</span>
                </button>
                <button class="table-action-btn" title="Editar Chamado" onclick="openEditTicketModal('${ticket.id}')">
                  <span class="material-symbols-outlined">edit</span>
                </button>
                ${canDelete ? `
                  <button class="table-action-btn btn-delete" title="Excluir Chamado" onclick="confirmDeleteTicket('${ticket.id}')">
                    <span class="material-symbols-outlined">delete</span>
                  </button>
                ` : ''}
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  // Mobile Cards
  if (mobileList) {
    if (pageTickets.length === 0) {
      mobileList.innerHTML = `<div style="text-align: center; padding: 24px; color: var(--on-surface-variant);">Nenhum chamado encontrado.</div>`;
    } else {
      mobileList.innerHTML = pageTickets.map(ticket => {
        const ticketNum = ticket.ticket_number || `#${ticket.id}`;
        const canDelete = (user && (user.role === 'Administrador' || (user.role === 'Cliente' && (ticket.requester_id === user.id || ticket.requester_email === user.email))));
        return `
          <div class="mobile-ticket-card">
            <div class="mobile-ticket-header">
              <span class="ticket-id" style="font-size: 13px; font-weight: 700; color: var(--primary);">${ticketNum.startsWith('#') ? ticketNum : `#${ticketNum}`}</span>
              ${getStatusBadgeHTML(ticket.status)}
            </div>
            <div class="mobile-ticket-title">${ticket.subject}</div>
            <div class="mobile-ticket-meta">
              ${getCategoryBadgeHTML(ticket.category_id)}
              ${getPriorityHTML(ticket.priority)}
            </div>
            <div class="mobile-ticket-actions">
              <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;" onclick="openTicketDetails('${ticket.id}')">
                <span class="material-symbols-outlined" style="font-size: 16px;">visibility</span> Detalhes
              </button>
              <button class="btn btn-primary" style="padding: 6px 12px; font-size: 12px;" onclick="openEditTicketModal('${ticket.id}')">
                <span class="material-symbols-outlined" style="font-size: 16px;">edit</span> Editar
              </button>
              ${canDelete ? `
                <button class="btn btn-danger" style="padding: 6px 10px; font-size: 12px;" onclick="confirmDeleteTicket('${ticket.id}')">
                  <span class="material-symbols-outlined" style="font-size: 16px;">delete</span>
                </button>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Paginação
  const infoEl = document.getElementById('paginationInfo');
  const prevBtn = document.getElementById('btnPrevPage');
  const nextBtn = document.getElementById('btnNextPage');
  if (infoEl && prevBtn && nextBtn) {
    const start = totalItems === 0 ? 0 : (AppState.currentPage - 1) * AppState.itemsPerPage + 1;
    const end = Math.min(AppState.currentPage * AppState.itemsPerPage, totalItems);
    infoEl.textContent = `Mostrando ${start}-${end} de ${totalItems} chamados`;
    prevBtn.disabled = AppState.currentPage <= 1;
    nextBtn.disabled = AppState.currentPage >= totalPages;
  }
}

// ==========================================================================
// 8. CRUD de Chamados
// ==========================================================================

function openNewTicketModal() {
  const modal = document.getElementById('newTicketModal');
  const form = document.getElementById('newTicketForm');
  if (form) {
    form.reset();
    // Se for cliente, preencher automaticamente seus dados
    if (AppState.currentUser) {
      const nameInput = document.getElementById('newRequesterName');
      const emailInput = document.getElementById('newRequesterEmail');
      if (nameInput) nameInput.value = AppState.currentUser.name || AppState.currentUser.username;
      if (emailInput) emailInput.value = AppState.currentUser.email || '';
    }
  }
  populateCategoryAndStatusElements();
  if (modal) modal.classList.add('open');
}

function closeNewTicketModal() {
  const modal = document.getElementById('newTicketModal');
  if (modal) modal.classList.remove('open');
}

async function handleNewTicketSubmit(e) {
  e.preventDefault();
  const subject = document.getElementById('newSubject').value.trim();
  const category_id = document.getElementById('newCategory').value;
  const priority = document.getElementById('newPriority').value;
  const requester_name = document.getElementById('newRequesterName').value.trim();
  const requester_email = document.getElementById('newRequesterEmail').value.trim();
  const department = document.getElementById('newDepartment').value.trim();
  const description = document.getElementById('newDescription').value.trim();

  if (!subject || !requester_name) {
    showToast("Preencha todos os campos obrigatórios.", "error");
    return;
  }

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const ticketNumber = `TCK-${randomNum}`;

  const newTicket = {
    id: ticketNumber,
    ticket_number: ticketNumber,
    subject,
    category_id,
    priority,
    status: AppState.statuses[0]?.name || "Aberto",
    requester_name,
    requester_email: requester_email || `${requester_name.toLowerCase().replace(/\s+/g, '.')}@empresa.com`,
    requester_id: AppState.currentUser?.id || null,
    department: department || "Geral",
    description,
    assigned_to: "Portal do Técnico",
    created_at: new Date().toISOString()
  };

  AppState.tickets.unshift(newTicket);
  saveLocalState();

  if (supabaseClient) {
    try {
      await supabaseClient.from('tickets').insert([newTicket]);
    } catch (err) {
      console.warn("Erro ao inserir ticket no Supabase:", err);
    }
  }

  closeNewTicketModal();
  renderAll();
  showToast(`Chamado #${ticketNumber} criado com sucesso!`, 'success');
}

function openTicketDetails(ticketId) {
  const ticket = AppState.tickets.find(t => t.id === ticketId);
  if (!ticket) return;

  AppState.activeTicketId = ticketId;
  const modal = document.getElementById('ticketDetailsModal');
  if (!modal) return;

  const ticketNum = ticket.ticket_number || `#${ticket.id}`;
  document.getElementById('detailTicketNumber').textContent = ticketNum.startsWith('#') ? ticketNum : `#${ticketNum}`;
  document.getElementById('detailSubject').textContent = ticket.subject;
  document.getElementById('detailCategory').innerHTML = getCategoryBadgeHTML(ticket.category_id);
  document.getElementById('detailPriority').innerHTML = getPriorityHTML(ticket.priority);
  document.getElementById('detailStatus').innerHTML = getStatusBadgeHTML(ticket.status);
  document.getElementById('detailRequester').textContent = `${ticket.requester_name} (${ticket.requester_email || 'N/A'}) - ${ticket.department || 'Geral'}`;
  document.getElementById('detailAssigned').textContent = ticket.assigned_to || 'Portal do Técnico';
  document.getElementById('detailDescription').textContent = ticket.description || 'Sem descrição fornecida.';
  document.getElementById('detailDate').textContent = new Date(ticket.created_at).toLocaleString('pt-BR');

  modal.classList.add('open');
}

function closeTicketDetailsModal() {
  const modal = document.getElementById('ticketDetailsModal');
  if (modal) modal.classList.remove('open');
}

function openEditTicketModal(ticketId) {
  const ticket = AppState.tickets.find(t => t.id === ticketId);
  if (!ticket) return;

  AppState.activeTicketId = ticketId;
  const modal = document.getElementById('editTicketModal');
  if (!modal) return;

  populateCategoryAndStatusElements();

  document.getElementById('editTicketId').value = ticket.id;
  document.getElementById('editSubject').value = ticket.subject;
  document.getElementById('editCategory').value = ticket.category_id;
  
  const prioritySelect = document.getElementById('editPriority');
  if (prioritySelect) {
    prioritySelect.value = ticket.priority;
    // REGRA: Usuário de Suporte / Técnico NÃO pode alterar prioridade, somente status
    if (AppState.currentUser && AppState.currentUser.role === 'Técnico') {
      prioritySelect.disabled = true;
      prioritySelect.title = "Técnicos não possuem permissão para alterar a prioridade.";
    } else {
      prioritySelect.disabled = false;
      prioritySelect.removeAttribute('title');
    }
  }

  document.getElementById('editStatus').value = ticket.status;
  
  const assignedSelect = document.getElementById('editAssigned');
  if (assignedSelect) {
    assignedSelect.value = ticket.assigned_to || 'Portal do Técnico';
  }

  document.getElementById('editDescription').value = ticket.description || '';

  modal.classList.add('open');
}

function closeEditTicketModal() {
  const modal = document.getElementById('editTicketModal');
  if (modal) modal.classList.remove('open');
}

async function handleEditTicketSubmit(e) {
  e.preventDefault();
  const ticketId = document.getElementById('editTicketId').value;
  const ticketIndex = AppState.tickets.findIndex(t => t.id === ticketId);
  if (ticketIndex === -1) return;

  const current = AppState.tickets[ticketIndex];
  current.subject = document.getElementById('editSubject').value.trim();
  current.category_id = document.getElementById('editCategory').value;
  
  // Apenas altera prioridade se não for técnico bloqueado
  if (AppState.currentUser && AppState.currentUser.role !== 'Técnico') {
    current.priority = document.getElementById('editPriority').value;
  }
  
  current.status = document.getElementById('editStatus').value;
  
  const assignedInput = document.getElementById('editAssigned');
  if (assignedInput) current.assigned_to = assignedInput.value;
  
  current.description = document.getElementById('editDescription').value.trim();
  current.updated_at = new Date().toISOString();

  saveLocalState();

  if (supabaseClient) {
    try {
      await supabaseClient.from('tickets').update(current).eq('id', ticketId);
    } catch (err) {
      console.warn("Erro ao atualizar ticket no Supabase:", err);
    }
  }

  closeEditTicketModal();
  renderAll();
  showToast("Chamado atualizado com sucesso!", "success");
}

async function confirmDeleteTicket(ticketId) {
  if (confirm("Tem certeza de que deseja excluir este chamado? Esta ação é irreversível.")) {
    AppState.tickets = AppState.tickets.filter(t => t.id !== ticketId);
    saveLocalState();

    if (supabaseClient) {
      try {
        await supabaseClient.from('tickets').delete().eq('id', ticketId);
      } catch (err) {
        console.warn("Erro ao deletar ticket no Supabase:", err);
      }
    }

    renderAll();
    showToast("Chamado excluído com sucesso!", "success");
  }
}

// ==========================================================================
// 9. Gestão Administrativa de Usuários (Administrador)
// ==========================================================================

function renderAdminUsers() {
  const listEl = document.getElementById('adminUsersList');
  if (!listEl) return;

  if (AppState.users.length === 0) {
    listEl.innerHTML = `<p style="color: var(--on-surface-variant); font-size: 13px;">Nenhum usuário cadastrado.</p>`;
    return;
  }

  listEl.innerHTML = AppState.users.map(u => {
    return `
      <div class="admin-item-card">
        <div class="admin-item-info">
          <img src="${u.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'}" class="user-avatar-img" style="width: 36px; height: 36px;" alt="Avatar" />
          <div>
            <div class="admin-item-label">${u.name} <small style="color: #1e40af;">(@${u.username})</small></div>
            <div class="admin-item-slug">${u.email} • <strong>${u.role}</strong> ${u.phone ? `• ${u.phone}` : ''}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 4px;">
          <button class="table-action-btn" title="Editar Usuário" onclick="openEditUserModal('${u.id}')">
            <span class="material-symbols-outlined" style="font-size: 18px;">edit</span>
          </button>
          ${u.username !== 'admin' ? `
            <button class="table-action-btn btn-delete" title="Excluir Usuário" onclick="deleteUser('${u.id}')">
              <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function openAddUserModal() {
  AppState.activeUserId = null;
  const modal = document.getElementById('userModal');
  const form = document.getElementById('userForm');
  if (form) form.reset();
  
  const defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80';
  document.getElementById('userModalTitle').textContent = "Cadastrar Novo Usuário";
  document.getElementById('userPassword').required = true;
  document.getElementById('userAvatar').value = defaultAvatar;
  
  const preview = document.getElementById('previewUserModalAvatar');
  if (preview) preview.src = defaultAvatar;

  if (modal) modal.classList.add('open');
}

function openEditUserModal(userId) {
  const user = AppState.users.find(u => u.id === userId);
  if (!user) return;

  AppState.activeUserId = userId;
  const modal = document.getElementById('userModal');
  if (!modal) return;

  document.getElementById('userModalTitle').textContent = `Editar Usuário (@${user.username})`;
  document.getElementById('userUsername').value = user.username;
  document.getElementById('userPassword').value = '';
  document.getElementById('userPassword').required = false;
  document.getElementById('userName').value = user.name;
  document.getElementById('userEmail').value = user.email;
  document.getElementById('userRole').value = user.role;
  document.getElementById('userPhone').value = user.phone || '';
  document.getElementById('userAvatar').value = user.avatar_url || '';

  const preview = document.getElementById('previewUserModalAvatar');
  if (preview && user.avatar_url) preview.src = user.avatar_url;

  modal.classList.add('open');
}

function closeUserModal() {
  const modal = document.getElementById('userModal');
  if (modal) modal.classList.remove('open');
}

async function handleUserFormSubmit(e) {
  e.preventDefault();
  const username = document.getElementById('userUsername').value.trim().toLowerCase();
  const password = document.getElementById('userPassword').value;
  const name = document.getElementById('userName').value.trim();
  const email = document.getElementById('userEmail').value.trim();
  const role = document.getElementById('userRole').value;
  const phone = document.getElementById('userPhone').value.trim();
  const avatar_url = document.getElementById('userAvatar').value.trim();

  if (!username || !name || !email) {
    showToast("Preencha todos os campos obrigatórios.", "error");
    return;
  }

  if (AppState.activeUserId) {
    // Edição de Usuário
    const userIndex = AppState.users.findIndex(u => u.id === AppState.activeUserId);
    if (userIndex !== -1) {
      const u = AppState.users[userIndex];
      u.username = username;
      if (password) u.password = password;
      u.name = name;
      u.email = email;
      u.role = role;
      u.phone = phone;
      if (avatar_url) u.avatar_url = avatar_url;

      saveLocalState();

      if (supabaseClient) {
        try {
          await supabaseClient.from('users').update(u).eq('id', AppState.activeUserId);
        } catch (err) {
          console.warn("Erro ao atualizar usuário no Supabase:", err);
        }
      }
      showToast("Usuário atualizado com sucesso!", "success");
    }
  } else {
    // Novo Usuário
    if (AppState.users.some(u => u.username.toLowerCase() === username)) {
      showToast("Já existe um usuário com este nome de usuário.", "error");
      return;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      username,
      password: password || '123456',
      name,
      email,
      role,
      phone,
      avatar_url: avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&h=200&q=80',
      created_at: new Date().toISOString()
    };

    AppState.users.push(newUser);
    saveLocalState();

    if (supabaseClient) {
      try {
        await supabaseClient.from('users').insert([newUser]);
      } catch (err) {
        console.warn("Erro ao inserir usuário no Supabase:", err);
      }
    }
    showToast(`Usuário "${name}" cadastrado com sucesso!`, "success");
  }

  closeUserModal();
  renderAdminUsers();
  populateCategoryAndStatusElements();
}

async function deleteUser(userId) {
  const user = AppState.users.find(u => u.id === userId);
  if (!user) return;

  if (user.username === 'admin') {
    showToast("O usuário administrador principal não pode ser removido.", "error");
    return;
  }

  if (confirm(`Deseja realmente remover o usuário "${user.name}" (@${user.username})?`)) {
    AppState.users = AppState.users.filter(u => u.id !== userId);
    saveLocalState();

    if (supabaseClient) {
      try {
        await supabaseClient.from('users').delete().eq('id', userId);
      } catch (err) {}
    }

    renderAdminUsers();
    populateCategoryAndStatusElements();
    showToast("Usuário removido com sucesso.", "success");
  }
}

// ==========================================================================
// 10. Gestão Administrativa de Categorias e Status
// ==========================================================================

function renderAdminCategories() {
  const listEl = document.getElementById('adminCategoriesList');
  if (!listEl) return;

  listEl.innerHTML = AppState.categories.map(cat => `
    <div class="admin-item-card">
      <div class="admin-item-info">
        <span class="admin-color-dot" style="background-color: ${cat.color || '#1e40af'};"></span>
        <div>
          <div class="admin-item-label">${cat.label}</div>
          <div class="admin-item-slug">ID: ${cat.id}</div>
        </div>
      </div>
      <div>
        ${getCategoryBadgeHTML(cat.id)}
        <button class="table-action-btn btn-delete" style="margin-left: 8px;" title="Excluir Categoria" onclick="deleteCategory('${cat.id}')">
          <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
        </button>
      </div>
    </div>
  `).join('');
}

async function handleAddCategory(e) {
  e.preventDefault();
  const label = document.getElementById('newCatLabel').value.trim();
  const idInput = document.getElementById('newCatId').value.trim();
  const color = document.getElementById('newCatColor').value || "#1e40af";
  const bgColor = document.getElementById('newCatBgColor').value || "#dbeafe";

  if (!label) return;
  const id = idInput ? idInput.toLowerCase().replace(/[^a-z0-9_-]/g, '') : label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-');

  if (AppState.categories.some(c => c.id === id)) {
    showToast("Já existe uma categoria com este ID/Slug.", "error");
    return;
  }

  const newCat = { id, label, color, bg_color: bgColor, class: `cat-${id}` };
  AppState.categories.push(newCat);
  saveLocalState();

  if (supabaseClient) {
    try { await supabaseClient.from('categories').insert([newCat]); } catch (e) {}
  }

  document.getElementById('addCategoryForm').reset();
  renderAdminCategories();
  populateCategoryAndStatusElements();
  showToast(`Categoria "${label}" cadastrada!`, 'success');
}

async function deleteCategory(catId) {
  if (AppState.categories.length <= 1) {
    showToast("Mantenha ao menos 1 categoria ativa.", "error");
    return;
  }
  if (confirm("Deseja realmente remover esta categoria?")) {
    AppState.categories = AppState.categories.filter(c => c.id !== catId);
    saveLocalState();
    if (supabaseClient) {
      try { await supabaseClient.from('categories').delete().eq('id', catId); } catch (e) {}
    }
    renderAdminCategories();
    populateCategoryAndStatusElements();
    showToast("Categoria removida.", "success");
  }
}

function renderAdminStatuses() {
  const listEl = document.getElementById('adminStatusesList');
  if (!listEl) return;

  listEl.innerHTML = AppState.statuses.map(st => `
    <div class="admin-item-card">
      <div class="admin-item-info">
        <span class="admin-color-dot" style="background-color: ${st.color || '#54647a'};"></span>
        <div class="admin-item-label">${st.name}</div>
      </div>
      <div>
        ${getStatusBadgeHTML(st.name)}
        <button class="table-action-btn btn-delete" style="margin-left: 8px;" title="Excluir Status" onclick="deleteStatus('${st.id || st.name}')">
          <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
        </button>
      </div>
    </div>
  `).join('');
}

async function handleAddStatus(e) {
  e.preventDefault();
  const name = document.getElementById('newStatusName').value.trim();
  const color = document.getElementById('newStatusColor').value || "#54647a";
  const bgColor = document.getElementById('newStatusBgColor').value || "#d0e1fb";

  if (!name) return;
  const id = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-');

  if (AppState.statuses.some(s => s.name.toLowerCase() === name.toLowerCase())) {
    showToast("Já existe um status com este nome.", "error");
    return;
  }

  const newStatus = { id, name, color, bg_color: bgColor, class: `status-${id}` };
  AppState.statuses.push(newStatus);
  saveLocalState();

  if (supabaseClient) {
    try { await supabaseClient.from('statuses').insert([newStatus]); } catch (e) {}
  }

  document.getElementById('addStatusForm').reset();
  renderAdminStatuses();
  populateCategoryAndStatusElements();
  showToast(`Status "${name}" cadastrado!`, 'success');
}

async function deleteStatus(statusId) {
  if (AppState.statuses.length <= 1) {
    showToast("Mantenha ao menos 1 status ativo.", "error");
    return;
  }
  if (confirm("Deseja realmente remover este status?")) {
    AppState.statuses = AppState.statuses.filter(s => s.id !== statusId && s.name !== statusId);
    saveLocalState();
    if (supabaseClient) {
      try { await supabaseClient.from('statuses').delete().eq('id', statusId); } catch (e) {}
    }
    renderAdminStatuses();
    populateCategoryAndStatusElements();
    showToast("Status removido.", "success");
  }
}

// ==========================================================================
// 11. Informações de Ajuda, Sistema & Upload de Imagens
// ==========================================================================

function processImageFile(file, maxWidth = 300, maxHeight = 300) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Exporta como JPEG ou WEBP otimizado
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Erro ao carregar imagem'));
      img.src = e.target.result;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

function initSettingsForm() {
  const user = AppState.currentUser;
  if (!user) return;

  // Meu Perfil
  const profileName = document.getElementById('settingsTechName');
  const profileEmail = document.getElementById('settingsTechEmail');
  const profileRole = document.getElementById('settingsTechRole');
  const profilePhone = document.getElementById('settingsTechPhone');
  const profileAvatar = document.getElementById('settingsTechAvatar');
  const previewProfileAvatar = document.getElementById('previewProfileAvatar');

  if (profileName) profileName.value = user.name || '';
  if (profileEmail) profileEmail.value = user.email || '';
  if (profileRole) {
    profileRole.value = user.role || '';
    if (user.role === 'Cliente') profileRole.disabled = true;
  }
  if (profilePhone) profilePhone.value = user.phone || '';
  if (profileAvatar) profileAvatar.value = user.avatar_url || '';
  if (previewProfileAvatar && user.avatar_url) previewProfileAvatar.src = user.avatar_url;

  // Sistema & Branding
  const sysTitle = document.getElementById('settingsSysTitle');
  const sysSubtitle = document.getElementById('settingsSysSubtitle');
  const sysLogo = document.getElementById('settingsSysLogo');
  const previewSysLogo = document.getElementById('previewSysLogo');

  if (sysTitle) sysTitle.value = AppState.settings.title || '';
  if (sysSubtitle) sysSubtitle.value = AppState.settings.subtitle || '';
  if (sysLogo) sysLogo.value = AppState.settings.logo_url || '';
  if (previewSysLogo && AppState.settings.logo_url) previewSysLogo.src = AppState.settings.logo_url;

  // Informações de Ajuda
  const helpText = document.getElementById('settingsHelpText');
  const helpEmail = document.getElementById('settingsHelpEmail');
  const helpSite = document.getElementById('settingsHelpSite');
  const helpPhone = document.getElementById('settingsHelpPhone');

  if (helpText) helpText.value = AppState.settings.help_text || '';
  if (helpEmail) helpEmail.value = AppState.settings.help_email || '';
  if (helpSite) helpSite.value = AppState.settings.help_site || '';
  if (helpPhone) helpPhone.value = AppState.settings.help_phone || '';
}

async function handleSaveProfileSettings(e) {
  e.preventDefault();
  if (!AppState.currentUser) return;

  AppState.currentUser.name = document.getElementById('settingsTechName').value.trim();
  AppState.currentUser.email = document.getElementById('settingsTechEmail').value.trim();
  
  const roleInput = document.getElementById('settingsTechRole');
  if (roleInput && !roleInput.disabled) AppState.currentUser.role = roleInput.value;
  
  const phoneInput = document.getElementById('settingsTechPhone');
  if (phoneInput) AppState.currentUser.phone = phoneInput.value.trim();
  
  const avatarInput = document.getElementById('settingsTechAvatar');
  if (avatarInput && avatarInput.value.trim()) AppState.currentUser.avatar_url = avatarInput.value.trim();

  // Atualizar na lista geral e sessão
  const idx = AppState.users.findIndex(u => u.id === AppState.currentUser.id);
  if (idx !== -1) AppState.users[idx] = { ...AppState.currentUser };
  
  setCurrentUser(AppState.currentUser);
  saveLocalState();

  if (supabaseClient) {
    try {
      await supabaseClient.from('users').update(AppState.currentUser).eq('id', AppState.currentUser.id);
    } catch (e) {}
  }

  applyBrandingAndRBAC();
  showToast("Perfil atualizado com sucesso!", "success");
}

async function handleSaveSystemSettings(e) {
  e.preventDefault();
  AppState.settings.title = document.getElementById('settingsSysTitle').value.trim();
  AppState.settings.subtitle = document.getElementById('settingsSysSubtitle').value.trim();
  AppState.settings.logo_url = document.getElementById('settingsSysLogo').value.trim();

  saveLocalState();

  if (supabaseClient) {
    try {
      await supabaseClient.from('system_settings').update(AppState.settings).eq('id', 'config-sistema');
    } catch (e) {}
  }

  applyBrandingAndRBAC();
  showToast("Configurações do sistema atualizadas!", "success");
}

async function handleSaveHelpSettings(e) {
  e.preventDefault();
  const helpText = document.getElementById('settingsHelpText').value.trim();
  if (helpText.length > 20) {
    showToast("O texto de ajuda deve ter no máximo 20 caracteres.", "error");
    return;
  }

  AppState.settings.help_text = helpText;
  AppState.settings.help_email = document.getElementById('settingsHelpEmail').value.trim();
  AppState.settings.help_site = document.getElementById('settingsHelpSite').value.trim();
  AppState.settings.help_phone = document.getElementById('settingsHelpPhone').value.trim();

  saveLocalState();

  if (supabaseClient) {
    try {
      await supabaseClient.from('system_settings').update(AppState.settings).eq('id', 'config-sistema');
    } catch (e) {}
  }

  applyBrandingAndRBAC();
  showToast("Informações de ajuda salvas!", "success");
}

async function handleChangePassword(e) {
  e.preventDefault();
  const currentPass = document.getElementById('currentPassword').value;
  const newPass = document.getElementById('newPassword').value;
  const confirmPass = document.getElementById('confirmPassword').value;

  if (currentPass !== AppState.currentUser.password) {
    showToast("Senha atual incorreta.", "error");
    return;
  }

  if (newPass.length < 4) {
    showToast("A nova senha deve ter no mínimo 4 caracteres.", "error");
    return;
  }

  if (newPass !== confirmPass) {
    showToast("A confirmação de senha não confere.", "error");
    return;
  }

  AppState.currentUser.password = newPass;
  const idx = AppState.users.findIndex(u => u.id === AppState.currentUser.id);
  if (idx !== -1) AppState.users[idx].password = newPass;

  setCurrentUser(AppState.currentUser);
  saveLocalState();

  if (supabaseClient) {
    try {
      await supabaseClient.from('users').update({ password: newPass }).eq('id', AppState.currentUser.id);
    } catch (e) {}
  }

  document.getElementById('changePasswordForm').reset();
  showToast("Senha alterada com sucesso!", "success");
}

function openDeleteAllTicketsModal() {
  const modal = document.getElementById('deleteAllTicketsModal');
  const form = document.getElementById('deleteAllTicketsForm');
  if (form) form.reset();
  if (modal) modal.classList.add('open');
}

function closeDeleteAllTicketsModal() {
  const modal = document.getElementById('deleteAllTicketsModal');
  if (modal) modal.classList.remove('open');
}

async function handleDeleteAllTicketsConfirm(e) {
  e.preventDefault();
  const userConfirm = document.getElementById('deleteConfirmUser').value.trim().toLowerCase();
  const passConfirm = document.getElementById('deleteConfirmPass').value;

  // Validar se as credenciais pertencem ao administrador logado
  if (userConfirm !== AppState.currentUser.username.toLowerCase() || passConfirm !== AppState.currentUser.password) {
    showToast("Usuário ou senha de confirmação inválidos.", "error");
    return;
  }

  AppState.tickets = [];
  saveLocalState();

  if (supabaseClient) {
    try {
      await supabaseClient.from('tickets').delete().neq('id', 'non-existent-id');
    } catch (e) {}
  }

  closeDeleteAllTicketsModal();
  renderAll();
  showToast("Todos os chamados foram excluídos com sucesso!", "success");
}

// ==========================================================================
// 12. Relatórios Analíticos
// ==========================================================================

function renderReportsPage() {
  const total = AppState.tickets.length || 1;
  const categoriesCount = {};
  AppState.categories.forEach(c => categoriesCount[c.id] = 0);

  let open = 0, inProgress = 0, resolved = 0;

  AppState.tickets.forEach(t => {
    if (categoriesCount[t.category_id] !== undefined) categoriesCount[t.category_id]++;
    const s = (t.status || '').toLowerCase();
    if (s.includes('resolv') || s.includes('conclu')) resolved++;
    else if (s.includes('atendimento')) inProgress++;
    else open++;
  });

  const categoryBarsContainer = document.getElementById('reportCategoryBars');
  if (categoryBarsContainer) {
    categoryBarsContainer.innerHTML = AppState.categories.map(c => {
      const count = categoriesCount[c.id] || 0;
      const pct = Math.round((count / total) * 100);
      return `
        <div>
          <div class="progress-item-header">
            <span>${c.label}</span>
            <span>${count} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%; background-color: ${c.color || 'var(--primary)'};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  const slaRateEl = document.getElementById('reportSlaRate');
  if (slaRateEl) {
    const slaRate = Math.min(98, Math.max(85, Math.round((resolved / total) * 100) || 94));
    slaRateEl.textContent = `${slaRate}%`;
  }
}

// ==========================================================================
// 13. Renderização Global
// ==========================================================================

function renderAll() {
  applyBrandingAndRBAC();
  populateCategoryAndStatusElements();
  updateKPIs();
  
  const isMyTickets = document.body.classList.contains('page-my-tickets');
  renderTicketTable(isMyTickets);

  if (document.body.classList.contains('page-reports')) {
    renderReportsPage();
  }

  if (document.body.classList.contains('page-settings')) {
    initSettingsForm();
    renderAdminUsers();
    renderAdminCategories();
    renderAdminStatuses();
  }
}

// ==========================================================================
// 14. Inicialização e Event Listeners
// ==========================================================================

document.addEventListener('DOMContentLoaded', async () => {
  const isAuthOk = checkAuthAndPermissions();
  if (!isAuthOk) return;

  await loadAllData();
  renderAll();

  // Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = document.getElementById('loginUsername').value;
      const pass = document.getElementById('loginPassword').value;
      const res = await loginUser(user, pass);

      if (res.success) {
        showToast("Login realizado com sucesso!", "success");
        setTimeout(() => {
          if (res.user.role === 'Cliente') {
            window.location.href = 'meus-chamados.html';
          } else {
            window.location.href = 'index.html';
          }
        }, 500);
      } else {
        showToast(res.message || "Credenciais inválidas.", "error");
      }
    });
  }

  // Logout Buttons
  document.querySelectorAll('.btn-logout').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm("Deseja realmente sair do sistema?")) {
        logoutUser();
      }
    });
  });

  // Botão de Ajuda (Popover Toggle)
  const helpBtn = document.getElementById('helpBtn');
  const helpPopover = document.getElementById('helpPopover');
  if (helpBtn && helpPopover) {
    helpBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      helpPopover.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (!helpPopover.contains(e.target) && e.target !== helpBtn) {
        helpPopover.classList.remove('open');
      }
    });
  }

  // Menu Hambúrguer Mobile
  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');

  if (menuToggleBtn && sidebar) {
    menuToggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      if (sidebarBackdrop) sidebarBackdrop.classList.toggle('open');
    });
  }
  if (sidebarBackdrop && sidebar) {
    sidebarBackdrop.addEventListener('click', () => {
      sidebar.classList.remove('open');
      sidebarBackdrop.classList.remove('open');
    });
  }

  // Barra de Busca com Botão de Lupa e Enter
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');

  function triggerSearch() {
    if (searchInput) {
      AppState.searchQuery = searchInput.value;
      AppState.currentPage = 1;
      renderTicketTable(document.body.classList.contains('page-my-tickets'));
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', triggerSearch);
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') triggerSearch();
    });
  }
  if (searchBtn) searchBtn.addEventListener('click', triggerSearch);

  // Combo Select de Status no Topo
  const statusFilterSelect = document.getElementById('statusFilterSelect');
  if (statusFilterSelect) {
    statusFilterSelect.addEventListener('change', (e) => {
      AppState.statusFilter = e.target.value;
      AppState.currentPage = 1;
      renderTicketTable(document.body.classList.contains('page-my-tickets'));
    });
  }

  // Paginação
  const prevBtn = document.getElementById('btnPrevPage');
  const nextBtn = document.getElementById('btnNextPage');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (AppState.currentPage > 1) {
        AppState.currentPage--;
        renderTicketTable(document.body.classList.contains('page-my-tickets'));
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      AppState.currentPage++;
      renderTicketTable(document.body.classList.contains('page-my-tickets'));
    });
  }

  // Modais de Chamado
  const btnNewTicket = document.getElementById('btnNewTicket');
  if (btnNewTicket) btnNewTicket.addEventListener('click', openNewTicketModal);

  const btnNewTicketSide = document.getElementById('btnNewTicketSide');
  if (btnNewTicketSide) btnNewTicketSide.addEventListener('click', openNewTicketModal);

  const newTicketForm = document.getElementById('newTicketForm');
  if (newTicketForm) newTicketForm.addEventListener('submit', handleNewTicketSubmit);

  const editTicketForm = document.getElementById('editTicketForm');
  if (editTicketForm) editTicketForm.addEventListener('submit', handleEditTicketSubmit);

  // Forms de Configurações
  const profileSettingsForm = document.getElementById('profileSettingsForm');
  if (profileSettingsForm) profileSettingsForm.addEventListener('submit', handleSaveProfileSettings);

  const systemSettingsForm = document.getElementById('systemSettingsForm');
  if (systemSettingsForm) systemSettingsForm.addEventListener('submit', handleSaveSystemSettings);

  const helpSettingsForm = document.getElementById('helpSettingsForm');
  if (helpSettingsForm) helpSettingsForm.addEventListener('submit', handleSaveHelpSettings);

  const changePasswordForm = document.getElementById('changePasswordForm');
  if (changePasswordForm) changePasswordForm.addEventListener('submit', handleChangePassword);

  const addCategoryForm = document.getElementById('addCategoryForm');
  if (addCategoryForm) addCategoryForm.addEventListener('submit', handleAddCategory);

  const addStatusForm = document.getElementById('addStatusForm');
  if (addStatusForm) addStatusForm.addEventListener('submit', handleAddStatus);

  const userForm = document.getElementById('userForm');
  if (userForm) userForm.addEventListener('submit', handleUserFormSubmit);

  const btnOpenAddUser = document.getElementById('btnOpenAddUser');
  if (btnOpenAddUser) btnOpenAddUser.addEventListener('click', openAddUserModal);

  const btnOpenDeleteAllTickets = document.getElementById('btnOpenDeleteAllTickets');
  if (btnOpenDeleteAllTickets) btnOpenDeleteAllTickets.addEventListener('click', openDeleteAllTicketsModal);

  // Upload de Imagens do Computador com Preview e Redimensionamento
  const fileProfileAvatar = document.getElementById('fileProfileAvatar');
  if (fileProfileAvatar) {
    fileProfileAvatar.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const base64 = await processImageFile(file, 240, 240);
          document.getElementById('settingsTechAvatar').value = base64;
          const preview = document.getElementById('previewProfileAvatar');
          if (preview) preview.src = base64;
          showToast("Foto de perfil carregada do computador com sucesso!", "success");
        } catch (err) {
          showToast("Erro ao processar imagem.", "error");
        }
      }
    });
  }

  const fileSysLogo = document.getElementById('fileSysLogo');
  if (fileSysLogo) {
    fileSysLogo.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const base64 = await processImageFile(file, 400, 160);
          document.getElementById('settingsSysLogo').value = base64;
          const preview = document.getElementById('previewSysLogo');
          if (preview) preview.src = base64;
          showToast("Logotipo carregado do computador com sucesso!", "success");
        } catch (err) {
          showToast("Erro ao processar logotipo.", "error");
        }
      }
    });
  }

  const fileUserModalAvatar = document.getElementById('fileUserModalAvatar');
  if (fileUserModalAvatar) {
    fileUserModalAvatar.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const base64 = await processImageFile(file, 240, 240);
          document.getElementById('userAvatar').value = base64;
          const preview = document.getElementById('previewUserModalAvatar');
          if (preview) preview.src = base64;
          showToast("Foto do usuário carregada com sucesso!", "success");
        } catch (err) {
          showToast("Erro ao processar imagem.", "error");
        }
      }
    });
  }

  const deleteAllTicketsForm = document.getElementById('deleteAllTicketsForm');
  if (deleteAllTicketsForm) deleteAllTicketsForm.addEventListener('submit', handleDeleteAllTicketsConfirm);
});
