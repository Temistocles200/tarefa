<?php
// Conexão segura com banco de dados
$config = [
    'host' => $_ENV['DB_HOST'] ?? 'localhost',
    'port' => $_ENV['DB_PORT'] ?? '3306',
    'name' => $_ENV['DB_NAME'] ?? 'meubanco',
    'user' => $_ENV['DB_USER'] ?? 'root',
    'pass' => $_ENV['DB_PASS'] ?? 'Home@spSENAI2025!'
];

try {
    // Conecta ao servidor MySQL
    $dsn_server = "mysql:host={$config['host']};port={$config['port']};charset=utf8mb4";
    $pdo_temp = new PDO($dsn_server, $config['user'], $config['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    
    // Cria banco se não existir
    $pdo_temp->exec("CREATE DATABASE IF NOT EXISTS `{$config['name']}`");
    
    // Conecta ao banco específico
    $dsn = "mysql:host={$config['host']};port={$config['port']};dbname={$config['name']};charset=utf8mb4";
    $pdo = new PDO($dsn, $config['user'], $config['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
    ]);
    
    // Cria tabelas necessárias
    $pdo->exec("CREATE TABLE IF NOT EXISTS audios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        texto TEXT NOT NULL,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_criado_em (criado_em)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    
} catch (PDOException $e) {
    error_log("Erro de conexão com banco: " . $e->getMessage());
    
    // Em produção, não expor detalhes do erro
    if (php_sapi_name() === 'cli') {
        die("Erro de conexão: " . $e->getMessage());
    } else {
        http_response_code(500);
        die(json_encode(['error' => 'Erro de conexão com banco de dados']));
    }
}
?>