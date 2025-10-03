// Sistema TTS melhorado
class TTSManager {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voices = [];
        this.currentUtterance = null;
        this.settings = {
            rate: 0.9,
            pitch: 1.0,
            volume: 1.0,
            voice: null
        };
        this.loadVoices();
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
        const selector = document.getElementById('voiceSelector');
        if (!selector) return;

        const ptVoices = this.voices.filter(voice => 
            voice.lang.toLowerCase().includes('pt') || 
            voice.name.toLowerCase().includes('portuguese')
        );

        if (ptVoices.length > 0) {
            this.settings.voice = ptVoices[0];
            const voiceName = document.querySelector('.voice-name');
            if (voiceName) voiceName.textContent = ptVoices[0].name.split(' ')[0];
        }
    }

    updateSettings() {
        const sliders = document.querySelectorAll('.slider');
        if (sliders.length >= 4) {
            this.settings.rate = (sliders[0].value / 100) * 1.5 + 0.5; // 0.5 - 2.0
            this.settings.pitch = (sliders[2].value / 100) * 1.5 + 0.5; // 0.5 - 2.0
            this.settings.volume = sliders[3].value / 100; // 0 - 1
        }
    }

    async speak(text) {
        return new Promise((resolve, reject) => {
            if (!this.synth) {
                reject(new Error('TTS não suportado'));
                return;
            }

            this.synth.cancel();
            this.updateSettings();
            
            this.currentUtterance = new SpeechSynthesisUtterance(text);
            
            if (this.settings.voice) {
                this.currentUtterance.voice = this.settings.voice;
            }

            this.currentUtterance.rate = this.settings.rate;
            this.currentUtterance.pitch = this.settings.pitch;
            this.currentUtterance.volume = this.settings.volume;

            this.currentUtterance.onstart = () => {
                resolve({ success: true, audio_url: 'tts://speaking' });
            };

            this.currentUtterance.onerror = (error) => {
                reject(new Error('Erro: ' + error.error));
            };

            this.synth.speak(this.currentUtterance);
        });
    }

    pause() {
        if (this.synth.speaking && !this.synth.paused) {
            this.synth.pause();
            return true;
        }
        return false;
    }

    resume() {
        if (this.synth.paused) {
            this.synth.resume();
            return true;
        }
        return false;
    }

    stop() {
        this.synth.cancel();
    }

    isPlaying() {
        return this.synth.speaking;
    }

    isPaused() {
        return this.synth.paused;
    }
}

const ttsManager = new TTSManager();

// Função compatível com código original
async function generateAudio(text) {
    return await ttsManager.speak(text);
}

document.addEventListener('DOMContentLoaded', function() {
    const textInput = document.getElementById('textInput');
    const charCounter = document.getElementById('charCounter');
    const generateBtn = document.getElementById('generateBtn');
    const audioPlayer = document.getElementById('audioPlayer');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    
    let currentAudio = null;
    let currentBlob = null;
    
    if (textInput && charCounter && generateBtn) {
        textInput.addEventListener('input', function() {
            const count = this.value.length;
            charCounter.textContent = `${count} caracteres`;
            generateBtn.disabled = count === 0;
        });
        
        generateBtn.addEventListener('click', async function() {
            const text = textInput.value.trim();
            if (!text) return;
            
            if (loadingOverlay) loadingOverlay.classList.remove('hidden');
            generateBtn.disabled = true;
            
            try {
                const result = await generateAudio(text);
                
                if (result.success) {
                    currentBlob = result.blob;
                    currentAudio = new Audio(result.audio_url);
                    
                    const selectedVoice = document.querySelector('.voice-name')?.textContent || 'Alice';
                    const now = new Date();
                    const timeStr = `Hoje, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                    addToHistory(text, selectedVoice, timeStr);
                    
                    if (audioPlayer) audioPlayer.classList.remove('hidden');
                    
                    if (playPauseBtn) {
                        playPauseBtn.onclick = function() {
                            if (ttsManager.isPlaying() && !ttsManager.isPaused()) {
                                ttsManager.pause();
                                playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
                                updateStatus('Pausado');
                            } else if (ttsManager.isPaused()) {
                                ttsManager.resume();
                                playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
                                updateStatus('Reproduzindo...');
                            } else {
                                generateAudio(text).then(() => {
                                    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
                                    updateStatus('Reproduzindo...');
                                });
                            }
                        };
                    }
                    
                    if (downloadBtn) {
                        downloadBtn.onclick = function() {
                            showNotification('Download não disponível para TTS do navegador', 'info');
                        };
                    }
                    
                } else {
                    showNotification('Erro ao gerar áudio: ' + result.error, 'error');
                }
            } catch (error) {
                showNotification('Erro: ' + error.message, 'error');
            } finally {
                if (loadingOverlay) loadingOverlay.classList.add('hidden');
                generateBtn.disabled = false;
            }
        });
    }
    
    const notificationsBtn = document.getElementById('notificationsBtn');
    if (notificationsBtn) {
        notificationsBtn.addEventListener('click', function() {
            window.open('notificacoes.html', 'notifications', 'width=460,height=720,scrollbars=yes,resizable=yes');
        });
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const speakerToggle = document.getElementById('speakerToggle');
    if (speakerToggle) {
        speakerToggle.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    }
    
    // Botões de exemplo rápido
    const voiceOptions = document.querySelectorAll('.voice-option');
    voiceOptions.forEach(option => {
        option.addEventListener('click', function() {
            const voiceType = this.dataset.voice;
            const textInput = document.getElementById('textInput');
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
            
            if (texts[voiceType] && textInput) {
                textInput.value = texts[voiceType];
                textInput.dispatchEvent(new Event('input'));
            }
        });
    });
    
    // Conecta sliders às configurações
    const sliders = document.querySelectorAll('.slider');
    sliders.forEach((slider, index) => {
        slider.addEventListener('input', function() {
            const labels = ['Velocidade', 'Estabilidade', 'Similaridade', 'Volume'];
            let value = this.value;
            
            if (index === 0) { // Velocidade
                const speed = ((value / 100) * 1.5 + 0.5).toFixed(1);
                console.log(`${labels[index]}: ${speed}x`);
            } else {
                console.log(`${labels[index]}: ${value}%`);
            }
        });
    });
    
    // Adiciona botão de parar
    const audioControls = document.querySelector('.audio-controls');
    if (audioControls && !document.querySelector('.stop-btn')) {
        const stopBtn = document.createElement('button');
        stopBtn.innerHTML = '<i class="fas fa-stop"></i>';
        stopBtn.className = 'play-pause-btn stop-btn';
        stopBtn.style.marginLeft = '10px';
        stopBtn.onclick = function() {
            ttsManager.stop();
            const playBtn = document.getElementById('playPauseBtn');
            if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i>';
            updateStatus('Parado');
        };
        audioControls.appendChild(stopBtn);
    }
    
    // Ativa áudio na primeira interação
    document.addEventListener('click', function() {
        if (window.speechSynthesis) {
            const silent = new SpeechSynthesisUtterance('');
            silent.volume = 0;
            window.speechSynthesis.speak(silent);
        }
    }, { once: true });
});

function resetSettings() {
    const sliders = document.querySelectorAll('.slider');
    const defaults = [60, 50, 75, 100]; // Valores otimizados
    
    sliders.forEach((slider, index) => {
        if (defaults[index] !== undefined) {
            slider.value = defaults[index];
            slider.dispatchEvent(new Event('input')); // Atualiza display
        }
    });
    
    const toggle = document.getElementById('speakerToggle');
    if (toggle) {
        toggle.classList.remove('active');
    }
    
    // Reset configurações do TTS
    ttsManager.settings = {
        rate: 0.9,
        pitch: 1.0,
        volume: 1.0,
        voice: ttsManager.settings.voice
    };
    
    showNotification('Configurações resetadas', 'success');
}

document.addEventListener('DOMContentLoaded', function() {
    const configTab = document.getElementById('configTab');
    const historyTab = document.getElementById('historyTab');
    const historyPanel = document.getElementById('historyPanel');
    
    if (configTab && historyTab && historyPanel) {
        configTab.addEventListener('click', function() {
            configTab.classList.add('active');
            historyTab.classList.remove('active');
            historyPanel.classList.add('hidden');
            
            const configSections = document.querySelectorAll('.settings-section, .settings-footer, .experimental-card');
            configSections.forEach(section => section.style.display = 'block');
        });
        
        historyTab.addEventListener('click', function() {
            historyTab.classList.add('active');
            configTab.classList.remove('active');
            historyPanel.classList.remove('hidden');
            
            const configSections = document.querySelectorAll('.settings-section, .settings-footer, .experimental-card');
            configSections.forEach(section => section.style.display = 'none');
        });
    }
});

function addToHistory(text, voice, timestamp) {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;
    
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.innerHTML = `
        <div class="history-icon">🎤</div>
        <div class="history-content">
            <div class="history-title">Texto convertido em áudio</div>
            <div class="history-desc">"${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"</div>
            <div class="history-meta">
                <span>Voz: ${voice}</span>
                <span>${timestamp}</span>
            </div>
        </div>
        <button class="history-action">▶</button>
    `;
    
    historyList.insertBefore(historyItem, historyList.firstChild);
}

function clearHistory() {
    const historyList = document.getElementById('historyList');
    if (historyList && confirm('Tem certeza que deseja limpar todo o histórico?')) {
        historyList.innerHTML = '<div style="text-align: center; color: #9ca3af; padding: 20px;">Nenhuma atividade encontrada</div>';
    }
}

// Funções melhoradas
function updateStatus(message) {
    const statusElements = document.querySelectorAll('.audio-info');
    statusElements.forEach(el => el.textContent = message);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const colors = { success: '#10b981', error: '#ef4444', warning: '#f59e0b', info: '#3b82f6' };
    const icons = { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' };
    
    notification.style.cssText = `
        position: fixed; top: 20px; right: 20px; background: ${colors[type]};
        color: white; padding: 16px 20px; border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 10000;
        display: flex; align-items: center; gap: 10px; font-weight: 500;
        max-width: 400px; animation: slideIn 0.3s ease;
    `;
    
    notification.innerHTML = `
        <span>${icons[type]}</span>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="
            background: none; border: none; color: white; cursor: pointer;
            font-size: 20px; margin-left: auto; padding: 0;
        ">×</button>
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 4000);
}

// Adiciona CSS para animações
if (!document.getElementById('enhanced-styles')) {
    const style = document.createElement('style');
    style.id = 'enhanced-styles';
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        .history-action:hover { background: #f3f4f6; }
        .slider:hover { cursor: pointer; }
    `;
    document.head.appendChild(style);
}