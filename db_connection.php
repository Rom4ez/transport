<?php
// Включаем режим исключений для mysqli, чтобы ошибки не замалчивались
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

// Данные для подключения к базе данных
$servername = "31.207.76.161";
$username = "roman";
$password = "q0w3@$%9";
$dbname = "roman_db";
$port = 3306;

// Обертываем в try-catch для перехвата ошибок подключения
try {
    $conn = new mysqli($servername, $username, $password, $dbname, $port);
    $conn->set_charset("utf8mb4");

    // Используем точную схему таблицы, которую вы предоставили
    $create_table_sql = "CREATE TABLE IF NOT EXISTS `plans` (
      `id` INT NOT NULL AUTO_INCREMENT,
      `plan_date` DATE NOT NULL,
      `tasks_json` JSON NOT NULL,
      `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (`id`),
      UNIQUE KEY `plan_date_unique` (`plan_date`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    
    $conn->query($create_table_sql);

} catch (mysqli_sql_exception $e) {
    // Создаем новое исключение, чтобы скрыть детали и обеспечить обработку в вызывающем файле
    throw new Exception(
        "Не удалось подключиться к базе данных. Проверьте настройки доступа. (Код: " . $e->getCode() . ")", 
        500, 
        $e
    );
}
?>
