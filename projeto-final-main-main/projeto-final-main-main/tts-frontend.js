// TTS usando ResponsiveVoice (gratuito, funciona no navegador)
function generateAudioFrontend(text) {
    return new Promise((resolve, reject) => {
        if (typeof responsiveVoice === 'undefined') {
            // Carrega ResponsiveVoice se não estiver carregado
            const script = document.createElement('script');
            script.src = 'https://code.responsivevoice.org/responsivevoice.js?key=FREE';
            script.onload = () => {
                generateVoice(text, resolve, reject);
            };
            script.onerror = () => reject(new Error('Erro ao carregar TTS'));
            document.head.appendChild(script);
        } else {
            generateVoice(text, resolve, reject);
        }
    });
}

function generateVoice(text, resolve, reject) {
    try {
        // Cria contexto de áudio
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const mediaRecorder = setupRecorder(audioContext, resolve, reject);
        
        // Fala o texto
        responsiveVoice.speak(text, "Portuguese Female", {
            onstart: () => mediaRecorder.start(),
            onend: () => {
                setTimeout(() => mediaRecorder.stop(), 500);
            }
        });
        
    } catch (error) {
        reject(error);
    }
}

function setupRecorder(audioContext, resolve, reject) {
    const destination = audioContext.createMediaStreamDestination();
    const mediaRecorder = new MediaRecorder(destination.stream);
    const chunks = [];
    
    mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
    };
    
    mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const audio_url = URL.createObjectURL(blob);
        resolve({
            success: true,
            blob: blob,
            audio_url: audio_url
        });
    };
    
    mediaRecorder.onerror = (error) => {
        reject(error);
    };
    
    return mediaRecorder;
}

// Substitui a função generateAudio original
if (typeof generateAudio !== 'undefined') {
    window.generateAudioBackup = generateAudio;
}

window.generateAudio = generateAudioFrontend;