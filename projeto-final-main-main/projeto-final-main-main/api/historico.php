<?php
header('Content-Type: application/json');

$host = 'localhost';
$db   = 'tts_app';
$user = 'root';
$pass = 'Home@spSENAI2025!';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [ PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION ];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    echo json_encode([]);
    exit;
}

$stmt = $pdo->query("SELECT * FROM audios ORDER BY criado_em DESC");
$audios = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($audios);
