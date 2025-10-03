<?php
// API Segura para TTS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Inclui conexão segura
require_once 'db-secure.php';

function sanitizeInput($input) {
    return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
}

function validateText($text) {
    if (empty($text)) {
        return ['valid' => false, 'error' => 'Texto não fornecido'];
    }
    
    if (strlen($text) > 5000) {
        return ['valid' => false, 'error' => 'Texto muito longo (máximo 5000 caracteres)'];
    }
    
    return ['valid' => true];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('JSON inválido');
        }
        
        $text = sanitizeInput($input['text'] ?? '');
        $validation = validateText($text);
        
        if (!$validation['valid']) {
            http_response_code(400);
            echo json_encode(['error' => $validation['error']]);
            exit;
        }
        
        // Salva no banco de forma segura
        try {
            $stmt = $pdo->prepare("INSERT INTO audios (texto, criado_em) VALUES (?, NOW())");
            $stmt->execute([$text]);
            $audioId = $pdo->lastInsertId();
        } catch (Exception $e) {
            error_log("Erro ao salvar no banco: " . $e->getMessage());
            // Continua mesmo se não conseguir salvar
            $audioId = null;
        }
        
        // Retorna sucesso (TTS será processado no frontend)
        echo json_encode([
            'success' => true,
            'message' => 'Texto processado com sucesso',
            'id' => $audioId,
            'text' => $text
        ]);
        
    } catch (Exception $e) {
        error_log("Erro na API: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Erro interno do servidor']);
    }
    
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Retorna histórico
    try {
        $limit = min(50, intval($_GET['limit'] ?? 20));
        $stmt = $pdo->prepare("SELECT id, texto, criado_em FROM audios ORDER BY criado_em DESC LIMIT ?");
        $stmt->execute([$limit]);
        $audios = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'data' => $audios
        ]);
        
    } catch (Exception $e) {
        error_log("Erro ao buscar histórico: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Erro ao buscar histórico']);
    }
    
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
}
?>