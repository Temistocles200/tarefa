<?php
$DB_HOST = 'localhost';
$DB_PORT = '3306';
$DB_NAME = 'meubanco';
$DB_USER = 'root';
$DB_PASS = 'Home@spSENAI2025!';

try {
    $dsn_server = "mysql:host=$DB_HOST;port=$DB_PORT;charset=utf8mb4";
    $pdo_temp = new PDO($dsn_server, $DB_USER, $DB_PASS);
    $pdo_temp->exec("CREATE DATABASE IF NOT EXISTS `$DB_NAME`");
    
    $dsn = "mysql:host=$DB_HOST;port=$DB_PORT;dbname=$DB_NAME;charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];
    $pdo = new PDO($dsn, $DB_USER, $DB_PASS, $options);
    
    $pdo->exec("CREATE TABLE IF NOT EXISTS audios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        texto TEXT NOT NULL,
        voz VARCHAR(100),
        configuracoes JSON,
        arquivo LONGBLOB,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ip_address VARCHAR(45),
        INDEX idx_criado_em (criado_em)
    )");
    
    // Processa requisições POST para salvar áudios
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if ($input && isset($input['action']) && $input['action'] === 'save_audio') {
            $stmt = $pdo->prepare("INSERT INTO audios (texto, voz, configuracoes, ip_address) VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $input['texto'],
                $input['voz'] ?? 'Padrão',
                json_encode($input['configuracoes'] ?? []),
                $_SERVER['REMOTE_ADDR'] ?? 'unknown'
            ]);
            
            echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
            exit;
        }
    }
    
    echo json_encode(['status' => 'success', 'message' => 'Banco conectado']);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Erro de conexão']);
}
