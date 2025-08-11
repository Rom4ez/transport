<?php
// Устанавливаем заголовки для CORS и JSON
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Обработка предварительного запроса OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    require_once 'db_connection.php'; // Подключаем наш файл с соединением

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Метод не поддерживается']);
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true);

    if (json_last_error() !== JSON_ERROR_NONE || !isset($input['date']) || !isset($input['tasks'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Неверные данные']);
        exit;
    }

    $date = $input['date'];
    $tasks_json = json_encode($input['tasks']);

    $stmt = $conn->prepare("INSERT INTO plans (plan_date, tasks_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE tasks_json = VALUES(tasks_json)");
    $stmt->bind_param("ss", $date, $tasks_json);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'План сохранен']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Ошибка сохранения в базу данных']);
    }

    $stmt->close();
    $conn->close();

} catch (Exception $e) {
    // Отправляем HTTP статус 500 и сообщение об ошибке в формате JSON
    http_response_code($e->getCode() ?: 500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
