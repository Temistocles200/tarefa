function openVoiceSidebar() {
    const sidebar = document.getElementById('voiceSidebar');
    
    if (sidebar) {
        sidebar.classList.remove('hidden');
        sidebar.classList.add('show');
    }
}

function closeVoiceSidebar() {
    const sidebar = document.getElementById('voiceSidebar');
    
    if (sidebar) {
        sidebar.classList.remove('show');
        
        setTimeout(() => {
            sidebar.classList.add('hidden');
        }, 300);
    }
}

function selectVoiceFromSidebar(element) {
    
    document.querySelectorAll('.voice-item').forEach(v => v.classList.remove('selected'));
    
    
    element.classList.add('selected');
    
   
    const voiceId = element.getAttribute('data-voice');
    const voiceName = element.querySelector('h4').textContent;
    
    
    const mainVoiceName = document.querySelector('.voice-name');
    const voiceSelectorElement = document.querySelector('#voiceSelector span:nth-child(2)');
    const selectedVoiceName = document.getElementById('selectedVoiceName');
    
    if (mainVoiceName) {
        mainVoiceName.textContent = voiceName;
    }
    if (voiceSelectorElement) {
        voiceSelectorElement.textContent = voiceName;
    }
    if (selectedVoiceName) {
        selectedVoiceName.textContent = voiceName;
    }
    
  
    const voiceIndicator = document.querySelector('.voice-indicator-small');
    if (voiceIndicator) {
        voiceIndicator.style.backgroundColor = '#48bb78';
    }
    
  
    if (window.showToast) {
        showToast(`Voz selecionada: ${voiceName}`);
    }
    
   
    setTimeout(() => {
        closeVoiceSidebar();
    }, 500);
}

function playVoicePreview(event, voiceId) {
    event.stopPropagation();
    
    const playBtn = event.target;
    
    if (playBtn.textContent === '▶') {
        playBtn.textContent = '⏸';
        
        if (window.showToast) {
            showToast(`Reproduzindo preview: ${voiceId}`);
        }
        
       
        setTimeout(() => {
            playBtn.textContent = '▶';
        }, 2000);
    } else {
        playBtn.textContent = '▶';
        if (window.showToast) {
            showToast('Preview pausado');
        }
    }
}

function showVoiceOptions(event, voiceId) {
    event.stopPropagation();
    if (window.showToast) {
        showToast(`Opções para ${voiceId}: Favoritar, Compartilhar`);
    }
}

function closeBanner() {
    const banner = document.querySelector('.voice-banner');
    if (banner) {
        banner.style.display = 'none';
    }
}


document.addEventListener('DOMContentLoaded', function() {
    
    const searchInput = document.getElementById('voiceSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            const voiceItems = document.querySelectorAll('.voice-item');
            
            voiceItems.forEach(item => {
                const name = item.querySelector('h4').textContent.toLowerCase();
                const description = item.querySelector('p').textContent.toLowerCase();
                
                if (name.includes(query) || description.includes(query)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }
    
   
    setDefaultVoice();
    
    
    const voiceSelector = document.getElementById('voiceSelector');
    const voiceDropdownBtn = document.getElementById('voiceDropdownBtn');
    
    if (voiceSelector) {
        voiceSelector.addEventListener('click', function() {
            openVoiceSidebar();
        });
    }
    
    if (voiceDropdownBtn) {
        voiceDropdownBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            openVoiceSidebar();
        });
    }
});


function setDefaultVoice() {
    const defaultVoiceName = 'Alice';
   
    setTimeout(() => {
       
        const mainVoiceName = document.querySelector('.voice-name');
        const voiceSelectorElement = document.querySelector('#voiceSelector span:nth-child(2)');
        const selectedVoiceName = document.getElementById('selectedVoiceName');
        
        if (mainVoiceName && mainVoiceName.textContent !== defaultVoiceName) {
            mainVoiceName.textContent = defaultVoiceName;
        }
        if (voiceSelectorElement && voiceSelectorElement.textContent !== defaultVoiceName) {
            voiceSelectorElement.textContent = defaultVoiceName;
        }
        if (selectedVoiceName && selectedVoiceName.textContent !== defaultVoiceName) {
            selectedVoiceName.textContent = defaultVoiceName;
        }
        
       
        const aliceVoiceItem = document.querySelector('.voice-item[data-voice="alice"]');
        if (aliceVoiceItem && !aliceVoiceItem.classList.contains('selected')) {
            document.querySelectorAll('.voice-item').forEach(v => v.classList.remove('selected'));
            aliceVoiceItem.classList.add('selected');
        }
    }, 200);
}