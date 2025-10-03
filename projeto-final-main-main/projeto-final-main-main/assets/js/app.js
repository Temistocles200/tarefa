class AllinoneApp {
    constructor() {
        this.synth = window.speechSynthesis;
        this.currentUtterance = null;
        this.voices = [];
        this.isPlaying = false;
        this.settings = {
            rate: 1.0,
            pitch: 1.0,
            volume: 1.0
        };
        this.init();
    }

    async init() {
        if (!this.synth) {
            this.showNotification('Navegador não suporta TTS', 'error');
            return;
        }

        this.loadVoices();
        this.setupEvents();
        this.loadSettings();
        
        // Ativa áudio na primeira interação
        document.addEventListener('click', () => this.activateAudio(), { once: true });
    }

    loadVoices() {
        this.voices = this.synth.getVoices();
        
        if (this.voices.length === 0) {
            this.synth.onvoiceschanged = () => {
                this.voices = this.synth.getVoices();
                this.updateVoiceSelector();
            };
        } else {
            this.updateVoiceSelector();
        }
    }

    updateVoiceSelector() {
        const selector = document.getElementById('voiceSelect');
        if (!selector) return;

        selector.innerHTML = '<option value="">Voz padrão</option>';
        
        const ptVoices = this.voices.filter(voice => 
            voice.lang.toLowerCase().includes('pt')
        );

        ptVoices.forEach((voice, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${voice.name} (${voice.lang})`;
            selector.appendChild(option);
        });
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

            generateBtn.addEventListener('click', () => this.generateSpeech());
        }

        // Controles de áudio
        this.setupAudioControls();

        // Configurações
        this.setupSettings();

        // Ações rápidas
        this.setupQuickActions();

        // Atalhos
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.generateSpeech();
            }
        });
    }

    setupAudioControls() {
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');

        if (playBtn) playBtn.addEventListener('click', () => this.play());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.pause());
        if (stopBtn) stopBtn.addEventListener('click', () => this.stop());
    }

    setupSettings() {
        const rateSlider = document.getElementById('rateSlider');
        const pitchSlider = document.getElementById('pitchSlider');
        const volumeSlider = document.getElementById('volumeSlider');

        if (rateSlider) {
            rateSlider.addEventListener('input', (e) => {
                this.settings.rate = parseFloat(e.target.value);
                document.getElementById('rateValue').textContent = e.target.value;
            });
        }

        if (pitchSlider) {
            pitchSlider.addEventListener('input', (e) => {
                this.settings.pitch = parseFloat(e.target.value);
                document.getElementById('pitchValue').textContent = e.target.value;
            });
        }

        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.settings.volume = parseFloat(e.target.value);
                document.getElementById('volumeValue').textContent = e.target.value;
            });
        }
    }

    setupQuickActions() {
        document.querySelectorAll('.action-card').forEach(card => {
            card.addEventListener('click', () => {
                const text = card.dataset.text;
                if (text) {
                    document.getElementById('textInput').value = text;
                    document.getElementById('textInput').dispatchEvent(new Event('input'));
                }
            });
        });
    }

    activateAudio() {
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        this.synth.speak(silent);
    }

    async generateSpeech() {
        const text = document.getElementById('textInput').value.trim();
        
        if (!text) {
            this.showNotification('Digite um texto primeiro', 'error');
            return;
        }

        this.showLoading(true);

        try {
            await this.speak(text);
            await this.saveToHistory(text);
            this.showAudioControls();
            this.showNotification('Áudio gerado com sucesso', 'success');
        } catch (error) {
            this.showNotification('Erro ao gerar áudio: ' + error.message, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    speak(text) {
        return new Promise((resolve, reject) => {
            this.synth.cancel();

            this.currentUtterance = new SpeechSynthesisUtterance(text);
            
            // Configura voz
            const voiceSelect = document.getElementById('voiceSelect');
            if (voiceSelect && voiceSelect.value) {
                const ptVoices = this.voices.filter(v => v.lang.toLowerCase().includes('pt'));
                if (ptVoices[voiceSelect.value]) {
                    this.currentUtterance.voice = ptVoices[voiceSelect.value];
                }
            }

            // Aplica configurações
            this.currentUtterance.rate = this.settings.rate;
            this.currentUtterance.pitch = this.settings.pitch;
            this.currentUtterance.volume = this.settings.volume;

            // Events
            this.currentUtterance.onstart = () => {
                this.isPlaying = true;
                this.updateStatus('Reproduzindo...');
                resolve();
            };

            this.currentUtterance.onend = () => {
                this.isPlaying = false;
                this.updateStatus('Concluído');
            };

            this.currentUtterance.onerror = (error) => {
                this.isPlaying = false;
                reject(new Error(error.error));
            };

            this.synth.speak(this.currentUtterance);
        });
    }

    play() {
        if (this.currentUtterance && this.synth.paused) {
            this.synth.resume();
            this.updateStatus('Reproduzindo...');
        } else if (!this.isPlaying) {
            this.generateSpeech();
        }
    }

    pause() {
        if (this.synth.speaking && !this.synth.paused) {
            this.synth.pause();
            this.updateStatus('Pausado');
        }
    }

    stop() {
        this.synth.cancel();
        this.isPlaying = false;
        this.updateStatus('Parado');
    }

    async saveToHistory(text) {
        try {
            const voiceSelect = document.getElementById('voiceSelect');
            const voiceName = voiceSelect?.selectedOptions[0]?.textContent || 'Voz padrão';

            const response = await fetch('api/tts.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    voiceName: voiceName,
                    settings: this.settings
                })
            });

            if (!response.ok) {
                throw new Error('Erro ao salvar histórico');
            }
        } catch (error) {
            console.warn('Não foi possível salvar no histórico:', error);
        }
    }

    showAudioControls() {
        const controls = document.getElementById('audioControls');
        if (controls) {
            controls.classList.add('show');
        }
    }

    updateStatus(message) {
        const status = document.getElementById('statusText');
        if (status) {
            status.textContent = message;
        }
    }

    showLoading(show) {
        const loading = document.getElementById('loadingOverlay');
        if (loading) {
            loading.classList.toggle('hidden', !show);
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${this.escapeHtml(message)}</span>
            <button onclick="this.parentElement.remove()" style="background: none; border: none; cursor: pointer; margin-left: 10px;">×</button>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    loadSettings() {
        try {
            const saved = localStorage.getItem('allinone-settings');
            if (saved) {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
                this.applySettings();
            }
        } catch (error) {
            console.warn('Erro ao carregar configurações:', error);
        }
    }

    saveSettings() {
        try {
            localStorage.setItem('allinone-settings', JSON.stringify(this.settings));
        } catch (error) {
            console.warn('Erro ao salvar configurações:', error);
        }
    }

    applySettings() {
        const rateSlider = document.getElementById('rateSlider');
        const pitchSlider = document.getElementById('pitchSlider');
        const volumeSlider = document.getElementById('volumeSlider');

        if (rateSlider) {
            rateSlider.value = this.settings.rate;
            document.getElementById('rateValue').textContent = this.settings.rate;
        }

        if (pitchSlider) {
            pitchSlider.value = this.settings.pitch;
            document.getElementById('pitchValue').textContent = this.settings.pitch;
        }

        if (volumeSlider) {
            volumeSlider.value = this.settings.volume;
            document.getElementById('volumeValue').textContent = this.settings.volume;
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Inicializa aplicação
document.addEventListener('DOMContentLoaded', () => {
    window.allinoneApp = new AllinoneApp();
});

// Funções globais para compatibilidade
window.resetSettings = function() {
    if (window.allinoneApp) {
        window.allinoneApp.settings = { rate: 1.0, pitch: 1.0, volume: 1.0 };
        window.allinoneApp.applySettings();
        window.allinoneApp.saveSettings();
        window.allinoneApp.showNotification('Configurações resetadas', 'success');
    }
};