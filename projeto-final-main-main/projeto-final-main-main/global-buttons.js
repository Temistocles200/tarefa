
document.addEventListener('DOMContentLoaded', function() {
    
  
    setupHeaderButtons();
    
    
    setupCommonButtons();
    
    
    setupPageSpecificButtons();
    
   
    setupUtilityFunctions();
});

function setupHeaderButtons() {
    
    const headerBtns = document.querySelectorAll('.header-btn');
    headerBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const text = this.textContent.trim();
            
            if (text.includes('Opinião')) {
                showModal('Feedback', 'Envie sua opinião sobre nossa plataforma:', 'feedback');
            } else if (text.includes('Documentação')) {
                window.open('https://docs.elevenlabs.io/', '_blank');
            } else if (text.includes('Fale com EI')) {
                showModal('Assistente IA', 'Como posso ajudá-lo hoje?', 'ai-chat');
            }
        });
    });
  
    const toggleCheckbox = document.getElementById('toggle-checkbox');
    if (toggleCheckbox) {
        toggleCheckbox.addEventListener('change', function() {
            document.body.classList.toggle('dark-mode', this.checked);
            localStorage.setItem('darkMode', this.checked);
        });

        const savedTheme = localStorage.getItem('darkMode');
        if (savedTheme === 'true') {
            toggleCheckbox.checked = true;
            document.body.classList.add('dark-mode');
        }
    }
}

function setupCommonButtons() {
   
    const updateBtns = document.querySelectorAll('.update-btn, .upgrade-btn');
    updateBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            showModal('Upgrade', 'Escolha seu plano:', 'upgrade');
        });
    });
    

    const closeBtns = document.querySelectorAll('.close-btn');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.experimental-card, .upgrade-banner, .modal');
            if (card) {
                card.style.display = 'none';
            }
        });
    });
    
    
    const downloadBtns = document.querySelectorAll('.download-btn, .history-download-btn');
    downloadBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            simulateDownload();
        });
    });
    

    const playBtns = document.querySelectorAll('.play-btn, .voice-play-btn, .history-play-btn');
    playBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            simulateAudioPlay(this);
        });
    });
}

function setupPageSpecificButtons() {
  
    const voiceOptions = document.querySelectorAll('.voice-option');
    voiceOptions.forEach(option => {
        option.addEventListener('click', function() {
            const text = this.textContent.trim();
            const textInput = document.getElementById('textInput');
            if (textInput) {
                const prompts = {
                    'Narre uma história': 'Era uma vez, em uma terra distante...',
                    'Conte uma piada boba': 'Por que o livro de matemática estava triste? Porque tinha muitos problemas!',
                    'Grave um anúncio': 'Experimente nosso novo produto revolucionário!',
                    'Fale em diferentes idiomas': 'Hello! Bonjour! Hola! Guten Tag!',
                    'Dirija uma cena dramática': 'Não posso acreditar que você fez isso...',
                    'Ouça um personagem de videogame': 'Prepare-se para a batalha final!',
                    'Apresente seu podcast': 'Bem-vindos ao nosso podcast semanal!',
                    'Guia para uma aula de meditação': 'Respire fundo e relaxe...'
                };
                
                textInput.value = prompts[text] || 'Texto de exemplo';
                textInput.dispatchEvent(new Event('input'));
            }
        });
    });
    
  
    const exploreBtn = document.querySelector('.explore-btn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', function() {
            window.location.href = 'estudio.html';
        });
    }
    
   
    const soundboardBtn = document.querySelector('.soundboard-btn');
    if (soundboardBtn) {
        soundboardBtn.addEventListener('click', function() {
            showModal('Mesa de Som', 'Controles de áudio avançados em desenvolvimento.', 'soundboard');
        });
    }
   
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            const categoryName = this.querySelector('h3').textContent;
            showToast(`Carregando efeitos da categoria: ${categoryName}`);
        });
    });
   
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            this.classList.toggle('active');
            const filterType = this.textContent.trim();
            showToast(`Filtro ${filterType} ${this.classList.contains('active') ? 'ativado' : 'desativado'}`);
        });
    });
}

function setupUtilityFunctions() {

    const searchInputs = document.querySelectorAll('.search-input, #voiceSearch');
    searchInputs.forEach(input => {
        input.addEventListener('input', function() {
            const query = this.value.toLowerCase();
           
            if (query.length > 2) {
                showToast(`Buscando por: ${query}`);
            }
        });
    });
    
    const tabBtns = document.querySelectorAll('.tab-btn, .settings-tab');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const parent = this.closest('.tabs, .settings-header');
            if (parent) {
                parent.querySelectorAll('.tab-btn, .settings-tab').forEach(t => t.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
    

    const sliders = document.querySelectorAll('input[type="range"]');
    sliders.forEach(slider => {
        slider.addEventListener('input', function() {
            const value = this.value;
            const valueDisplay = this.parentElement.querySelector('.slider-value');
            if (valueDisplay) {
                valueDisplay.textContent = value + '%';
            }
        });
    });
}


function showModal(title, content, type) {
 
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modalHTML = `
        <div class="modal-overlay" onclick="closeModal()">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="closeModal()">×</button>
                </div>
                <div class="modal-body">
                    ${getModalContent(content, type)}
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function getModalContent(content, type) {
    switch(type) {
        case 'feedback':
            return `
                <p>${content}</p>
                <textarea placeholder="Sua opinião..." style="width: 100%; height: 100px; margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 5px;"></textarea>
                <button onclick="submitFeedback()" style="background: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">Enviar</button>
            `;
        case 'ai-chat':
            return `
                <p>${content}</p>
                <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 10px 0;">
                    <p><strong>IA:</strong> Olá! Sou seu assistente virtual. Posso ajudá-lo com:</p>
                    <ul>
                        <li>Configurações de voz</li>
                        <li>Geração de áudio</li>
                        <li>Dúvidas sobre a plataforma</li>
                    </ul>
                </div>
                <input type="text" placeholder="Digite sua pergunta..." style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; margin: 10px 0;">
                <button onclick="sendAIMessage()" style="background: #10b981; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">Enviar</button>
            `;
        case 'upgrade':
            return `
                <p>${content}</p>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0;">
                    <div style="border: 1px solid #ddd; padding: 20px; border-radius: 10px; text-align: center;">
                        <h4>Básico</h4>
                        <p style="font-size: 24px; font-weight: bold;">$5/mês</p>
                        <button onclick="selectPlan('basic')" style="background: #6b7280; color: white; border: none; padding: 8px 16px; border-radius: 5px; cursor: pointer;">Selecionar</button>
                    </div>
                    <div style="border: 2px solid #3b82f6; padding: 20px; border-radius: 10px; text-align: center;">
                        <h4>Pro</h4>
                        <p style="font-size: 24px; font-weight: bold;">$22/mês</p>
                        <button onclick="selectPlan('pro')" style="background: #3b82f6; color: white; border: none; padding: 8px 16px; border-radius: 5px; cursor: pointer;">Selecionar</button>
                    </div>
                    <div style="border: 1px solid #ddd; padding: 20px; border-radius: 10px; text-align: center;">
                        <h4>Enterprise</h4>
                        <p style="font-size: 24px; font-weight: bold;">$99/mês</p>
                        <button onclick="selectPlan('enterprise')" style="background: #7c3aed; color: white; border: none; padding: 8px 16px; border-radius: 5px; cursor: pointer;">Selecionar</button>
                    </div>
                </div>
            `;
        default:
            return `<p>${content}</p>`;
    }
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

function submitFeedback() {
    const textarea = document.querySelector('.modal-content textarea');
    if (textarea && textarea.value.trim()) {
        showToast('Feedback enviado com sucesso!');
        closeModal();
    } else {
        alert('Por favor, escreva sua opinião.');
    }
}

function sendAIMessage() {
    const input = document.querySelector('.modal-content input[type="text"]');
    if (input && input.value.trim()) {
        showToast('Mensagem enviada para a IA!');
        input.value = '';
    }
}

function selectPlan(plan) {
    showToast(`Plano ${plan} selecionado! Redirecionando para pagamento...`);
    closeModal();
}

function simulateDownload() {
    showToast('Download iniciado!');
}

function simulateAudioPlay(button) {
    const icon = button.querySelector('i');
    if (icon) {
        if (icon.classList.contains('fa-play')) {
            icon.classList.remove('fa-play');
            icon.classList.add('fa-pause');
            showToast('Reproduzindo áudio...');
            
            setTimeout(() => {
                icon.classList.remove('fa-pause');
                icon.classList.add('fa-play');
            }, 3000);
        } else {
            icon.classList.remove('fa-pause');
            icon.classList.add('fa-play');
            showToast('Áudio pausado');
        }
    }
}

function showToast(message) {

    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #1f2937;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}


const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    }
    
    .modal-content {
        background: white;
        border-radius: 12px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
    }
    
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid #e5e7eb;
    }
    
    .modal-header h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
    }
    
    .modal-close {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #6b7280;
    }
    
    .modal-body {
        padding: 20px;
    }
    
    .dark-mode {
        filter: invert(1) hue-rotate(180deg);
    }
    
    .dark-mode img, .dark-mode video, .dark-mode iframe {
        filter: invert(1) hue-rotate(180deg);
    }
`;
document.head.appendChild(style);