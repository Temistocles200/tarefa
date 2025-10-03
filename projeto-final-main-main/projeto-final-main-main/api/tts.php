<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/database.php';

class TTSService {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    
    public function handleRequest() {
        try {
            switch ($_SERVER['REQUEST_METHOD']) {
                case 'POST':
                    return $this->saveHistory();
                case 'GET':
                    return $this->getHistory();
                default:
                    throw new Exception('Method not allowed', 405);
            }
        } catch (Exception $e) {
            http_response_code($e->getCode() ?: 500);
            return ['error' => $e->getMessage()];
        }
    }
    
    private function saveHistory() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('Invalid JSON', 400);
        }
        
        $text = $this->sanitizeInput($input['text'] ?? '');
        $voiceName = $this->sanitizeInput($input['voiceName'] ?? 'System Voice');
        $settings = $input['settings'] ?? [];
        
        if (empty($text) || strlen($text) > 5000) {
            throw new Exception('Invalid text length', 400);
        }
        
        $stmt = $this->db->prepare(
            "INSERT INTO tts_history (text, voice_name, settings, ip_address) VALUES (?, ?, ?, ?)"
        );
        
        $stmt->execute([
            $text,
            $voiceName,
            json_encode($settings),
            $_SERVER['REMOTE_ADDR'] ?? 'unknown'
        ]);
        
        return [
            'success' => true,
            'id' => $this->db->lastInsertId(),
            'message' => 'History saved successfully'
        ];
    }
    
    private function getHistory() {
        $limit = min(50, intval($_GET['limit'] ?? 20));
        $offset = max(0, intval($_GET['offset'] ?? 0));
        
        $stmt = $this->db->prepare(
            "SELECT id, text, voice_name, settings, created_at 
             FROM tts_history 
             ORDER BY created_at DESC 
             LIMIT ? OFFSET ?"
        );
        
        $stmt->execute([$limit, $offset]);
        $history = $stmt->fetchAll();
        
        foreach ($history as &$item) {
            $item['settings'] = json_decode($item['settings'], true);
            $item['text_preview'] = substr($item['text'], 0, 100) . (strlen($item['text']) > 100 ? '...' : '');
        }
        
        return [
            'success' => true,
            'data' => $history,
            'total' => $this->getTotalCount()
        ];
    }
    
    private function getTotalCount() {
        $stmt = $this->db->query("SELECT COUNT(*) as count FROM tts_history");
        return $stmt->fetch()['count'];
    }
    
    private function sanitizeInput($input) {
        return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
    }
}

$service = new TTSService();
echo json_encode($service->handleRequest());
?>