// Sistema TTS funcional integrado
let synth = window.speechSynthesis;
let voices = [];
let currentUtterance = null;
let audioAtivado = false;

// Ativa permissões de áudio
function ativarAudio() {
    if (!synth) return false;
    
    const teste = new SpeechSynthesisUtterance('');
    teste.volume = 0;
    synth.speak(teste);
    audioAtivado = true;
    return true;
}

// Função principal para gerar áudio
async function generateAudio(text) {
    if (!audioAtivado) {
        ativarAudio();
    }
    
    return new Promise((resolve, reject) => {
        if (!synth) {
            reject(new Error('Navegador não suporta síntese de voz'));
            return;
        }
        
        synth.cancel();
        currentUtterance = new SpeechSynthesisUtterance(text);
        
        // Configura voz em português
        const vozesPortugues = synth.getVoices().filter(voice => 
            voice.lang.includes('pt') || voice.name.toLowerCase().includes('portuguese')
        );
        
        if (vozesPortugues.length > 0) {
            currentUtterance.voice = vozesPortugues[0];
        }
        
        currentUtterance.rate = 0.9;
        currentUtterance.pitch = 1;
        currentUtterance.volume = 1;
        
        currentUtterance.onstart = () => {
            resolve({
                success: true,
                audio_url: 'tts://speaking',
                blob: null
            });
        };
        
        currentUtterance.onerror = (error) => {
            reject(new Error('Erro na síntese: ' + error.error));
        };
        
        synth.speak(currentUtterance);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    const textInput = document.getElementById('textInput');
    const charCounter = document.getElementById('charCounter');
    const generateBtn = document.getElementById('generateBtn');
    const audioPlayer = document.getElementById('audioPlayer');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    
    // Ativa áudio automaticamente na primeira interação
    document.addEventListener('click', function() {
        if (!audioAtivado) {
            ativarAudio();
        }
    }, { once: true });
    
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
                    // Adiciona ao histórico
                    const selectedVoice = document.querySelector('.voice-name')?.textContent || 'Voz do Sistema';
                    const now = new Date();
                    const timeStr = `Hoje, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                    addToHistory(text, selectedVoice, timeStr);
                    
                    // Mostra controles de áudio
                    if (audioPlayer) {
                        audioPlayer.classList.remove('hidden');
                        
                        if (playPauseBtn) {
                            playPauseBtn.onclick = function() {
                                if (synth.speaking) {
                                    synth.pause();
                                    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
                                } else {
                                    synth.resume();
                                    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
                                }
                            };
                        }
                        
                        if (downloadBtn) {
                            downloadBtn.onclick = function() {
                                showToast('Download não disponível para TTS do navegador');
                            };
                        }
                    }
                    
                    showToast('Áudio gerado com sucesso!');
                } else {
                    showToast('Erro ao gerar áudio: ' + result.error);
                }
            } catch (error) {
                showToast('Erro: ' + error.message);
            } finally {
                if (loadingOverlay) loadingOverlay.classList.add('hidden');
                generateBtn.disabled = false;
            }
        });
    }
    
    // Botões de voz rápida
    const voiceOptions = document.querySelectorAll('.voice-option');
    voiceOptions.forEach(option => {
        option.addEventListener('click', function() {
            const voiceType = this.dataset.voice;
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
            
            if (texts[voiceType]) {
                textInput.value = texts[voiceType];
                textInput.dispatchEvent(new Event('input'));
            }
        });
    });
    
    const notificationsBtn = document.getElementById('notificationsBtn');
    if (notificationsBtn) {
        notificationsBtn.addEventListener('click', function() {
            window.open('notificacoes.html', 'notifications', 'width=460,height=720,scrollbars=yes,resizable=yes');
        });
    }
});

// Controles de configuração
document.addEventListener('DOMContentLoaded', function() {
    const speakerToggle = document.getElementById('speakerToggle');
    if (speakerToggle) {
        speakerToggle.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    }
});

function resetSettings() {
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
}

// Sistema de abas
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

// Sistema de histórico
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
        <button class="history-action" onclick="repeatAudio('${text.replace(/'/g, "\\'")}')">▶</button>
    `;
    
    historyList.insertBefore(historyItem, historyList.firstChild);
}

function clearHistory() {
    const historyList = document.getElementById('historyList');
    if (historyList && confirm('Tem certeza que deseja limpar todo o histórico?')) {
        historyList.innerHTML = '<div style="text-align: center; color: #9ca3af; padding: 20px;">Nenhuma atividade encontrada</div>';
    }
}

function repeatAudio(text) {
    generateAudio(text).catch(error => {
        showToast('Erro ao repetir áudio: ' + error.message);
    });
}

// Sistema de notificações
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
    `;
    document.body.appendChild(container);
    return container;
}

// CSS para toasts
if (!document.getElementById('toast-styles')) {
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
        .toast {
            background: #333;
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            min-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }
        .toast-success { background: #28a745; }
        .toast-error { background: #dc3545; }
        .toast-warning { background: #ffc107; color: #000; }
        .toast button {
            background: none;
            border: none;
            color: inherit;
            cursor: pointer;
            font-size: 18px;
            margin-left: 10px;
        }
    `;
    document.head.appendChild(style);
}