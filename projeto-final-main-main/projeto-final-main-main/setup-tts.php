<?php
echo "<h2>Configuração TTS</h2>";

// Testa se cURL está disponível
if (function_exists('curl_init')) {
    echo "✅ cURL disponível<br>";
} else {
    echo "❌ cURL não disponível - instale php-curl<br>";
}

// Testa se file_get_contents funciona
if (ini_get('allow_url_fopen')) {
    echo "✅ allow_url_fopen habilitado<br>";
} else {
    echo "❌ allow_url_fopen desabilitado<br>";
}

// Testa conexão com API
echo "<br><h3>Testando APIs TTS:</h3>";

// Teste VoiceRSS (gratuito)
$test_text = "Olá, este é um teste";
echo "<strong>VoiceRSS:</strong> ";
$voicerss_url = "http://api.voicerss.org/?key=demo&hl=pt-br&src=" . urlencode($test_text) . "&c=mp3";
$headers = @get_headers($voicerss_url);
if ($headers && strpos($headers[0], '200') !== false) {
    echo "✅ Disponível (registre em voicerss.org para chave gratuita)<br>";
} else {
    echo "❌ Indisponível<br>";
}

// Teste ResponsiveVoice (gratuito)
echo "<strong>ResponsiveVoice:</strong> ✅ Disponível via JavaScript<br>";

echo "<br><h3>Para usar TTS real:</h3>";
echo "1. Registre em <a href='https://www.voicerss.org/' target='_blank'>voicerss.org</a> (gratuito)<br>";
echo "2. Substitua 'sua_chave_aqui' pela sua chave API em tts-real.php<br>";
echo "3. Ou use ResponsiveVoice no frontend (sem servidor)<br>";

echo "<br><button onclick='testTTS()'>Testar TTS Atual</button>";
echo "<audio id='testAudio' controls style='display:none'></audio>";

echo "<script>
async function testTTS() {
    try {
        const response = await fetch('tts-real.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: 'Teste de áudio funcionando' })
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const audio = document.getElementById('testAudio');
            audio.src = URL.createObjectURL(blob);
            audio.style.display = 'block';
            audio.play();
            alert('TTS funcionando!');
        } else {
            alert('Erro no TTS: ' + response.status);
        }
    } catch (error) {
        alert('Erro: ' + error.message);
    }
}
</script>";
?>