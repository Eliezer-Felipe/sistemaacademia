// Dados em memória (localStorage para persistência)
let users = JSON.parse(localStorage.getItem('users')) || [];
let alunos = JSON.parse(localStorage.getItem('alunos')) || [];
let professores = JSON.parse(localStorage.getItem('professores')) || [];
let personal = JSON.parse(localStorage.getItem('personal')) || [];
let currentUser = null;
let editingId = null;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Event listeners para formulários
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('alunoForm').addEventListener('submit', handleAlunoForm);
    document.getElementById('professorForm').addEventListener('submit', handleProfessorForm);
    document.getElementById('personalForm').addEventListener('submit', handlePersonalForm);
    
    // Verificar se usuário já está logado
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    }
    
    // Carregar dados iniciais
    loadTables();
});

// Funções de Autenticação
function showLoginForm() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.remove('active');
}

function showRegisterForm() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.querySelectorAll('.tab-btn')[0].classList.remove('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showDashboard();
    } else {
        alert('Email ou senha incorretos!');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    // Verificar se email já existe
    if (users.find(u => u.email === email)) {
        alert('Este email já está cadastrado!');
        return;
    }
    
    const newUser = {
        id: Date.now(),
        name,
        email,
        password
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('Cadastro realizado com sucesso! Faça login para continuar.');
    showLoginForm();
    document.getElementById('registerForm').reset();
}

function showDashboard() {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('dashboardScreen').classList.add('active');
    document.getElementById('userName').textContent = currentUser.name;
    loadTables();
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('dashboardScreen').classList.remove('active');
    
    // Limpar formulários
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
}

// Navegação do Dashboard
function showSection(section) {
    // Remover active de todas as seções
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    
    // Ativar seção selecionada
    document.getElementById(section + 'Section').classList.add('active');
    event.target.classList.add('active');
}

// Funções de Modal
function openModal(modalId, isEdit = false) {
    document.getElementById(modalId).style.display = 'block';
    
    // Só resetar se não for edição
    if (!isEdit) {
        editingId = null;
        
        // Limpar formulário
        if (modalId === 'alunoModal') {
            document.getElementById('alunoForm').reset();
            document.getElementById('alunoModalTitle').textContent = 'Adicionar Aluno';
        } else if (modalId === 'professorModal') {
            document.getElementById('professorForm').reset();
            document.getElementById('professorModalTitle').textContent = 'Adicionar Professor';
        } else if (modalId === 'personalModal') {
            document.getElementById('personalForm').reset();
            document.getElementById('personalModalTitle').textContent = 'Adicionar Personal Trainer';
        }
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    editingId = null;
    
    // Limpar formulários ao fechar
    if (modalId === 'alunoModal') {
        document.getElementById('alunoForm').reset();
    } else if (modalId === 'professorModal') {
        document.getElementById('professorForm').reset();
    } else if (modalId === 'personalModal') {
        document.getElementById('personalForm').reset();
    }
}

// Gerenciamento de Alunos
function handleAlunoForm(e) {
    e.preventDefault();
    
    const aluno = {
        id: editingId || Date.now(),
        nome: document.getElementById('alunoNome').value,
        email: document.getElementById('alunoEmail').value,
        telefone: document.getElementById('alunoTelefone').value,
        plano: document.getElementById('alunoPlano').value
    };
    
    if (editingId) {
        // Editar aluno existente
        const index = alunos.findIndex(a => a.id === editingId);
        if (index !== -1) {
            alunos[index] = aluno;
            console.log('Aluno editado:', aluno);
        }
    } else {
        // Adicionar novo aluno
        alunos.push(aluno);
        console.log('Novo aluno adicionado:', aluno);
    }
    
    localStorage.setItem('alunos', JSON.stringify(alunos));
    loadAlunosTable();
    closeModal('alunoModal');
    document.getElementById('alunoForm').reset();
    editingId = null; // Limpar o ID de edição
}

function editAluno(id) {
    const aluno = alunos.find(a => a.id === id);
    if (aluno) {
        editingId = id;
        document.getElementById('alunoModalTitle').textContent = 'Editar Aluno';
        document.getElementById('alunoNome').value = aluno.nome;
        document.getElementById('alunoEmail').value = aluno.email;
        document.getElementById('alunoTelefone').value = aluno.telefone;
        document.getElementById('alunoPlano').value = aluno.plano;
        openModal('alunoModal', true);
    }
}

function deleteAluno(id) {
    if (confirm('Tem certeza que deseja excluir este aluno?')) {
        alunos = alunos.filter(a => a.id !== id);
        localStorage.setItem('alunos', JSON.stringify(alunos));
        loadAlunosTable();
    }
}

function loadAlunosTable() {
    const tbody = document.querySelector('#alunosTable tbody');
    tbody.innerHTML = '';
    
    alunos.forEach(aluno => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${aluno.nome}</td>
            <td>${aluno.email}</td>
            <td>${aluno.telefone}</td>
            <td>${aluno.plano}</td>
            <td>
                <button class="btn-edit" onclick="editAluno(${aluno.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-delete" onclick="deleteAluno(${aluno.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </td>
        `;
    });
}

// Gerenciamento de Professores
function handleProfessorForm(e) {
    e.preventDefault();
    
    const professor = {
        id: editingId || Date.now(),
        nome: document.getElementById('professorNome').value,
        email: document.getElementById('professorEmail').value,
        especialidade: document.getElementById('professorEspecialidade').value,
        telefone: document.getElementById('professorTelefone').value
    };
    
    if (editingId) {
        // Editar professor existente
        const index = professores.findIndex(p => p.id === editingId);
        if (index !== -1) {
            professores[index] = professor;
            console.log('Professor editado:', professor);
        }
    } else {
        // Adicionar novo professor
        professores.push(professor);
        console.log('Novo professor adicionado:', professor);
    }
    
    localStorage.setItem('professores', JSON.stringify(professores));
    loadProfessoresTable();
    closeModal('professorModal');
    document.getElementById('professorForm').reset();
    editingId = null; // Limpar o ID de edição
}

function editProfessor(id) {
    const professor = professores.find(p => p.id === id);
    if (professor) {
        editingId = id;
        document.getElementById('professorModalTitle').textContent = 'Editar Professor';
        document.getElementById('professorNome').value = professor.nome;
        document.getElementById('professorEmail').value = professor.email;
        document.getElementById('professorEspecialidade').value = professor.especialidade;
        document.getElementById('professorTelefone').value = professor.telefone;
        openModal('professorModal', true);
    }
}

function deleteProfessor(id) {
    if (confirm('Tem certeza que deseja excluir este professor?')) {
        professores = professores.filter(p => p.id !== id);
        localStorage.setItem('professores', JSON.stringify(professores));
        loadProfessoresTable();
    }
}

function loadProfessoresTable() {
    const tbody = document.querySelector('#professoresTable tbody');
    tbody.innerHTML = '';
    
    professores.forEach(professor => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${professor.nome}</td>
            <td>${professor.email}</td>
            <td>${professor.especialidade}</td>
            <td>${professor.telefone}</td>
            <td>
                <button class="btn-edit" onclick="editProfessor(${professor.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-delete" onclick="deleteProfessor(${professor.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </td>
        `;
    });
}

// Gerenciamento de Personal Trainers
function handlePersonalForm(e) {
    e.preventDefault();
    
    const personalTrainer = {
        id: editingId || Date.now(),
        nome: document.getElementById('personalNome').value,
        email: document.getElementById('personalEmail').value,
        especialidade: document.getElementById('personalEspecialidade').value,
        valorHora: parseFloat(document.getElementById('personalValorHora').value)
    };
    
    if (editingId) {
        // Editar personal existente
        const index = personal.findIndex(p => p.id === editingId);
        if (index !== -1) {
            personal[index] = personalTrainer;
            console.log('Personal editado:', personalTrainer);
        }
    } else {
        // Adicionar novo personal
        personal.push(personalTrainer);
        console.log('Novo personal adicionado:', personalTrainer);
    }
    
    localStorage.setItem('personal', JSON.stringify(personal));
    loadPersonalTable();
    closeModal('personalModal');
    document.getElementById('personalForm').reset();
    editingId = null; // Limpar o ID de edição
}

function editPersonal(id) {
    const personalTrainer = personal.find(p => p.id === id);
    if (personalTrainer) {
        editingId = id;
        document.getElementById('personalModalTitle').textContent = 'Editar Personal Trainer';
        document.getElementById('personalNome').value = personalTrainer.nome;
        document.getElementById('personalEmail').value = personalTrainer.email;
        document.getElementById('personalEspecialidade').value = personalTrainer.especialidade;
        document.getElementById('personalValorHora').value = personalTrainer.valorHora;
        openModal('personalModal', true);
    }
}

function deletePersonal(id) {
    if (confirm('Tem certeza que deseja excluir este personal trainer?')) {
        personal = personal.filter(p => p.id !== id);
        localStorage.setItem('personal', JSON.stringify(personal));
        loadPersonalTable();
    }
}

function loadPersonalTable() {
    const tbody = document.querySelector('#personalTable tbody');
    tbody.innerHTML = '';
    
    personal.forEach(personalTrainer => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${personalTrainer.nome}</td>
            <td>${personalTrainer.email}</td>
            <td>${personalTrainer.especialidade}</td>
            <td>R$ ${personalTrainer.valorHora.toFixed(2)}</td>
            <td>
                <button class="btn-edit" onclick="editPersonal(${personalTrainer.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-delete" onclick="deletePersonal(${personalTrainer.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </td>
        `;
    });
}

// Carregar todas as tabelas
function loadTables() {
    loadAlunosTable();
    loadProfessoresTable();
    loadPersonalTable();
}

// Fechar modal clicando fora
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}