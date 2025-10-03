<?php
require_once 'db.php';

try {
    $sql = "CREATE TABLE IF NOT EXISTS audios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        texto TEXT NOT NULL,
        arquivo LONGBLOB,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )";
    
    $pdo->exec($sql);
    echo "Tabela 'audios' criada com sucesso!";
    
} catch (PDOException $e) {
    echo "Erro ao criar tabela: " . $e->getMessage();
}
?>