<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Allinone</title>
    <link rel="stylesheet" href="../assets/css/main.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body>
    <header class="header">
        <div class="container">
            <div class="header-content">
                <div class="logo">
                    <i class="fas fa-chart-line"></i>
                    Dashboard Allinone
                </div>
                <nav>
                    <ul class="nav">
                        <li><a href="../index.html">Voltar ao Site</a></li>
                    </ul>
                </nav>
            </div>
        </div>
    </header>

    <main class="main">
        <div class="container">
            <section class="hero">
                <h1>Painel Administrativo</h1>
                <p>Monitore o uso da plataforma</p>
            </section>

            <section class="settings-grid">
                <div class="tts-card">
                    <h3><i class="fas fa-microphone"></i> Áudios Gerados</h3>
                    <div style="font-size: 2rem; font-weight: bold; color: var(--success);" id="totalAudios">0</div>
                </div>

                <div class="tts-card">
                    <h3><i class="fas fa-server"></i> Status do Sistema</h3>
                    <div class="status-indicator">
                        <div class="status-dot"></div>
                        <span>Sistema Operacional</span>
                    </div>
                </div>
            </section>

            <section class="tts-card">
                <h2><i class="fas fa-tools"></i> Ferramentas</h2>
                <div class="actions-grid">
                    <button onclick="testDatabase()" class="btn btn-primary">
                        <i class="fas fa-database"></i>
                        Testar Banco
                    </button>
                    <button onclick="checkSystem()" class="btn btn-success">
                        <i class="fas fa-check-circle"></i>
                        Verificar Sistema
                    </button>
                </div>
            </section>
        </div>
    </main>

    <script>
        async function testDatabase() {
            try {
                const response = await fetch('../db.php');
                const data = await response.json();
                
                if (data.status === 'success') {
                    showNotification('Banco funcionando', 'success');
                } else {
                    showNotification('Problema no banco', 'error');
                }
            } catch (error) {
                showNotification('Erro: ' + error.message, 'error');
            }
        }

        function checkSystem() {
            const checks = [
                'speechSynthesis' in window ? '✅ TTS' : '❌ TTS',
                'fetch' in window ? '✅ Fetch' : '❌ Fetch',
                navigator.onLine ? '✅ Online' : '❌ Offline'
            ];
            
            showNotification('Sistema: ' + checks.join(', '), 'info');
        }

        function showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.innerHTML = `<span>${message}</span>`;
            document.body.appendChild(notification);

            setTimeout(() => notification.remove(), 3000);
        }
    </script>
</body>
</html>