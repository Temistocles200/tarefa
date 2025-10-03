// Sistema TTS Core - Funcional e Seguro
class TTSCore {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voices = [];
        this.currentUtterance = null;
        this.isInitialized = false;
        this.init();
    }

    async init() {
        if (!this.synth) {
            console.error('TTS não suportado');
            return false;
        }

        // Carrega vozes
        this.loadVoices();
        
        // Event listener para quando vozes estiverem disponíveis
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => this.loadVoices();
        }

        this.isInitialized = true;
        return true;
    }

    loadVoices() {
        this.voices = this.synth.getVoices();
        
        // Filtra vozes em português
        this.portugueseVoices = this.voices.filter(voice => 
            voice.lang.toLowerCase().includes('pt') || 
            voice.name.toLowerCase().includes('portuguese') ||
            voice.name.toLowerCase().includes('brasil')
        );
    }

    async speak(text, options = {}) {
        if (!this.isInitialized || !text.trim()) {
            throw new Error('TTS não inicializado ou texto vazio');
        }

        return new Promise((resolve, reject) => {
            // Para qualquer fala anterior
            this.synth.cancel();

            // Cria utterance
            this.currentUtterance = new SpeechSynthesisUtterance(text);
            
            // Configura voz
            if (this.portugueseVoices.length > 0) {
                this.currentUtterance.voice = this.portugueseVoices[0];
            }

            // Aplica configurações
            this.currentUtterance.rate = options.rate || 0.9;
            this.currentUtterance.pitch = options.pitch || 1;
            this.currentUtterance.volume = options.volume || 1;

            // Events
            this.currentUtterance.onstart = () => resolve({ success: true });
            this.currentUtterance.onerror = (error) => reject(new Error(error.error));
            this.currentUtterance.onend = () => console.log('TTS concluído');

            // Inicia fala
            this.synth.speak(this.currentUtterance);
        });
    }

    stop() {
        if (this.synth) {
            this.synth.cancel();
        }
    }

    pause() {
        if (this.synth && this.synth.speaking) {
            this.synth.pause();
        }
    }

    resume() {
        if (this.synth && this.synth.paused) {
            this.synth.resume();
        }
    }

    getVoices() {
        return this.portugueseVoices.length > 0 ? this.portugueseVoices : this.voices;
    }
}

// Sistema de Notificações
class NotificationSystem {
    constructor() {
        this.container = this.createContainer();
    }

    createContainer() {
        let container = document.getElementById('notification-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
            `;
            document.body.appendChild(container);
        }
        return container;
    }

    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: ${this.getColor(type)};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            margin-bottom: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            display: flex;
            justify-content: space-between;
            align-items: center;
            animation: slideIn 0.3s ease;
        `;

        notification.innerHTML = `
            <span>${this.escapeHtml(message)}</span>
            <button onclick="this.parentElement.remove()" style="
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                font-size: 18px;
                margin-left: 10px;
            ">×</button>
        `;

        this.container.appendChild(notification);

        // Remove automaticamente
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, duration);
    }

    getColor(type) {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        return colors[type] || colors.info;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Sistema de Histórico
class HistorySystem {
    constructor() {
        this.storageKey = 'tts_history';
        this.maxItems = 50;
    }

    add(text, voice, timestamp) {
        const history = this.getHistory();
        const item = {
            id: Date.now(),
            text: text.substring(0, 200), // Limita tamanho
            voice: voice,
            timestamp: timestamp
        };

        history.unshift(item);
        
        // Limita número de itens
        if (history.length > this.maxItems) {
            history.splice(this.maxItems);
        }

        this.saveHistory(history);
        this.updateUI();
    }

    getHistory() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKey)) || [];
        } catch {
            return [];
        }
    }

    saveHistory(history) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(history));
        } catch (error) {
            console.warn('Não foi possível salvar histórico:', error);
        }
    }

    clear() {
        localStorage.removeItem(this.storageKey);
        this.updateUI();
    }

    updateUI() {
        const historyList = document.getElementById('historyList');
        if (!historyList) return;

        const history = this.getHistory();
        
        if (history.length === 0) {
            historyList.innerHTML = '<div style="text-align: center; color: #9ca3af; padding: 20px;">Nenhuma atividade encontrada</div>';
            return;
        }

        historyList.innerHTML = history.map(item => `
            <div class="history-item">
                <div class="history-icon">🎤</div>
                <div class="history-content">
                    <div class="history-title">Texto convertido em áudio</div>
                    <div class="history-desc">"${this.escapeHtml(item.text)}${item.text.length > 50 ? '...' : ''}"</div>
                    <div class="history-meta">
                        <span>Voz: ${this.escapeHtml(item.voice)}</span>
                        <span>${item.timestamp}</span>
                    </div>
                </div>
                <button class="history-action" onclick="window.ttsApp.repeatAudio('${this.escapeHtml(item.text)}')">▶</button>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Aplicação Principal
class TTSApp {
    constructor() {
        this.tts = new TTSCore();
        this.notifications = new NotificationSystem();
        this.history = new HistorySystem();
        this.isProcessing = false;
        this.init();
    }

    async init() {
        // Aguarda TTS inicializar
        await this.tts.init();
        
        // Configura eventos
        this.setupEvents();
        
        // Carrega histórico
        this.history.updateUI();
        
        // Ativa áudio na primeira interação
        document.addEventListener('click', () => {
            if (!this.audioActivated) {
                this.activateAudio();
                this.audioActivated = true;
            }
        }, { once: true });

        console.log('TTS App inicializado');
    }

    activateAudio() {
        // Cria utterance silencioso para ativar permissões
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        this.tts.synth.speak(silent);
    }

    setupEvents() {
        // Input de texto
        const textInput = document.getElementById('textInput');
        const charCounter = document.getElementById('charCounter');
        const generateBtn = document.getElementById('generateBtn');

        if (textInput && charCounter && generateBtn) {
            textInput.addEventListener('input', (e) => {
                const count = e.target.value.length;
                charCounter.textContent = `${count} caracteres`;
                generateBtn.disabled = count === 0;
            });

            generateBtn.addEventListener('click', () => this.generateAudio());
        }

        // Botões de controle
        const playPauseBtn = document.getElementById('playPauseBtn');
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }

        // Botões de voz rápida
        document.querySelectorAll('.voice-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const voiceType = e.currentTarget.dataset.voice;
                this.loadQuickText(voiceType);
            });
        });

        // Abas de configuração
        this.setupTabs();

        // Atalhos de teclado
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.generateAudio();
            }
        });
    }

    setupTabs() {
        const configTab = document.getElementById('configTab');
        const historyTab = document.getElementById('historyTab');
        const historyPanel = document.getElementById('historyPanel');

        if (configTab && historyTab && historyPanel) {
            configTab.addEventListener('click', () => {
                configTab.classList.add('active');
                historyTab.classList.remove('active');
                historyPanel.classList.add('hidden');
                
                document.querySelectorAll('.settings-section, .settings-footer, .experimental-card')
                    .forEach(el => el.style.display = 'block');
            });

            historyTab.addEventListener('click', () => {
                historyTab.classList.add('active');
                configTab.classList.remove('active');
                historyPanel.classList.remove('hidden');
                
                document.querySelectorAll('.settings-section, .settings-footer, .experimental-card')
                    .forEach(el => el.style.display = 'none');
            });
        }
    }

    async generateAudio() {
        if (this.isProcessing) return;

        const textInput = document.getElementById('textInput');
        const text = textInput?.value?.trim();

        if (!text) {
            this.notifications.show('Digite um texto primeiro!', 'warning');
            return;
        }

        this.isProcessing = true;
        this.showLoading(true);

        try {
            await this.tts.speak(text);
            
            // Adiciona ao histórico
            const voice = document.querySelector('.voice-name')?.textContent || 'Voz do Sistema';
            const timestamp = new Date().toLocaleString('pt-BR');
            this.history.add(text, voice, timestamp);

            // Mostra controles de áudio
            this.showAudioControls();
            
            this.notifications.show('Áudio gerado com sucesso!', 'success');

        } catch (error) {
            this.notifications.show('Erro ao gerar áudio: ' + error.message, 'error');
        } finally {
            this.isProcessing = false;
            this.showLoading(false);
        }
    }

    async repeatAudio(text) {
        try {
            await this.tts.speak(text);
            this.notifications.show('Repetindo áudio...', 'info');
        } catch (error) {
            this.notifications.show('Erro ao repetir áudio: ' + error.message, 'error');
        }
    }

    togglePlayPause() {
        if (this.tts.synth.speaking) {
            if (this.tts.synth.paused) {
                this.tts.resume();
                document.getElementById('playPauseBtn').innerHTML = '<i class="fas fa-pause"></i>';
            } else {
                this.tts.pause();
                document.getElementById('playPauseBtn').innerHTML = '<i class="fas fa-play"></i>';
            }
        }
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.toggle('hidden', !show);
        }
    }

    showAudioControls() {
        const audioPlayer = document.getElementById('audioPlayer');
        if (audioPlayer) {
            audioPlayer.classList.remove('hidden');
        }
    }

    loadQuickText(voiceType) {
        const texts = {
            story: 'Era uma vez, em um reino muito distante, vivia uma princesa corajosa que adorava aventuras.',
            joke: 'Por que os pássaros voam para o sul no inverno? Porque é longe demais para ir andando!',
            ad: 'Experimente nosso novo produto revolucionário! Disponível agora com desconto especial.',
            languages: 'Olá! Hello! Hola! Bonjour! Guten Tag! Ciao! Konnichiwa!',
            drama: 'Não posso acreditar que você fez isso! Como pôde me trair dessa forma?',
            game: 'Bem-vindo, guerreiro! Sua missão é derrotar o dragão e salvar o reino.',
            podcast: 'Bem-vindos ao nosso podcast! Hoje vamos falar sobre tecnologia e inovação.',
            meditation: 'Respire fundo... Inspire paz... Expire tensão... Sinta-se relaxado...'
        };

        const textInput = document.getElementById('textInput');
        if (textInput && texts[voiceType]) {
            textInput.value = texts[voiceType];
            textInput.dispatchEvent(new Event('input'));
        }
    }

    clearHistory() {
        if (confirm('Tem certeza que deseja limpar todo o histórico?')) {
            this.history.clear();
            this.notifications.show('Histórico limpo!', 'success');
        }
    }

    resetSettings() {
        const sliders = document.querySelectorAll('.slider');
        const defaults = [30, 40, 70, 10];
        
        sliders.forEach((slider, index) => {
            if (defaults[index] !== undefined) {
                slider.value = defaults[index];
            }
        });

        const toggle = document.getElementById('speakerToggle');
        if (toggle) {
            toggle.classList.remove('active');
        }

        this.notifications.show('Configurações resetadas!', 'info');
    }
}

// Funções globais para compatibilidade
function clearHistory() {
    window.ttsApp?.clearHistory();
}

function resetSettings() {
    window.ttsApp?.resetSettings();
}

// Inicializa aplicação quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.ttsApp = new TTSApp();
});

// Adiciona estilos CSS necessários
const styles = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    .hidden { display: none !important; }
    
    .notification {
        animation: slideIn 0.3s ease;
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);