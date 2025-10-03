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
    
    // Usa API gratuita do Google Translate TTS
    $audioUrl = "https://translate.google.com/translate_tts?ie=UTF-8&tl=pt-br&client=tw-ob&q=" . urlencode($text);
    
    $audioContent = @file_get_contents($audioUrl);
    
    if ($audioContent) {
        header('Content-Type: audio/mpeg');
        header('Content-Length: ' . strlen($audioContent));
        echo $audioContent;
    } else {
        // Fallback: retorna URL para o frontend processar
        header('Content-Type: application/json');
        echo json_encode(['audio_url' => $audioUrl]);
    }
} else {
    header('Content-Type: application/json');
    echo json_encode(['status' => 'TTS funcionando']);
}
?>