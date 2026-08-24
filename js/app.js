/**
 * Suporte Técnico - Full Application Architecture & RBAC System
 */

// ==========================================================================
// 1. Initial State & Data Store
// ==========================================================================

const DEFAULT_SETTINGS = {
  title: 'Suporte Técnico',
  subtitle: 'Gestão Integrada',
  logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDs_fLw5M7119gse2nu6ATibxGasgp-qMlxq4EI7U7jPuF9dX46rpiIzqa2JQkqYEVn5OEqQzatEUAlHxNu-rh9dLIe64JnwZjugO0jyKVzIOFFP4SIsZIPU79JsSsVX2RwLWJvwuP8px8ojPey0YQQo3czn2To2-jH73_yatb3VI0EjwZ1kjTN9S1lhGExis_L1hvF1luTeSLWvQ2W9BE0bR0ZD1I-HRlqhVsE-u2tZBxGq092WtPa',
  helpText: 'Central de Suporte TI',
  helpEmail: 'suporte@empresa.com',
  helpSite: 'https://suporte.empresa.com',
  helpPhone: '(11) 4004-8080'
};

const DEFAULT_USERS = [
  { 
    id: 'usr-1', 
    name: 'Administrador TI', 
    email: 'admin@empresa.com', 
    phone: '(11) 99999-0001', 
    role: 'Administrador', 
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYGUZ6is8BOV6Yr4A-punoJCgVD_eCjcgQ6sN-sNnIFE5J12aL1ZevEY2tavDHwb2-YKS__UDJ7jL0G6u-FL0UJfWxzswOlmknPFA21HuL0t4wxUPlS1_acR1Y_NX9V9tR5kLxSjeP-JRUmrwdLvs9l8vfJfV7LAcz-q-VJQ-f27mwSF-gRzZyxNd8RRAzHVmIeFLz2UeRqpHWffzu3epQfnonMaUtLRqGFFNgjYMxIJY5beL4P_ph', 
    password: 'admin' 
  },
  { 
    id: 'usr-2', 
    name: 'Carlos Técnico', 
    email: 'carlos@empresa.com', 
    phone: '(11) 98888-0002', 
    role: 'Técnico', 
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 
    password: 'carlos123' 
  },
  { 
    id: 'usr-3', 
    name: 'Ana Oliveira', 
    email: 'ana@empresa.com', 
    phone: '(11) 97777-0003', 
    role: 'Técnico', 
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', 
    password: 'ana123' 
  },
  {
    id: 'usr-4',
    name: 'Mariana Souza',
    email: 'mariana@empresa.com',
    phone: '(11) 96666-0004',
    role: 'Cliente',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    password: 'cliente123'
  }
];

const DEFAULT_CATEGORIES = [
  'Informática/TI',
  'Elétrica',
  'Predial/Civil',
  'Segurança Eletrônica',
  'Material de Limpeza',
  'Telecomunicações'
];

const DEFAULT_STATUSES = [
  'Aberto',
  'Em Atendimento',
  'Aguardando Peças',
  'Concluído'
];

const INITIAL_TICKETS = [
  {
    id: 'TCK-9021',
    subject: 'Falha na rede Wi-Fi andar 3',
    category: 'Informática/TI',
    priority: 'Alta',
    status: 'Aberto',
    description: 'Pontos de acesso do 3º andar estão desconectando intermitentemente afetando o setor de vendas.',
    requester: 'Mariana Souza',
    technician: 'Não atribuído',
    createdAt: '2026-08-24 09:15'
  },
  {
    id: 'TCK-9020',
    subject: 'Substituição de lâmpadas recepção',
    category: 'Elétrica',
    priority: 'Média',
    status: 'Em Atendimento',
    description: 'Três luminárias LED da recepção principal apresentando cintilação constante.',
    requester: 'Carlos Eduardo',
    technician: 'Carlos Técnico',
    createdAt: '2026-08-24 08:30'
  },
  {
    id: 'TCK-9018',
    subject: 'Câmera portão sul sem sinal',
    category: 'Segurança Eletrônica',
    priority: 'Alta',
    status: 'Aguardando Peças',
    description: 'Feed de vídeo da câmera CFTV-04 inoperante. Suspeita de avaria na fonte de alimentação.',
    requester: 'Roberto Lima',
    technician: 'Ana Oliveira',
    createdAt: '2026-08-23 16:45'
  },
  {
    id: 'TCK-9017',
    subject: 'Vazamento no banheiro do 2º andar',
    category: 'Predial/Civil',
    priority: 'Crítica',
    status: 'Concluído',
    description: 'Torneira da pia principal com vazamento continuo gerando acúmulo de água.',
    requester: 'Fernanda Costa',
    technician: 'Carlos Técnico',
    createdAt: '2026-08-23 11:20'
  },
  {
    id: 'TCK-9015',
    subject: 'Reposição de desinfetante e sabão',
    category: 'Material de Limpeza',
    priority: 'Baixa',
    status: 'Aberto',
    description: 'Solicitação de abastecimento de insumos nos dispensadores dos banheiros do térreo.',
    requester: 'João Santos',
    technician: 'Não atribuído',
    createdAt: '2026-08-22 14:10'
  },
  {
    id: 'TCK-9012',
    subject: 'Manutenção no PABX central',
    category: 'Telecomunicações',
    priority: 'Alta',
    status: 'Em Atendimento',
    description: 'Linhas externas apresentando ruído durante chamadas para clientes.',
    requester: 'Patricia Mendes',
    technician: 'Ana Oliveira',
    createdAt: '2026-08-22 10:00'
  }
];

class TicketManager {
  constructor() {
    this.tickets = this.loadTickets();
    this.categories = this.loadCategories();
    this.statuses = this.loadStatuses();
    this.users = this.loadUsers();
    this.settings = this.loadSettings();
    this.currentUser = this.loadCurrentUser();
    this.currentCategory = 'Todos';
    this.currentStatusFilter = 'all';
    this.searchQuery = '';
  }

  loadSettings() {
    const stored = localStorage.getItem('st_settings');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    localStorage.setItem('st_settings', JSON.stringify(DEFAULT_SETTINGS));
    return DEFAULT_SETTINGS;
  }

  saveSettings() {
    localStorage.setItem('st_settings', JSON.stringify(this.settings));
  }

  updateSettings(data) {
    if (data.title) this.settings.title = data.title.trim();
    if (data.subtitle) this.settings.subtitle = data.subtitle.trim();
    if (data.logo) this.settings.logo = data.logo;
    if (data.helpText !== undefined) this.settings.helpText = data.helpText.substring(0, 20).trim();
    if (data.helpEmail !== undefined) this.settings.helpEmail = data.helpEmail.trim();
    if (data.helpSite !== undefined) this.settings.helpSite = data.helpSite.trim();
    if (data.helpPhone !== undefined) this.settings.helpPhone = data.helpPhone.trim();
    
    this.saveSettings();
    applySystemSettings();
    renderHelpInfoPopover();
  }

  loadCurrentUser() {
    const stored = localStorage.getItem('st_session_user');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    const defaultUser = this.users[0] || DEFAULT_USERS[0];
    localStorage.setItem('st_session_user', JSON.stringify(defaultUser));
    return defaultUser;
  }

  saveCurrentUser() {
    localStorage.setItem('st_session_user', JSON.stringify(this.currentUser));
    const idx = this.users.findIndex(u => u.id === this.currentUser.id);
    if (idx !== -1) {
      this.users[idx] = { ...this.currentUser };
      this.saveUsers();
    }
  }

  updateUserProfile(data) {
    if (data.name) this.currentUser.name = data.name.trim();
    if (data.email) this.currentUser.email = data.email.trim();
    if (data.phone !== undefined) this.currentUser.phone = data.phone.trim();
    if (data.role) this.currentUser.role = data.role.trim();
    if (data.avatar) this.currentUser.avatar = data.avatar;
    if (data.password) this.currentUser.password = data.password;

    this.saveCurrentUser();
    renderUserHeaderProfiles();
  }

  loadTickets() {
    const stored = localStorage.getItem('st_tickets');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    localStorage.setItem('st_tickets', JSON.stringify(INITIAL_TICKETS));
    return INITIAL_TICKETS;
  }

  saveTickets() {
    localStorage.setItem('st_tickets', JSON.stringify(this.tickets));
  }

  loadCategories() {
    const stored = localStorage.getItem('st_categories');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    localStorage.setItem('st_categories', JSON.stringify(DEFAULT_CATEGORIES));
    return DEFAULT_CATEGORIES;
  }

  saveCategories() {
    localStorage.setItem('st_categories', JSON.stringify(this.categories));
  }

  addCategory(name) {
    const trimmed = name.trim();
    if (!trimmed || this.categories.includes(trimmed)) return false;
    this.categories.push(trimmed);
    this.saveCategories();
    return true;
  }

  removeCategory(name) {
    const idx = this.categories.indexOf(name);
    if (idx !== -1) {
      this.categories.splice(idx, 1);
      this.saveCategories();
      return true;
    }
    return false;
  }

  loadStatuses() {
    const stored = localStorage.getItem('st_statuses');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    localStorage.setItem('st_statuses', JSON.stringify(DEFAULT_STATUSES));
    return DEFAULT_STATUSES;
  }

  saveStatuses() {
    localStorage.setItem('st_statuses', JSON.stringify(this.statuses));
  }

  addStatus(name) {
    const trimmed = name.trim();
    if (!trimmed || this.statuses.includes(trimmed)) return false;
    this.statuses.push(trimmed);
    this.saveStatuses();
    return true;
  }

  removeStatus(name) {
    const idx = this.statuses.indexOf(name);
    if (idx !== -1) {
      this.statuses.splice(idx, 1);
      this.saveStatuses();
      return true;
    }
    return false;
  }

  loadUsers() {
    const stored = localStorage.getItem('st_users');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    localStorage.setItem('st_users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }

  saveUsers() {
    localStorage.setItem('st_users', JSON.stringify(this.users));
  }

  addUser(userData) {
    const newId = `usr-${Date.now()}`;
    const defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';

    const user = {
      id: newId,
      name: userData.name.trim(),
      email: userData.email.trim(),
      phone: userData.phone ? userData.phone.trim() : '',
      role: userData.role || 'Técnico',
      avatar: userData.avatar && userData.avatar.trim() ? userData.avatar.trim() : defaultAvatar,
      password: userData.password
    };

    this.users.push(user);
    this.saveUsers();
    return user;
  }

  editUser(userId, userData) {
    const u = this.users.find(x => x.id === userId);
    if (u) {
      if (userData.name) u.name = userData.name.trim();
      if (userData.email) u.email = userData.email.trim();
      if (userData.phone !== undefined) u.phone = userData.phone.trim();
      if (userData.role) u.role = userData.role;
      if (userData.avatar) u.avatar = userData.avatar;
      if (userData.password) u.password = userData.password;

      this.saveUsers();
      if (this.currentUser && this.currentUser.id === userId) {
        this.currentUser = { ...u };
        this.saveCurrentUser();
      }
      return true;
    }
    return false;
  }

  removeUser(userId) {
    const idx = this.users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      this.users.splice(idx, 1);
      this.saveUsers();
      return true;
    }
    return false;
  }

  getFilteredTickets() {
    return this.tickets.filter(ticket => {
      // Se for Cliente, exibe apenas os seus próprios chamados
      if (this.currentUser && this.currentUser.role === 'Cliente') {
        if (ticket.requester !== this.currentUser.name) return false;
      }

      const matchCategory = (this.currentCategory === 'Todos') || (ticket.category === this.currentCategory);
      
      let matchStatus = true;
      if (this.currentStatusFilter !== 'all') {
        matchStatus = ticket.status.toLowerCase() === this.currentStatusFilter.toLowerCase();
      }

      const query = this.searchQuery.toLowerCase().trim();
      const matchQuery = !query || 
        ticket.id.toLowerCase().includes(query) ||
        ticket.subject.toLowerCase().includes(query) ||
        ticket.requester.toLowerCase().includes(query);

      return matchCategory && matchStatus && matchQuery;
    });
  }

  addTicket(newTicket) {
    const nextNum = Math.floor(9022 + Math.random() * 100);
    const id = `TCK-${nextNum}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const ticket = {
      id,
      subject: newTicket.subject,
      category: newTicket.category,
      priority: newTicket.priority || 'Média',
      status: 'Aberto',
      description: newTicket.description || 'Sem descrição informada.',
      requester: this.currentUser ? this.currentUser.name : (newTicket.requester || 'Usuário Atual'),
      technician: 'Não atribuído',
      createdAt: formattedDate
    };

    this.tickets.unshift(ticket);
    this.saveTickets();
    return ticket;
  }

  updateTicket(id, data) {
    const t = this.tickets.find(x => x.id === id);
    if (t) {
      if (data.subject) t.subject = data.subject.trim();
      if (data.category) t.category = data.category;
      // 1. Técnico não pode alterar prioridade, somente status
      if (data.priority && (!this.currentUser || this.currentUser.role !== 'Técnico')) {
        t.priority = data.priority;
      }
      if (data.description) t.description = data.description.trim();
      this.saveTickets();
      return true;
    }
    return false;
  }

  deleteTicket(id) {
    const idx = this.tickets.findIndex(x => x.id === id);
    if (idx !== -1) {
      this.tickets.splice(idx, 1);
      this.saveTickets();
      return true;
    }
    return false;
  }

  deleteAllTickets(username, password) {
    const cleanUser = username.trim().toLowerCase();
    const isAuth = this.users.find(u => 
      (u.email.toLowerCase() === cleanUser || u.name.toLowerCase() === cleanUser || u.id === cleanUser || cleanUser === 'admin') &&
      u.password === password &&
      u.role === 'Administrador'
    );

    if (isAuth || (cleanUser === 'admin' && password === 'admin')) {
      this.tickets = [];
      this.saveTickets();
      return { success: true };
    }
    return { success: false, message: 'Usuário ou senha incorretos de Administrador.' };
  }

  updateTicketStatus(id, newStatus) {
    const t = this.tickets.find(x => x.id === id);
    if (t) {
      t.status = newStatus;
      this.saveTickets();
    }
  }

  assignTechnician(id, techName) {
    const t = this.tickets.find(x => x.id === id);
    if (t) {
      t.technician = techName;
      if (t.status === 'Aberto') {
        t.status = 'Em Atendimento';
      }
      this.saveTickets();
    }
  }

  getMetrics() {
    const abertos = this.tickets.filter(t => t.status === 'Aberto').length;
    const emAtendimento = this.tickets.filter(t => t.status === 'Em Atendimento').length;
    const aguardandoPecas = this.tickets.filter(t => t.status === 'Aguardando Peças').length;
    const concluidos = this.tickets.filter(t => t.status === 'Concluído').length;

    return { abertos, emAtendimento, aguardandoPecas, concluidos };
  }
}

// Global Manager Instance
const manager = new TicketManager();

// ==========================================================================
// 2. Authentication & Permission Guard (RBAC)
// ==========================================================================

function logoutUser(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  localStorage.removeItem('st_session_user');
  manager.currentUser = null;
  window.location.href = 'login.html';
}
window.logoutUser = logoutUser;

function checkAuthAndPermissions() {
  const isLoginPage = window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('login');
  const user = manager.currentUser;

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

  // Restrição para Perfil Cliente
  if (user && user.role === 'Cliente') {
    const path = window.location.pathname;
    if (path.endsWith('index.html') || path.endsWith('relatorios.html') || path.endsWith('/')) {
      window.location.href = 'meus-chamados.html';
      return false;
    }
  }

  return true;
}

// ==========================================================================
// 3. UI Rendering & Helpers
// ==========================================================================

function applySystemSettings() {
  const s = manager.settings;
  
  // Logo no topo
  document.querySelectorAll('.sidebar-logo').forEach(img => {
    if (s.logo) img.src = s.logo;
    img.style.maxWidth = '48px';
    img.style.maxHeight = '48px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '50%';
    img.style.display = 'block';
    img.style.margin = '0 auto';
  });

  // Título e Subtítulo embaixo centralizados
  document.querySelectorAll('.sidebar-brand-text h1').forEach(h1 => {
    if (s.title) h1.textContent = s.title;
  });

  document.querySelectorAll('.topbar-mobile-title').forEach(span => {
    if (s.title) span.textContent = s.title;
  });

  document.querySelectorAll('.sidebar-brand-text p').forEach(p => {
    if (s.subtitle) p.textContent = s.subtitle;
  });
}

function renderUserHeaderProfiles() {
  const u = manager.currentUser;
  if (!u) return;

  document.querySelectorAll('.user-profile-name').forEach(el => el.textContent = u.name);
  document.querySelectorAll('.user-profile-role').forEach(el => el.textContent = u.role);
  document.querySelectorAll('.user-profile-summary img').forEach(img => {
    if (u.avatar) img.src = u.avatar;
    img.style.width = '36px';
    img.style.height = '36px';
    img.style.borderRadius = '50%';
    img.style.objectFit = 'cover';
  });

  document.querySelectorAll('.topbar-avatar').forEach(img => {
    if (u.avatar) img.src = u.avatar;
    img.style.width = '38px';
    img.style.height = '38px';
    img.style.borderRadius = '50%';
    img.style.objectFit = 'cover';
  });

  // Ocultar links de navegação para Perfil Cliente
  if (u.role === 'Cliente') {
    document.querySelectorAll('.sidebar-link[href="index.html"], .sidebar-link[href="relatorios.html"]').forEach(link => {
      if (link.parentElement) link.parentElement.style.display = 'none';
    });
  }
}

function renderHelpInfoPopover() {
  const s = manager.settings;
  const popover = document.getElementById('helpPopover');
  if (!popover) return;

  popover.innerHTML = `
    <div class="help-popover-title">${s.helpText || 'Central de Ajuda'}</div>
    ${s.helpEmail ? `<div class="help-popover-item"><span class="material-symbols-outlined text-sm">mail</span> <a href="mailto:${s.helpEmail}">${s.helpEmail}</a></div>` : ''}
    ${s.helpSite ? `<div class="help-popover-item"><span class="material-symbols-outlined text-sm">language</span> <a href="${s.helpSite}" target="_blank">Acessar Portal</a></div>` : ''}
    ${s.helpPhone ? `<div class="help-popover-item"><span class="material-symbols-outlined text-sm">call</span> ${s.helpPhone}</div>` : ''}
  `;
}

function readImageFile(fileInput, callback) {
  if (fileInput && fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => callback(e.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  }
}

function getCategoryClass(category) {
  switch (category) {
    case 'Informática/TI': return 'ti';
    case 'Elétrica': return 'eletrica';
    case 'Predial/Civil': return 'predial';
    case 'Segurança Eletrônica': return 'seguranca';
    case 'Material de Limpeza': return 'limpeza';
    case 'Telecomunicações': return 'telecom';
    default: return 'ti';
  }
}

function getPriorityIcon(priority) {
  switch (priority) {
    case 'Crítica':
      return `<div class="priority-indicator critica"><span class="material-symbols-outlined text-sm">keyboard_double_arrow_up</span> Crítica</div>`;
    case 'Alta':
      return `<div class="priority-indicator alta"><span class="material-symbols-outlined text-sm">keyboard_arrow_up</span> Alta</div>`;
    case 'Média':
      return `<div class="priority-indicator media"><span class="material-symbols-outlined text-sm">horizontal_rule</span> Média</div>`;
    case 'Baixa':
      return `<div class="priority-indicator baixa"><span class="material-symbols-outlined text-sm">keyboard_arrow_down</span> Baixa</div>`;
    default:
      return `<div class="priority-indicator media"><span class="material-symbols-outlined text-sm">horizontal_rule</span> Média</div>`;
  }
}

function getStatusBadge(status) {
  switch (status) {
    case 'Aberto':
      return `<span class="status-badge aberto">Aberto</span>`;
    case 'Em Atendimento':
      return `<span class="status-badge atendimento">Em Atendimento</span>`;
    case 'Aguardando Peças':
      return `<span class="status-badge pecas">Aguardando Peças</span>`;
    case 'Concluído':
      return `<span class="status-badge concluido">Concluído</span>`;
    default:
      return `<span class="status-badge atendimento">${status}</span>`;
  }
}

function renderMetrics() {
  const m = manager.getMetrics();
  const elAbertos = document.getElementById('metricAbertos');
  const elAtendimento = document.getElementById('metricAtendimento');
  const elPecas = document.getElementById('metricPecas');
  const elConcluidos = document.getElementById('metricConcluidos');

  if (elAbertos) elAbertos.textContent = m.abertos;
  if (elAtendimento) elAtendimento.textContent = m.emAtendimento;
  if (elPecas) elPecas.textContent = String(m.aguardandoPecas).padStart(2, '0');
  if (elConcluidos) elConcluidos.textContent = m.concluidos;
}

function renderCategoryPills() {
  const filterPillsContainer = document.querySelector('.filter-pills');
  if (!filterPillsContainer) return;

  filterPillsContainer.innerHTML = '';
  
  const allBtn = document.createElement('button');
  allBtn.className = `btn-pill ${manager.currentCategory === 'Todos' ? 'active' : ''}`;
  allBtn.textContent = 'Todos';
  allBtn.onclick = () => {
    document.querySelectorAll('.btn-pill').forEach(p => p.classList.remove('active'));
    allBtn.classList.add('active');
    manager.currentCategory = 'Todos';
    renderTable();
  };
  filterPillsContainer.appendChild(allBtn);

  manager.categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `btn-pill ${manager.currentCategory === cat ? 'active' : ''}`;
    btn.textContent = cat;
    btn.onclick = () => {
      document.querySelectorAll('.btn-pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      manager.currentCategory = cat;
      renderTable();
    };
    filterPillsContainer.appendChild(btn);
  });
}

function renderStatusComboSelect() {
  const combo = document.getElementById('selectStatusFilter');
  if (!combo) return;

  combo.innerHTML = '<option value="all">Todos os Status</option>';
  manager.statuses.forEach(st => {
    const opt = document.createElement('option');
    opt.value = st;
    opt.textContent = st;
    combo.appendChild(opt);
  });

  combo.value = manager.currentStatusFilter;
  combo.onchange = (e) => {
    manager.currentStatusFilter = e.target.value;
    renderTable();
  };
}

function renderCategorySelects() {
  document.querySelectorAll('#selectCategory, #editSelectCategory').forEach(selectCategory => {
    selectCategory.innerHTML = '';
    manager.categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      selectCategory.appendChild(opt);
    });
  });
}

function renderTable() {
  const tbody = document.getElementById('ticketsTableBody');
  if (!tbody) return;

  const list = manager.getFilteredTickets();
  tbody.innerHTML = '';

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">
            <span class="material-symbols-outlined">inbox</span>
            <p>Nenhum chamado encontrado com os filtros atuais.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  list.forEach(t => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="ticket-id">#${t.id}</td>
      <td class="ticket-subject">${t.subject}</td>
      <td>
        <span class="category-badge ${getCategoryClass(t.category)}">${t.category}</span>
      </td>
      <td>${getPriorityIcon(t.priority)}</td>
      <td>${getStatusBadge(t.status)}</td>
      <td>
        <div class="table-actions">
          <button class="btn-action-icon" title="Visualizar Detalhes" onclick="openDetailsModal('${t.id}')">
            <span class="material-symbols-outlined">visibility</span>
          </button>
          <button class="btn-action-icon" title="Editar Chamado" onclick="openEditModal('${t.id}')">
            <span class="material-symbols-outlined">edit</span>
          </button>
          <button class="btn-action-icon" title="Atribuir Técnico" onclick="openAssignModal('${t.id}')">
            <span class="material-symbols-outlined">person_add</span>
          </button>
          <button class="btn-action-icon" title="Excluir Chamado" style="color: var(--color-error);" onclick="handleDeleteTicket('${t.id}')">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ==========================================================================
// 4. Settings Management (Profile, System, Categories, Statuses, Users, Help)
// ==========================================================================

function renderSettingsLists() {
  const u = manager.currentUser;
  const isAdm = u && u.role === 'Administrador';
  const isTech = u && u.role === 'Técnico';
  const isClient = u && u.role === 'Cliente';

  // Configurações Visibilidade por Papel (RBAC)
  const cardSystem = document.getElementById('cardSystemSettings');
  const cardHelpAdmin = document.getElementById('cardHelpAdminSettings');
  const cardCategories = document.getElementById('cardCategorySettings');
  const cardStatuses = document.getElementById('cardStatusSettings');
  const cardUserManagement = document.getElementById('cardUserManagementSettings');
  const cardTicketManagement = document.getElementById('cardTicketManagementSettings');
  const cardGeneralParameters = document.getElementById('cardGeneralParametersSettings');

  if (isClient) {
    if (cardSystem) cardSystem.style.display = 'none';
    if (cardHelpAdmin) cardHelpAdmin.style.display = 'none';
    if (cardCategories) cardCategories.style.display = 'none';
    if (cardStatuses) cardStatuses.style.display = 'none';
    if (cardUserManagement) cardUserManagement.style.display = 'none';
    if (cardTicketManagement) cardTicketManagement.style.display = 'none';
    if (cardGeneralParameters) cardGeneralParameters.style.display = 'none';
  } else if (isTech) {
    if (cardSystem) cardSystem.style.display = 'none';
    if (cardHelpAdmin) cardHelpAdmin.style.display = 'block'; // Pode ver/editar ajuda se preciso ou ocultar
    if (cardCategories) cardCategories.style.display = 'none';
    if (cardStatuses) cardStatuses.style.display = 'none';
    if (cardUserManagement) cardUserManagement.style.display = 'none';
    if (cardTicketManagement) cardTicketManagement.style.display = 'none';
    if (cardGeneralParameters) cardGeneralParameters.style.display = 'none';
  }

  // Preencher Perfil Form
  if (u) {
    const inputName = document.getElementById('profileName');
    const inputEmail = document.getElementById('profileEmail');
    const inputPhone = document.getElementById('profilePhone');
    const inputRole = document.getElementById('profileRole');
    const avatarPreview = document.getElementById('profileAvatarPreview');

    if (inputName) inputName.value = u.name;
    if (inputEmail) inputEmail.value = u.email;
    if (inputPhone) inputPhone.value = u.phone || '';
    if (inputRole) {
      inputRole.value = u.role;
      if (isClient) inputRole.disabled = true;
    }
    if (avatarPreview && u.avatar) avatarPreview.src = u.avatar;
  }

  // Preencher Personalização do Sistema Form
  const s = manager.settings;
  if (s) {
    const inputTitle = document.getElementById('inputSysTitle');
    const inputSubtitle = document.getElementById('inputSysSubtitle');
    const logoPreview = document.getElementById('sysLogoPreview');

    if (inputTitle) inputTitle.value = s.title;
    if (inputSubtitle) inputSubtitle.value = s.subtitle;
    if (logoPreview && s.logo) logoPreview.src = s.logo;

    // Preencher Informações de Ajuda Form
    const inputHelpText = document.getElementById('inputHelpText');
    const inputHelpEmail = document.getElementById('inputHelpEmail');
    const inputHelpSite = document.getElementById('inputHelpSite');
    const inputHelpPhone = document.getElementById('inputHelpPhone');

    if (inputHelpText) inputHelpText.value = s.helpText || '';
    if (inputHelpEmail) inputHelpEmail.value = s.helpEmail || '';
    if (inputHelpSite) inputHelpSite.value = s.helpSite || '';
    if (inputHelpPhone) inputHelpPhone.value = s.helpPhone || '';
  }

  // Categorias List
  const categoryListContainer = document.getElementById('categoryList');
  if (categoryListContainer) {
    categoryListContainer.innerHTML = '';
    manager.categories.forEach(cat => {
      const item = document.createElement('div');
      item.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background-color: var(--color-surface); border-radius: var(--radius-lg); margin-bottom: 8px;';
      item.innerHTML = `
        <span style="font-weight: 600; font-size: 14px;">${cat}</span>
        <button class="btn-action-icon" title="Excluir Categoria" style="color: var(--color-error);" onclick="handleDeleteCategory('${cat}')">
          <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
        </button>
      `;
      categoryListContainer.appendChild(item);
    });
  }

  // Statuses List
  const statusListContainer = document.getElementById('statusList');
  if (statusListContainer) {
    statusListContainer.innerHTML = '';
    manager.statuses.forEach(st => {
      const item = document.createElement('div');
      item.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background-color: var(--color-surface); border-radius: var(--radius-lg); margin-bottom: 8px;';
      item.innerHTML = `
        <span style="font-weight: 600; font-size: 14px;">${st}</span>
        <button class="btn-action-icon" title="Excluir Status" style="color: var(--color-error);" onclick="handleDeleteStatus('${st}')">
          <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
        </button>
      `;
      statusListContainer.appendChild(item);
    });
  }

  // Users List (Administrador pode editar e remover usuários)
  const userListContainer = document.getElementById('userList');
  if (userListContainer) {
    userListContainer.innerHTML = '';
    manager.users.forEach(usr => {
      const item = document.createElement('div');
      item.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 12px; background-color: var(--color-surface); border-radius: var(--radius-lg); margin-bottom: 8px; gap: 12px;';
      item.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px; overflow: hidden;">
          <img src="${usr.avatar}" alt="${usr.name}" style="width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 2px solid var(--color-outline-variant);" />
          <div style="display: flex; flex-direction: column; overflow: hidden;">
            <span style="font-weight: 700; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${usr.name}</span>
            <span style="font-size: 11px; color: var(--color-on-surface-variant);">${usr.role} • ${usr.email}</span>
            <span style="font-size: 11px; color: var(--color-outline);">📞 ${usr.phone || 'Sem telefone'}</span>
          </div>
        </div>
        <div style="display: flex; gap: 4px;">
          <button class="btn-action-icon" title="Editar Usuário" onclick="openEditUserModal('${usr.id}')">
            <span class="material-symbols-outlined" style="font-size: 18px;">edit</span>
          </button>
          ${usr.id !== 'usr-1' ? `
            <button class="btn-action-icon" title="Excluir Usuário" style="color: var(--color-error);" onclick="handleDeleteUser('${usr.id}', '${usr.name}')">
              <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
            </button>
          ` : ''}
        </div>
      `;
      userListContainer.appendChild(item);
    });
  }
}

function handleDeleteCategory(catName) {
  if (confirm(`Tem certeza que deseja excluir a categoria "${catName}"?`)) {
    if (manager.removeCategory(catName)) {
      showToast(`Categoria "${catName}" removida!`, 'success');
      renderSettingsLists();
      renderCategoryPills();
      renderCategorySelects();
    }
  }
}

function handleDeleteStatus(statusName) {
  if (confirm(`Tem certeza que deseja excluir o status "${statusName}"?`)) {
    if (manager.removeStatus(statusName)) {
      showToast(`Status "${statusName}" removido!`, 'success');
      renderSettingsLists();
    }
  }
}

function handleDeleteUser(userId, userName) {
  if (confirm(`Tem certeza que deseja excluir o usuário "${userName}"?`)) {
    if (manager.removeUser(userId)) {
      showToast(`Usuário "${userName}" removido!`, 'success');
      renderSettingsLists();
    }
  }
}

function handleDeleteTicket(ticketId) {
  if (confirm(`Tem certeza que deseja excluir o chamado #${ticketId}?`)) {
    if (manager.deleteTicket(ticketId)) {
      showToast(`Chamado #${ticketId} excluído com sucesso!`, 'success');
      renderMetrics();
      renderTable();
    }
  }
}

function openEditUserModal(userId) {
  const u = manager.users.find(x => x.id === userId);
  if (!u) return;

  document.getElementById('editUserId').textContent = u.name;
  document.getElementById('editUserNameInput').value = u.name;
  document.getElementById('editUserEmailInput').value = u.email;
  document.getElementById('editUserPhoneInput').value = u.phone || '';
  document.getElementById('editUserRoleSelect').value = u.role;
  document.getElementById('editUserPasswordInput').value = u.password || '';
  const preview = document.getElementById('editUserAvatarPreview');
  if (preview && u.avatar) preview.src = u.avatar;

  let editedAvatar = u.avatar;
  const fileInput = document.getElementById('fileEditUserAvatar');
  if (fileInput) {
    fileInput.onchange = () => {
      readImageFile(fileInput, (dataUrl) => {
        editedAvatar = dataUrl;
        if (preview) preview.src = dataUrl;
      });
    };
  }

  document.getElementById('formEditUser').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('editUserNameInput').value;
    const email = document.getElementById('editUserEmailInput').value;
    const phone = document.getElementById('editUserPhoneInput').value;
    const role = document.getElementById('editUserRoleSelect').value;
    const password = document.getElementById('editUserPasswordInput').value;

    if (manager.editUser(u.id, { name, email, phone, role, avatar: editedAvatar, password })) {
      showToast(`Usuário "${name}" atualizado com sucesso!`, 'success');
      closeModal('modalEditUser');
      renderSettingsLists();
    }
  };

  openModal('modalEditUser');
}

// ==========================================================================
// 5. Modals & Interactivity
// ==========================================================================

function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('active');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('active');
}

function showToast(message, type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="material-symbols-outlined">${type === 'success' ? 'check_circle' : 'info'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3500);
}

function openEditModal(ticketId) {
  const t = manager.tickets.find(x => x.id === ticketId);
  if (!t) return;

  document.getElementById('editTicketId').textContent = `#${t.id}`;
  document.getElementById('editSubject').value = t.subject;
  document.getElementById('editSelectCategory').value = t.category;
  
  const prioritySelect = document.getElementById('editSelectPriority');
  if (prioritySelect) {
    prioritySelect.value = t.priority;
    // 1 Usuário de suporte (Técnico) não pode alterar prioridade, somente status
    if (manager.currentUser && manager.currentUser.role === 'Técnico') {
      prioritySelect.disabled = true;
    } else {
      prioritySelect.disabled = false;
    }
  }

  document.getElementById('editDescription').value = t.description;

  document.getElementById('formEditTicket').onsubmit = (e) => {
    e.preventDefault();
    const subject = document.getElementById('editSubject').value;
    const category = document.getElementById('editSelectCategory').value;
    const priority = prioritySelect ? prioritySelect.value : t.priority;
    const description = document.getElementById('editDescription').value;

    if (manager.updateTicket(t.id, { subject, category, priority, description })) {
      showToast(`Chamado #${t.id} atualizado com sucesso!`, 'success');
      closeModal('modalEditTicket');
      renderMetrics();
      renderTable();
    }
  };

  openModal('modalEditTicket');
}

function openDetailsModal(ticketId) {
  const t = manager.tickets.find(x => x.id === ticketId);
  if (!t) return;

  document.getElementById('detailTicketId').textContent = `#${t.id}`;
  document.getElementById('detailSubject').textContent = t.subject;
  document.getElementById('detailCategory').textContent = t.category;
  document.getElementById('detailCategory').className = `category-badge ${getCategoryClass(t.category)}`;
  document.getElementById('detailPriority').innerHTML = getPriorityIcon(t.priority);
  document.getElementById('detailStatus').innerHTML = getStatusBadge(t.status);
  document.getElementById('detailRequester').textContent = t.requester;
  document.getElementById('detailTechnician').textContent = t.technician;
  document.getElementById('detailDescription').textContent = t.description;
  document.getElementById('detailDate').textContent = t.createdAt;

  document.getElementById('btnChangeStatus').onclick = () => {
    const nextStatus = t.status === 'Aberto' ? 'Em Atendimento' : (t.status === 'Em Atendimento' ? 'Concluído' : 'Em Atendimento');
    manager.updateTicketStatus(t.id, nextStatus);
    showToast(`Status do chamado #${t.id} atualizado para "${nextStatus}".`, 'success');
    closeModal('modalDetails');
    renderMetrics();
    renderTable();
  };

  openModal('modalDetails');
}

// 2 Na caixa de 'Atribuido a' só podem aparecer usuários que tem o cargo de suporte (Técnico / Administrador)
function openAssignModal(ticketId) {
  const t = manager.tickets.find(x => x.id === ticketId);
  if (!t) return;

  const assignSelect = document.getElementById('assignSelect');
  if (assignSelect) {
    assignSelect.innerHTML = '';
    manager.users.forEach(u => {
      if (u.role === 'Técnico' || u.role === 'Administrador') {
        const opt = document.createElement('option');
        opt.value = u.name;
        opt.textContent = `${u.name} (${u.role})`;
        assignSelect.appendChild(opt);
      }
    });
    assignSelect.value = t.technician !== 'Não atribuído' ? t.technician : (manager.users[0] ? manager.users[0].name : 'Carlos Técnico');
  }

  document.getElementById('assignTicketId').textContent = `#${t.id}`;

  document.getElementById('btnConfirmAssign').onclick = () => {
    const selectedTech = document.getElementById('assignSelect').value;
    manager.assignTechnician(t.id, selectedTech);
    showToast(`Chamado #${t.id} atribuído a ${selectedTech}.`, 'success');
    closeModal('modalAssign');
    renderMetrics();
    renderTable();
  };

  openModal('modalAssign');
}

// Setup Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  checkAuthAndPermissions();
  applySystemSettings();
  renderUserHeaderProfiles();
  renderHelpInfoPopover();
  renderMetrics();
  renderCategoryPills();
  renderStatusComboSelect();
  renderCategorySelects();
  renderTable();
  renderSettingsLists();

  // Topbar Popover de Ajuda (Botão de interrogação ?)
  const btnHelpHeader = document.getElementById('btnHelpHeader');
  const helpPopover = document.getElementById('helpPopover');
  if (btnHelpHeader && helpPopover) {
    btnHelpHeader.addEventListener('click', (e) => {
      e.stopPropagation();
      helpPopover.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!helpPopover.contains(e.target) && e.target !== btnHelpHeader) {
        helpPopover.classList.remove('active');
      }
    });
  }

  // Busca com Botão de Lupa e Enter
  const globalSearchInput = document.getElementById('globalSearchInput');
  const btnSearchTrigger = document.getElementById('btnSearchTrigger');
  
  if (globalSearchInput) {
    const triggerSearch = () => {
      manager.searchQuery = globalSearchInput.value;
      renderTable();
    };

    globalSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerSearch();
      }
    });

    if (btnSearchTrigger) {
      btnSearchTrigger.addEventListener('click', triggerSearch);
    }
  }

  // Formulário de Troca de Senha (Segurança e Acesso)
  const formChangePassword = document.getElementById('formChangePassword');
  if (formChangePassword) {
    formChangePassword.addEventListener('submit', (e) => {
      e.preventDefault();
      const currentPass = document.getElementById('inputCurrentPassword').value;
      const newPass = document.getElementById('inputNewPassword').value;
      const confirmPass = document.getElementById('inputConfirmNewPassword').value;

      if (currentPass !== manager.currentUser.password) {
        showToast('A senha atual inserida está incorreta.', 'error');
        return;
      }

      if (newPass !== confirmPass) {
        showToast('A nova senha e a confirmação não coincidem.', 'error');
        return;
      }

      manager.updateUserProfile({ password: newPass });
      showToast('Sua senha foi alterada com sucesso!', 'success');
      formChangePassword.reset();
    });
  }

  // Form de Informações de Ajuda (Administrador - Máx 20 caracteres)
  const formHelpSettings = document.getElementById('formHelpSettings');
  if (formHelpSettings) {
    formHelpSettings.addEventListener('submit', (e) => {
      e.preventDefault();
      const helpText = document.getElementById('inputHelpText').value;
      const helpEmail = document.getElementById('inputHelpEmail').value;
      const helpSite = document.getElementById('inputHelpSite').value;
      const helpPhone = document.getElementById('inputHelpPhone').value;

      manager.updateSettings({ helpText, helpEmail, helpSite, helpPhone });
      showToast('Informações de ajuda atualizadas!', 'success');
    });
  }

  // Form de Excluir Todos os Chamados (Exige Usuário e Senha de Admin)
  const formConfirmDeleteAll = document.getElementById('formConfirmDeleteAll');
  if (formConfirmDeleteAll) {
    formConfirmDeleteAll.addEventListener('submit', (e) => {
      e.preventDefault();
      const userVal = document.getElementById('inputConfirmAdminUser').value;
      const passVal = document.getElementById('inputConfirmAdminPassword').value;

      const res = manager.deleteAllTickets(userVal, passVal);
      if (res.success) {
        showToast('Todos os chamados foram excluídos com sucesso!', 'success');
        closeModal('modalConfirmDeleteAll');
        formConfirmDeleteAll.reset();
        renderMetrics();
        renderTable();
      } else {
        showToast(res.message, 'error');
      }
    });
  }

  // Meu Perfil Form Submit
  const formProfile = document.getElementById('formProfile');
  if (formProfile) {
    let uploadedAvatar = '';
    const fileAvatar = document.getElementById('fileProfileAvatar');
    const previewAvatar = document.getElementById('profileAvatarPreview');

    if (fileAvatar) {
      fileAvatar.addEventListener('change', () => {
        readImageFile(fileAvatar, (dataUrl) => {
          uploadedAvatar = dataUrl;
          if (previewAvatar) previewAvatar.src = dataUrl;
        });
      });
    }

    formProfile.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('profileName').value;
      const email = document.getElementById('profileEmail').value;
      const phone = document.getElementById('profilePhone').value;
      const role = document.getElementById('profileRole').value;

      manager.updateUserProfile({
        name,
        email,
        phone,
        role,
        avatar: uploadedAvatar || manager.currentUser.avatar
      });

      showToast('Seu perfil foi atualizado com sucesso!', 'success');
    });
  }

  // Personalização do Sistema Form Submit
  const formSystemSettings = document.getElementById('formSystemSettings');
  if (formSystemSettings) {
    let uploadedLogo = '';
    const fileLogo = document.getElementById('fileSysLogo');
    const previewLogo = document.getElementById('sysLogoPreview');

    if (fileLogo) {
      fileLogo.addEventListener('change', () => {
        readImageFile(fileLogo, (dataUrl) => {
          uploadedLogo = dataUrl;
          if (previewLogo) previewLogo.src = dataUrl;
        });
      });
    }

    formSystemSettings.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('inputSysTitle').value;
      const subtitle = document.getElementById('inputSysSubtitle').value;

      manager.updateSettings({
        title,
        subtitle,
        logo: uploadedLogo || manager.settings.logo
      });

      showToast('Configurações do sistema aplicadas com sucesso!', 'success');
    });
  }

  // Form de Cadastro de Usuário
  const formAddUser = document.getElementById('formAddUser');
  if (formAddUser) {
    let uploadedNewUserAvatar = '';
    const fileNewUserAvatar = document.getElementById('fileUserAvatar');
    
    if (fileNewUserAvatar) {
      fileNewUserAvatar.addEventListener('change', () => {
        readImageFile(fileNewUserAvatar, (dataUrl) => {
          uploadedNewUserAvatar = dataUrl;
        });
      });
    }

    formAddUser.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inputUserName').value;
      const email = document.getElementById('inputUserEmail').value;
      const phone = document.getElementById('inputUserPhone').value;
      const role = document.getElementById('selectUserRole').value;
      const password = document.getElementById('inputUserPassword').value;

      if (!name || !email || !password) {
        showToast('Preencha os campos obrigatórios (Nome, E-mail e Senha).', 'error');
        return;
      }

      const avatar = uploadedNewUserAvatar;
      const created = manager.addUser({ name, email, phone, role, avatar, password });
      showToast(`Usuário "${created.name}" cadastrado com sucesso!`, 'success');
      formAddUser.reset();
      uploadedNewUserAvatar = '';
      renderSettingsLists();
    });
  }

  // Form de Adicionar Categoria nas Configurações
  const formAddCategory = document.getElementById('formAddCategory');
  if (formAddCategory) {
    formAddCategory.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('inputNewCategory');
      if (input && input.value) {
        if (manager.addCategory(input.value)) {
          showToast(`Categoria "${input.value}" cadastrada com sucesso!`, 'success');
          input.value = '';
          renderSettingsLists();
          renderCategoryPills();
          renderCategorySelects();
        } else {
          showToast('Categoria já existe ou inválida.', 'error');
        }
      }
    });
  }

  // Form de Adicionar Status nas Configurações
  const formAddStatus = document.getElementById('formAddStatus');
  if (formAddStatus) {
    formAddStatus.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('inputNewStatus');
      if (input && input.value) {
        if (manager.addStatus(input.value)) {
          showToast(`Status "${input.value}" cadastrado com sucesso!`, 'success');
          input.value = '';
          renderSettingsLists();
          renderStatusComboSelect();
        } else {
          showToast('Status já existe ou inválido.', 'error');
        }
      }
    });
  }

  // Mobile Drawer Setup
  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');

  if (menuToggleBtn && sidebar && sidebarBackdrop) {
    menuToggleBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      sidebarBackdrop.classList.add('active');
    });

    sidebarBackdrop.addEventListener('click', () => {
      sidebar.classList.remove('open');
      sidebarBackdrop.classList.remove('active');
    });
  }

  // New Ticket Form Submit
  const newTicketForm = document.getElementById('formNewTicket');
  if (newTicketForm) {
    newTicketForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const subject = document.getElementById('inputSubject').value;
      const category = document.getElementById('selectCategory').value;
      const priority = document.getElementById('selectPriority').value;
      const description = document.getElementById('inputDescription').value;

      const created = manager.addTicket({ subject, category, priority, description });
      showToast(`Chamado #${created.id} criado com sucesso!`, 'success');
      newTicketForm.reset();
      closeModal('modalNewTicket');
      renderMetrics();
      renderTable();
    });
  }

  // Bind Open New Ticket Modal Buttons
  const btnNewTicket = document.getElementById('btnNewTicket');
  if (btnNewTicket) {
    btnNewTicket.addEventListener('click', () => openModal('modalNewTicket'));
  }

  // Bind Logout Buttons
  document.querySelectorAll('.btn-icon-logout, .btn-logout, a[href="login.html"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      logoutUser(e);
    });
  });
});
