<?php
require_once 'db.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET');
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
    
    // Gera áudio simulado
    $audioContent = generateSimpleAudio($text);
    
    // Salva no banco
    try {
        $stmt = $pdo->prepare("INSERT INTO audios (texto, arquivo) VALUES (?, ?)");
        $stmt->execute([$text, $audioContent]);
    } catch (Exception $e) {
        // Continua mesmo se não conseguir salvar
    }
    
    // Retorna o áudio
    header('Content-Type: audio/wav');
    header('Content-Length: ' . strlen($audioContent));
    echo $audioContent;
    
} else {
    header('Content-Type: application/json');
    echo json_encode(['status' => 'API funcionando']);
}

function generateSimpleAudio($text) {
    // Cabeçalho WAV simples para áudio de 1 segundo
    $header = pack('V', 0x46464952); // "RIFF"
    $header .= pack('V', 36 + 8000); // Tamanho do arquivo
    $header .= pack('V', 0x45564157); // "WAVE"
    $header .= pack('V', 0x20746d66); // "fmt "
    $header .= pack('V', 16); // Tamanho do chunk fmt
    $header .= pack('v', 1); // Formato PCM
    $header .= pack('v', 1); // Mono
    $header .= pack('V', 8000); // Sample rate
    $header .= pack('V', 8000); // Byte rate
    $header .= pack('v', 1); // Block align
    $header .= pack('v', 8); // Bits per sample
    $header .= pack('V', 0x61746164); // "data"
    $header .= pack('V', 8000); // Data size
    
    // Gera tom simples baseado no comprimento do texto
    $frequency = 440 + (strlen($text) * 10); // Varia a frequência
    $samples = '';
    for ($i = 0; $i < 8000; $i++) {
        $sample = sin(2 * pi() * $frequency * $i / 8000) * 127;
        $samples .= pack('c', $sample);
    }
    
    return $header . $samples;
}
?>