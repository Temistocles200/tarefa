<?php
require_once 'db.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $text = $input['text'] ?? '';
    
    if (empty($text)) {
        header('Content-Type: application/json');
        http_response_code(400);
        echo json_encode(['error' => 'Texto não fornecido']);
        exit;
    }
    
    // Gera áudio usando TTS online gratuito
    $audioContent = generateTTSAudio($text);
    
    if ($audioContent) {
        // Salva no banco
        try {
            $stmt = $pdo->prepare("INSERT INTO audios (texto, arquivo) VALUES (?, ?)");
            $stmt->execute([$text, $audioContent]);
        } catch (Exception $e) {
            // Continua mesmo se não conseguir salvar
        }
        
        header('Content-Type: audio/mpeg');
        header('Content-Length: ' . strlen($audioContent));
        echo $audioContent;
    } else {
        header('Content-Type: application/json');
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao gerar áudio']);
    }
} else {
    header('Content-Type: application/json');
    echo json_encode(['status' => 'TTS API funcionando']);
}

function generateTTSAudio($text) {
    // Usa API gratuita do VoiceRSS
    $api_key = 'sua_chave_aqui'; // Registre em voicerss.org
    $url = 'http://api.voicerss.org/';
    
    $postdata = http_build_query([
        'key' => $api_key,
        'hl' => 'pt-br',
        'src' => $text,
        'r' => '0',
        'c' => 'mp3',
        'f' => '44khz_16bit_stereo'
    ]);
    
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => 'Content-type: application/x-www-form-urlencoded',
            'content' => $postdata
        ]
    ]);
    
    $result = @file_get_contents($url, false, $context);
    
    // Se falhar, usa TTS local alternativo
    if (!$result || strpos($result, 'ERROR') !== false) {
        return generateLocalTTS($text);
    }
    
    return $result;
}

function generateLocalTTS($text) {
    // TTS alternativo usando eSpeak (se instalado no servidor)
    $tempFile = tempnam(sys_get_temp_dir(), 'tts_');
    $command = "espeak -v pt-br -s 150 -w $tempFile.wav " . escapeshellarg($text) . " 2>/dev/null";
    
    if (exec($command) !== false && file_exists($tempFile . '.wav')) {
        $audio = file_get_contents($tempFile . '.wav');
        unlink($tempFile . '.wav');
        return $audio;
    }
    
    // Fallback: gera beep simples
    return generateBeepAudio($text);
}

function generateBeepAudio($text) {
    // Gera beeps baseado no texto
    $duration = min(strlen($text) * 0.1, 3); // Max 3 segundos
    $frequency = 800;
    $sampleRate = 22050;
    $samples = $duration * $sampleRate;
    
    $header = pack('V', 0x46464952) . pack('V', 36 + $samples) . pack('V', 0x45564157) .
              pack('V', 0x20746d66) . pack('V', 16) . pack('v', 1) . pack('v', 1) .
              pack('V', $sampleRate) . pack('V', $sampleRate) . pack('v', 1) . pack('v', 8) .
              pack('V', 0x61746164) . pack('V', $samples);
    
    $data = '';
    for ($i = 0; $i < $samples; $i++) {
        $sample = sin(2 * pi() * $frequency * $i / $sampleRate) * 127;
        $data .= pack('c', $sample);
    }
    
    return $header . $data;
}
?>