document.addEventListener('DOMContentLoaded', function() {
 
    const fileInput = document.getElementById('audioFile');
    const uploadBtn = document.querySelector('.upload-btn');
    const uploadArea = document.querySelector('.upload-area');
    const audioPlayerSection = document.getElementById('audioPlayerSection');
    const processBtn = document.getElementById('processBtn');
    
    
    const stabilitySlider = document.getElementById('stabilitySlider');
    const similaritySlider = document.getElementById('similaritySlider');
    
  
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const stopBtn = document.getElementById('stopBtn');
    const resetBtn = document.getElementById('resetBtn');
    
 
    let audioContext;
    let audioBuffer;
    let source;
    let isPlaying = false;
    
 
    uploadBtn.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#3182ce';
        uploadArea.style.backgroundColor = '#ebf8ff';
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '#cbd5e0';
        uploadArea.style.backgroundColor = '#f7fafc';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#cbd5e0';
        uploadArea.style.backgroundColor = '#f7fafc';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });
 
    function handleFileUpload(file) {
        if (!file.type.startsWith('audio/')) {
            alert('Por favor, selecione um arquivo de áudio válido.');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            loadAudio(e.target.result);
        };
        reader.readAsArrayBuffer(file);
        
    
        audioPlayerSection.classList.remove('hidden');
        processBtn.disabled = false;
    }
    
   
    async function loadAudio(arrayBuffer) {
        try {
            if (!audioContext) {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            drawWaveform();
            updateTimeDisplay();
        } catch (error) {
            console.error('Erro ao carregar áudio:', error);
            alert('Erro ao carregar o arquivo de áudio.');
        }
    }
    
   
    function drawWaveform() {
        const canvas = document.getElementById('waveform');
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        if (!audioBuffer) return;
        
        const data = audioBuffer.getChannelData(0);
        const step = Math.ceil(data.length / width);
        const amp = height / 2;
        
        ctx.fillStyle = '#3182ce';
        ctx.beginPath();
        
        for (let i = 0; i < width; i++) {
            let min = 1.0;
            let max = -1.0;
            
            for (let j = 0; j < step; j++) {
                const datum = data[(i * step) + j];
                if (datum < min) min = datum;
                if (datum > max) max = datum;
            }
            
            ctx.fillRect(i, (1 + min) * amp, 1, Math.max(1, (max - min) * amp));
        }
    }
    
   
    playBtn.addEventListener('click', playAudio);
    pauseBtn.addEventListener('click', pauseAudio);
    stopBtn.addEventListener('click', stopAudio);
    
    function playAudio() {
        if (!audioBuffer || !audioContext) return;
        
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        
        source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();
        
        isPlaying = true;
        playBtn.style.display = 'none';
        pauseBtn.style.display = 'flex';
        
        source.onended = () => {
            isPlaying = false;
            playBtn.style.display = 'flex';
            pauseBtn.style.display = 'none';
        };
    }
    
    function pauseAudio() {
        if (source && isPlaying) {
            source.stop();
            isPlaying = false;
            playBtn.style.display = 'flex';
            pauseBtn.style.display = 'none';
        }
    }
    
    function stopAudio() {
        if (source) {
            source.stop();
            isPlaying = false;
            playBtn.style.display = 'flex';
            pauseBtn.style.display = 'none';
        }
    }
    

    function updateTimeDisplay() {
        const timeDisplay = document.querySelector('.time-display');
        if (audioBuffer) {
            const duration = audioBuffer.duration;
            const minutes = Math.floor(duration / 60);
            const seconds = Math.floor(duration % 60);
            timeDisplay.textContent = `00:00 / ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    

    function updateSliderValue(slider) {
        const value = slider.value;
        const valueDisplay = slider.parentElement.nextElementSibling;
        if (valueDisplay && valueDisplay.classList.contains('slider-value')) {
            valueDisplay.textContent = value + '%';
        }
    }
    
    stabilitySlider.addEventListener('input', function() {
        updateSliderValue(this);
    });
    
    similaritySlider.addEventListener('input', function() {
        updateSliderValue(this);
    });
    

    resetBtn.addEventListener('click', function() {

        stabilitySlider.value = 50;
        similaritySlider.value = 100;
        updateSliderValue(stabilitySlider);
        updateSliderValue(similaritySlider);
        
      
        document.querySelector('input[name="style"][value="none"]').checked = true;
        
        
        document.getElementById('noiseRemoval').checked = false;
        document.getElementById('volumeBoost').checked = false;
        
        console.log('Configurações redefinidas para valores padrão');
    });
    

    processBtn.addEventListener('click', function() {
        if (!audioBuffer) {
            alert('Por favor, carregue um arquivo de áudio primeiro.');
            return;
        }
        
        const settings = {
            stability: stabilitySlider.value,
            similarity: similaritySlider.value,
            style: document.querySelector('input[name="style"]:checked').value,
            noiseRemoval: document.getElementById('noiseRemoval').checked,
            volumeBoost: document.getElementById('volumeBoost').checked
        };
        
        console.log('Processando áudio com configurações:', settings);
        
    
        this.disabled = true;
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';
        
        setTimeout(() => {
            this.disabled = false;
            this.innerHTML = '<i class="fas fa-magic"></i> Processar Áudio';
            alert('Áudio processado com sucesso!');
        }, 3000);
    });
    
 
    const settingsTabs = document.querySelectorAll('.settings-tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    settingsTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            
            settingsTabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            
            this.classList.add('active');
            
          
            const targetContent = document.getElementById(targetTab + '-tab');
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
    
    
  
    const historyPlayBtns = document.querySelectorAll('.history-play-btn');
    historyPlayBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const historyTitle = this.closest('.history-item').querySelector('.history-title').textContent;
            console.log('Reproduzindo:', historyTitle);
            
            this.innerHTML = '<i class="fas fa-stop"></i>';
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-play"></i>';
            }, 3000);
        });
    });
    
    
    const historyDownloadBtns = document.querySelectorAll('.history-download-btn');
    historyDownloadBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const historyTitle = this.closest('.history-item').querySelector('.history-title').textContent;
            console.log('Baixando:', historyTitle);
            alert('Download iniciado: ' + historyTitle);
        });
    });
    
    
    
    const clearHistoryBtn = document.querySelector('.clear-history-btn');
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', function() {
            if (confirm('Tem certeza que deseja limpar todo o histórico?')) {
                console.log('Limpando histórico');
                document.querySelector('.history-list').innerHTML = '<p style="text-align: center; color: #718096; padding: 20px;">Nenhum histórico encontrado</p>';
            }
        });
    }
    

    const voiceDropdownBtn = document.getElementById('voiceDropdownBtn');
    const selectedVoiceName = document.getElementById('selectedVoiceName');
    
    if (voiceDropdownBtn) {
        voiceDropdownBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            openVoiceSidebar();
        });
    }

    const closeBtn = document.querySelector('.experimental-card .close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            this.parentElement.style.display = 'none';
        });
    }
    

    window.openModelSelector = function() {
        const modelSidebar = document.getElementById('modelSidebar');
        const overlay = document.getElementById('sidebarOverlay');
        
        modelSidebar.classList.remove('hidden');
        modelSidebar.classList.add('show');
        overlay.classList.remove('hidden');
    };
    
    window.closeModelSidebar = function() {
        const modelSidebar = document.getElementById('modelSidebar');
        const overlay = document.getElementById('sidebarOverlay');
        
        modelSidebar.classList.remove('show');
        overlay.classList.add('hidden');
        
        setTimeout(() => {
            modelSidebar.classList.add('hidden');
        }, 300);
    };
    
    window.selectModel = function(card) {
     
        document.querySelectorAll('.model-card').forEach(c => c.classList.remove('selected'));
      
        card.classList.add('selected');
        
        const modelName = card.querySelector('h3').textContent;
        const modelNameElement = document.getElementById('selectedModelName');
        if (modelNameElement) {
            modelNameElement.textContent = modelName;
        }
        
        console.log('Modelo selecionado:', modelName);
        
       
        setTimeout(() => {
            closeModelSidebar();
        }, 300);
    };
    
    
    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) {
        overlay.addEventListener('click', closeModelSidebar);
    }
    
 
    if (pauseBtn) {
        pauseBtn.style.display = 'none';
    }
});