// Dados dos instrutores
const instrutores = [
    { id: 1, nome: "Allison Fabrício", foto: "instrutor1.jpg", categoria: "Moto" },
    { id: 2, nome: "Geferson Ferreira", foto: "instrutor2.jpg", categoria: "Carro" },
    { id: 3, nome: "José Edson", foto: "instrutor3.jpg", categoria: "Ônibus" },
    { id: 4, nome: "José Roberto", foto: "instrutor4.jpg", categoria: "Moto" },
    { id: 5, nome: "Júlio César", foto: "instrutor5.jpg", categoria: "Carro" },
    { id: 6, nome: "Leonardo dos Santos", foto: "instrutor6.jpg", categoria: "Moto" },
    { id: 7, nome: "Luciano da Silva", foto: "instrutor7.jpg", categoria: "Carro" },
    { id: 8, nome: "Luiz Pedro", foto: "instrutor8.jpg", categoria: "Carro" },
    { id: 9, nome: "Márcio Cícero", foto: "instrutor9.jpg", categoria: "Moto" },
    { id: 10, nome: "Marcos Cícero", foto: "instrutor10.jpg", categoria: "Moto" },
    { id: 11, nome: "Sebastião Marculino", foto: "instrutor11.jpg", categoria: "Carro" }
];

// Variável para armazenar dados do aluno logado
let alunoLogado = null;

// Configuração inicial quando o DOM é carregado
document.addEventListener('DOMContentLoaded', function() {
    // Configura a máscara para o CPF
    document.getElementById('cpf').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.length > 11) {
            value = value.slice(0, 11);
        }
        
        // Aplica a máscara: XXX.XXX.XXX-XX
        if (value.length > 9) {
            value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
        } else if (value.length > 6) {
            value = value.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
        } else if (value.length > 3) {
            value = value.replace(/(\d{3})(\d{1,3})/, '$1.$2');
        }
        
        e.target.value = value;
    });

    // Impede a entrada de números no campo nome
    document.getElementById('nomeAlunoLogin').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/[0-9]/g, '');
    });

    // Verifica se já está logado
    const alunoSalvo = localStorage.getItem('alunoLogado');
    if (alunoSalvo) {
        alunoLogado = JSON.parse(alunoSalvo);
        mostrarAreaLogada();
    } else {
        document.getElementById('loginSection').style.display = 'block';
    }

    // Configura o formulário de login
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        fazerLogin();
    });

    // Verifica avaliação parcial salva
    const avaliacaoSalva = localStorage.getItem('avaliacaoParcial');
    if (avaliacaoSalva && alunoLogado) {
        if (confirm('Você tem uma avaliação não enviada. Deseja continuar?')) {
            const dados = JSON.parse(avaliacaoSalva);
            selecionarInstrutor({id: dados.instrutorId, nome: dados.instrutorNome});

            setTimeout(() => {
                ['didatica', 'paciencia', 'veiculo', 'pontualidade', 'tempo_aula'].forEach(name => {
                    if (dados[name]) {
                        document.querySelector(`input[name="${name}"][value="${dados[name]}"]`).checked = true;
                        updateStars(name, dados[name]);
                    }
                });
                if (dados.comentario) document.getElementById('comentario').value = dados.comentario;
                if (dados.nomeAluno) document.getElementById('nomeAluno').value = dados.nomeAluno;
            }, 100);
        } else {
            localStorage.removeItem('avaliacaoParcial');
        }
    }

    // Carrega os instrutores e configura os filtros
    if (alunoLogado) {
        carregarInstrutores();
        setupStarRating();
    }
});

// Função para validar CPF (formato e dígitos verificadores)
function validarCPF(cpf) {
    // Remove caracteres não numéricos
    cpf = cpf.replace(/\D/g, '');
    
    // Verifica se tem 11 dígitos
    if (cpf.length !== 11) {
        return false;
    }
    
    // Verifica se todos os dígitos são iguais (CPF inválido)
    if (/^(\d)\1{10}$/.test(cpf)) {
        return false;
    }
    
    // Validação dos dígitos verificadores
    let soma = 0;
    let resto;
    
    for (let i = 1; i <= 9; i++) {
        soma = soma + parseInt(cpf.substring(i-1, i)) * (11 - i);
    }
    
    resto = (soma * 10) % 11;
    
    if ((resto === 10) || (resto === 11)) {
        resto = 0;
    }
    
    if (resto !== parseInt(cpf.substring(9, 10))) {
        return false;
    }
    
    soma = 0;
    for (let i = 1; i <= 10; i++) {
        soma = soma + parseInt(cpf.substring(i-1, i)) * (12 - i);
    }
    
    resto = (soma * 10) % 11;
    
    if ((resto === 10) || (resto === 11)) {
        resto = 0;
    }
    
    if (resto !== parseInt(cpf.substring(10, 11))) {
        return false;
    }
    
    return true;
}

// Função para validar nome (apenas letras e espaços, com pelo menos nome e sobrenome)
function validarNome(nome) {
    // Remove espaços extras e verifica se tem pelo menos duas palavras
    const partesNome = nome.trim().split(/\s+/);
    if (partesNome.length < 2) {
        return false;
    }
    
    // Verifica se contém apenas letras, espaços e acentos
    return /^[A-Za-zÀ-ÿ\s]+$/.test(nome);
}

// Função para fazer login
function fazerLogin() {
    const cpf = document.getElementById('cpf').value.trim();
    const nome = document.getElementById('nomeAlunoLogin').value.trim();

    if (!cpf || !nome) {
        alert('Por favor, preencha todos os campos');
        return;
    }

    // Valida CPF
    if (!validarCPF(cpf)) {
        alert('CPF inválido. Digite os 11 números do CPF corretamente.');
        return;
    }

    // Valida nome
    if (!validarNome(nome)) {
        alert('Nome inválido. Digite pelo menos nome e sobrenome (apenas letras).');
        return;
    }

    // Remove formatação do CPF para armazenar apenas números
    const cpfNumeros = cpf.replace(/\D/g, '');

    alunoLogado = {
        cpf: cpfNumeros,
        nome,
        avaliacoesRealizadas: JSON.parse(localStorage.getItem(`avaliacoes_${cpfNumeros}`)) || []
    };

    localStorage.setItem('alunoLogado', JSON.stringify(alunoLogado));
    mostrarAreaLogada();
    carregarInstrutores();
    setupStarRating();
}

// Mostra a área logada após o login
function mostrarAreaLogada() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('instrutoresSection').style.display = 'block';
    
    // Adiciona info do aluno no topo
    const alunoInfo = document.querySelector('.aluno-info');
    alunoInfo.innerHTML = `
        <span>Aluno: <strong>${alunoLogado.nome}</strong> (CPF: ${alunoLogado.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')})</span>
        <button id="logoutBtn">Sair</button>
    `;
    
    document.getElementById('logoutBtn').addEventListener('click', fazerLogout);
    
    // Adiciona filtros
    adicionarFiltros();
}

// Função para fazer logout
function fazerLogout() {
    if (confirm('Deseja realmente sair do sistema?')) {
        alunoLogado = null;
        localStorage.removeItem('alunoLogado');
        location.reload();
    }
}

// Adiciona filtros por categoria
function adicionarFiltros() {
    const categorias = [...new Set(instrutores.map(i => i.categoria))];
    const filtroHTML = categorias.map(cat => 
        `<button class="filtro-btn" data-categoria="${cat}">${cat}</button>`
    ).join('');
    
    const filtrosContainer = document.querySelector('.filtros-container');
    if (filtrosContainer) {
        document.getElementById('filtrosCategoria').innerHTML = `
            ${filtroHTML}
            <button class="filtro-btn ativo" data-categoria="todos">Todos</button>
        `;
        
        // Event listeners para filtros
        document.querySelectorAll('.filtro-btn').forEach(btn => {
            btn.addEventListener('click', () => filtrarInstrutores(btn.dataset.categoria));
        });
        
        // Event listener para busca
        document.getElementById('buscaInstrutor').addEventListener('input', (e) => {
            filtrarInstrutores('todos', e.target.value.toLowerCase());
        });
    }
}

// Filtra instrutores por categoria e/ou termo de busca
function filtrarInstrutores(categoria, termoBusca = '') {
    const cards = document.querySelectorAll('.instrutor-card');
    
    cards.forEach(card => {
        const cardCategoria = card.querySelector('.categoria').textContent;
        const cardNome = card.querySelector('h3').textContent.toLowerCase();
        const mostra = 
            (categoria === 'todos' || cardCategoria === categoria) &&
            (termoBusca === '' || cardNome.includes(termoBusca));
        
        card.style.display = mostra ? 'block' : 'none';
    });
    
    document.querySelectorAll('.filtro-btn').forEach(btn => {
        btn.classList.toggle('ativo', btn.dataset.categoria === categoria);
    });
}

// Configura o sistema de estrelas
function setupStarRating() {
    document.querySelectorAll('.rating').forEach(ratingContainer => {
        const stars = ratingContainer.querySelectorAll('input[type="radio"]');
        const starLabels = ratingContainer.querySelectorAll('.star');

        stars.forEach((star, index) => {
            star.addEventListener('change', () => {
                starLabels.forEach((label, i) => {
                    label.style.color = i <= index ? '#f1c40f' : '#ddd';
                });
                salvarAvaliacaoParcial();
            });
        });
    });
}

// Atualiza visualização das estrelas
function updateStars(name, value) {
    const ratingContainer = document.querySelector(`input[name="${name}"][value="${value}"]`).closest('.rating');
    const stars = ratingContainer.querySelectorAll('input[type="radio"]');
    const starLabels = ratingContainer.querySelectorAll('.star');

    stars.forEach((star, index) => {
        starLabels[index].style.color = index < value ? '#f1c40f' : '#ddd';
    });
}

// Carrega os cards dos instrutores
function carregarInstrutores() {
    const grid = document.getElementById('instrutoresContainer');
    const loading = document.getElementById('loadingInstrutores');
    grid.innerHTML = '';
    loading.style.display = 'block';

    setTimeout(() => {
        instrutores.forEach(instrutor => {
            const jaAvaliou = alunoLogado.avaliacoesRealizadas.some(av => av.instrutorId == instrutor.id);
            
            const card = document.createElement('div');
            card.className = `instrutor-card ${jaAvaliou ? 'ja-avaliado' : ''}`;
            card.innerHTML = `
                <img src="img/${instrutor.foto}" alt="${instrutor.nome}" onerror="this.src='img/default.jpg';this.onerror=null;">
                <div class="instrutor-info">
                    <h3>${instrutor.nome}</h3>
                    <p class="categoria">${instrutor.categoria}</p>
                </div>
            `;
            card.addEventListener('click', () => selecionarInstrutor(instrutor));
            grid.appendChild(card);
        });
        loading.style.display = 'none';
    }, 500);
}

// Seleciona um instrutor para avaliação
function selecionarInstrutor(instrutor) {
    // Verifica se já avaliou este instrutor
    const jaAvaliou = alunoLogado.avaliacoesRealizadas.some(av => av.instrutorId == instrutor.id);
    
    if (jaAvaliou) {
        if (!confirm('Você já avaliou este instrutor. Deseja avaliar novamente?')) {
            return;
        }
    }

    document.getElementById('instrutoresSection').style.display = 'none';
    document.getElementById('formAvaliacao').style.display = 'block';
    document.getElementById('nomeInstrutor').textContent = instrutor.nome;
    document.getElementById('instrutorId').value = instrutor.id;
    document.getElementById('instrutorNome').value = instrutor.nome;

    // Limpa o formulário
    document.querySelectorAll('input[type="radio"]').forEach(radio => radio.checked = false);
    document.querySelectorAll('.star').forEach(star => star.style.color = '#ddd');
    document.getElementById('comentario').value = '';
    document.getElementById('nomeAluno').value = alunoLogado.nome; // Preenche automaticamente

    setupStarRating();
}

// Salva avaliação parcial no localStorage
function salvarAvaliacaoParcial() {
    const formData = {
        instrutorId: document.getElementById('instrutorId').value,
        instrutorNome: document.getElementById('instrutorNome').value,
        didatica: document.querySelector('input[name="didatica"]:checked')?.value,
        paciencia: document.querySelector('input[name="paciencia"]:checked')?.value,
        veiculo: document.querySelector('input[name="veiculo"]:checked')?.value,
        pontualidade: document.querySelector('input[name="pontualidade"]:checked')?.value,
        tempo_aula: document.querySelector('input[name="tempo_aula"]:checked')?.value,
        comentario: document.getElementById('comentario').value,
        nomeAluno: document.getElementById('nomeAluno').value
    };
    localStorage.setItem('avaliacaoParcial', JSON.stringify(formData));
}

// Event listeners para salvar avaliação parcial
document.getElementById('formularioAvaliacao').addEventListener('change', salvarAvaliacaoParcial);
document.getElementById('comentario').addEventListener('input', salvarAvaliacaoParcial);
document.getElementById('nomeAluno').addEventListener('input', salvarAvaliacaoParcial);

// Envio do formulário de avaliação
document.getElementById('formularioAvaliacao').addEventListener('submit', async function(e) {
    e.preventDefault();

    const botao = this.querySelector('button');
    const loading = document.getElementById('loadingSubmit');
    const mensagemStatus = document.getElementById('mensagemStatus');
    const textoOriginal = botao.textContent;

    // Verifica se todas as questões foram respondidas
    const questoesRespondidas = document.querySelectorAll('input[type="radio"]:checked').length === 5;
    if (!questoesRespondidas) {
        mensagemStatus.textContent = 'Por favor, responda todas as questões';
        mensagemStatus.className = 'erro';
        return;
    }

    // Limite de avaliações (opcional)
    if (alunoLogado.avaliacoesRealizadas.length >= 10) {
        mensagemStatus.textContent = 'Você já realizou o número máximo de avaliações permitidas';
        mensagemStatus.className = 'erro';
        return;
    }

    // Prepara os dados para envio
    const formData = new URLSearchParams({
        instrutorId: document.getElementById('instrutorId').value,
        instrutorNome: document.getElementById('instrutorNome').value,
        didatica: document.querySelector('input[name="didatica"]:checked').value,
        paciencia: document.querySelector('input[name="paciencia"]:checked').value,
        veiculo: document.querySelector('input[name="veiculo"]:checked').value,
        pontualidade: document.querySelector('input[name="pontualidade"]:checked').value,
        tempo_aula: document.querySelector('input[name="tempo_aula"]:checked').value,
        comentario: document.getElementById('comentario').value,
        nomeAluno: document.getElementById('nomeAluno').value || 'Anônimo',
        cpfAluno: alunoLogado.cpf, // Alterado de matriculaAluno para cpfAluno
        data: new Date().toISOString()
    });

    botao.disabled = true;
    botao.textContent = 'Enviando...';
    loading.style.display = 'block';
    mensagemStatus.textContent = '';

    try {
        // Envia para o Google Apps Script (substitua pela sua URL)
        const response = await fetch('https://script.google.com/macros/s/AKfycbwHS9aJ71wV-FTZpL3Ndpml2r4xKKi5E2mXtnxQoGgbcW0t-WOKI-Gs4-XIE8VeaWCO/exec', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData
        });

        if (!response.ok) throw new Error('Erro ao enviar avaliação');

        const result = await response.json();
        if (!result.success) throw new Error(result.message || 'Erro no servidor');

        // Registra a avaliação no histórico do aluno
        const avaliacao = {
            instrutorId: document.getElementById('instrutorId').value,
            instrutorNome: document.getElementById('instrutorNome').value,
            data: new Date().toISOString()
        };

        alunoLogado.avaliacoesRealizadas.push(avaliacao);
        localStorage.setItem(`avaliacoes_${alunoLogado.cpf}`, 
            JSON.stringify(alunoLogado.avaliacoesRealizadas));
        localStorage.setItem('alunoLogado', JSON.stringify(alunoLogado));
        localStorage.removeItem('avaliacaoParcial');

        // Mostra mensagem de sucesso
        document.getElementById('formAvaliacao').style.display = 'none';
        document.getElementById('agradecimento').style.display = 'block';

    } catch (error) {
        console.error('Erro:', error);
        mensagemStatus.textContent = 'Erro ao enviar. Tente novamente.';
        mensagemStatus.className = 'erro';

        // Tenta reenviar após 5 segundos
        setTimeout(() => {
            mensagemStatus.textContent = 'Tentando enviar novamente...';
            e.target.dispatchEvent(new Event('submit'));
        }, 5000);

    } finally {
        botao.disabled = false;
        botao.textContent = textoOriginal;
        loading.style.display = 'none';
    }
});

// Volta para a lista de instrutores após avaliação
function voltarParaInstrutores() {
    document.getElementById('agradecimento').style.display = 'none';
    document.getElementById('instrutoresSection').style.display = 'block';
}

// Salva avaliação parcial antes de sair
window.addEventListener('beforeunload', function() {
    if (document.getElementById('formAvaliacao').style.display === 'block') {
        salvarAvaliacaoParcial();
    }
});