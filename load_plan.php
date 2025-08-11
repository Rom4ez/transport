<?php
// Устанавливаем заголовки для CORS и JSON
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Обработка предварительного запроса OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    require_once 'db_connection.php'; // Подключаем наш файл с соединением

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        echo json_encode(['error' => 'Метод не поддерживается']);
        exit;
    }

    $date = $_GET['date'] ?? null;

    if (!$date) {
        http_response_code(400);
        echo json_encode(['error' => 'Не указана дата']);
        exit;
    }

    $stmt = $conn->prepare("SELECT tasks_json FROM plans WHERE plan_date = ?");
    $stmt->bind_param("s", $date);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $row = $result->fetch_assoc();
        $tasks = json_decode($row['tasks_json'], true);
        echo json_encode(['success' => true, 'tasks' => $tasks]);
    } else {
        echo json_encode(['success' => true, 'tasks' => []]); // План не найден
    }

    $stmt->close();
    $conn->close();

} catch (Exception $e) {
    // Отправляем HTTP статус 500 и сообщение об ошибке в формате JSON
    http_response_code($e->getCode() ?: 500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
