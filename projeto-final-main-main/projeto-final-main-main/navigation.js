document.addEventListener('DOMContentLoaded', function() {
    const sidebarItems = document.querySelectorAll('.sidebar-item[data-page]');
    
    
    const pageMap = {
        'inicio': 'inicio.html',
        'vozes': 'vozes.html',
        'texto-para-fala': 'index.html',
        'modificador-de-voz': 'modificador-de-voz.html',
        'efeitos-sonoros': 'efeitos-sonoros.html',
        'isolador-de-voz': 'isolador-de-voz.html',
        'estudio': 'estudio.html',
        'musica': 'musica.html',
        'dublagem': 'dublagem.html',
        'fala-para-texto': 'fala-para-texto.html',
        'audio-nativo': 'audio-nativo.html',
        'producoes': 'producoes.html',
        'desenvolvedores': 'desenvolvedores.html',
        'notificacoes': 'notificacoes.html'
    };
    
    
    sidebarItems.forEach(item => {
        item.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            if (pageMap[page]) {
                window.location.href = pageMap[page];
            }
        });
    });
    
   
    const currentPage = window.location.pathname.split('/').pop();
    sidebarItems.forEach(item => {
        const page = item.getAttribute('data-page');
        if (pageMap[page] === currentPage) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
});