async function generateSpeech() {
    const textInput = document.getElementById('textInput');
    const texto = textInput.value.trim();
    const voiceSelector = document.getElementById('voiceSelector');
    const voz = voiceSelector.querySelector('span:nth-child(2)').innerText.toLowerCase(); 

    if(!texto) return alert("Digite algum texto!");

    
    document.getElementById('loadingOverlay').classList.remove('hidden');

    try {
        const response = await fetch('api/api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texto, voz })
        });

        const data = await response.json();

        if(data.success) {
            const audioPlayer = document.getElementById('audioPlayer');
            const audio = new Audio(data.arquivo_url);
            audioPlayer.classList.remove('hidden');

            const playPauseBtn = document.getElementById('playPauseBtn');
            playPauseBtn.onclick = () => {
                if(audio.paused) audio.play();
                else audio.pause();
            };

            
            const downloadBtn = document.getElementById('downloadBtn');
            downloadBtn.onclick = () => {
                const a = document.createElement('a');
                a.href = data.arquivo_url;
                a.download = 'audio.mp3';
                a.click();
            };

            audio.play();
            updateHistory();
        } else {
            alert("Erro: " + data.error);
        }

    } catch(e) {
        console.error(e);
        alert("Erro ao gerar áudio.");
    } finally {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }
}

document.getElementById('generateBtn').onclick = generateSpeech;


async function updateHistory() {
    try {
        const res = await fetch('api/historico.php');
        const audios = await res.json();
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';

        audios.forEach(a => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div class="history-icon">🎤</div>
                <div class="history-content">
                    <div class="history-title">Texto convertido em áudio</div>
                    <div class="history-desc">"${a.texto}"</div>
                    <div class="history-meta">
                        <span>Voz: ${a.voz}</span>
                        <span>${a.criado_em}</span>
                    </div>
                </div>
                <button class="history-action" onclick="new Audio('${a.arquivo_url}').play()">▶</button>
            `;
            historyList.appendChild(div);
        });
    } catch(e) {
        console.error("Erro ao atualizar histórico", e);
    }
}


updateHistory();
