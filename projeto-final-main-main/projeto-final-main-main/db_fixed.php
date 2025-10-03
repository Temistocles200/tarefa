<?php
// db.php - Configuração segura de conexão com banco de dados

// Carrega variáveis de ambiente ou usa valores padrão
$DB_HOST = $_ENV['DB_HOST'] ?? '127.0.0.1';
$DB_PORT = $_ENV['DB_PORT'] ?? '3306';
$DB_NAME = $_ENV['DB_NAME'] ?? 'meubanco';
$DB_USER = $_ENV['DB_USER'] ?? 'root';
$DB_PASS = $_ENV['DB_PASS'] ?? '';

// Função para obter conexão PDO
function getConnection() {
    global $DB_HOST, $DB_PORT, $DB_NAME, $DB_USER, $DB_PASS;
    
    try {
        $dsn = "mysql:host={$DB_HOST};port={$DB_PORT};dbname={$DB_NAME};charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];
        
        return new PDO($dsn, $DB_USER, $DB_PASS, $options);
        
    } catch (PDOException $e) {
        // Log do erro real (não expor ao usuário)
        error_log("Erro de conexão com banco: " . $e->getMessage());
        
        // Retorna erro genérico para o usuário
        http_response_code(500);
        echo json_encode(['error' => 'Erro interno do servidor']);
        return null;
    }
}

// Inicializa conexão
$pdo = getConnection();
if (!$pdo) {
    exit(1);
}
?>