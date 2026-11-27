<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Metodo no permitido']);
    exit;
}

// Obtener payload JSON o POST directo
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    $data = $_POST;
}

if (empty($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Datos vacios']);
    exit;
}

$date = date('Y-m-d H:i:s');
$ip = $_SERVER['REMOTE_ADDR'] ?? 'Desconocida';
$tipo = isset($data['tipo']) ? trim($data['tipo']) : 'Consulta General';

// 1. Guardar en archivo TXT protegido
$storageDir = __DIR__ . '/../data_consultas';
if (!is_dir($storageDir)) {
    @mkdir($storageDir, 0755, true);
}
if (!is_dir($storageDir) || !is_writable($storageDir)) {
    $storageDir = __DIR__ . '/data_consultas';
    if (!is_dir($storageDir)) {
        @mkdir($storageDir, 0755, true);
        @file_put_contents($storageDir . '/.htaccess', "Require all denied\nDeny from all\n");
    }
}

$txtFile = $storageDir . '/consultas_recibidas.txt';

$entry = "=================================================================\n";
$entry .= "FECHA: " . $date . " | IP: " . $ip . "\n";
$entry .= "TIPO: " . $tipo . "\n";

foreach ($data as $key => $val) {
    if (is_array($val)) {
        $val = json_encode($val, JSON_UNESCAPED_UNICODE);
    }
    $entry .= strtoupper($key) . ": " . trim($val) . "\n";
}
$entry .= "=================================================================\n\n";

$saved = @file_put_contents($txtFile, $entry, FILE_APPEND | LOCK_EX);

// 2. Enviar por correo a redhtlv@oficinas-upch.pe
$to = 'redhtlv@oficinas-upch.pe';
$subject = "Nueva consulta recibida en Red HTLV: " . $tipo;

$nombre = $data['nombre'] ?? ($data['firstName'] ?? 'No especificado');
$email = $data['email'] ?? 'No especificado';
$mensaje = $data['mensaje'] ?? ($data['pregunta'] ?? 'Sin contenido');

$emailBody = "Se ha recibido una nueva consulta a traves del portal htlvnetwork.org:\n\n";
$emailBody .= "Tipo de consulta: " . $tipo . "\n";
$emailBody .= "Fecha y hora: " . $date . "\n";
$emailBody .= "Nombre: " . $nombre . "\n";
$emailBody .= "Correo del remitente: " . $email . "\n";
if (!empty($data['pais'])) {
    $emailBody .= "Pais: " . $data['pais'] . "\n";
}
if (!empty($data['tema'])) {
    $emailBody .= "Tema: " . $data['tema'] . "\n";
}
$emailBody .= "\nMensaje / Pregunta:\n" . $mensaje . "\n\n";
$emailBody .= "--------------------------------------------------------\n";
$emailBody .= "IP de origen: " . $ip . "\n";
$emailBody .= "Este mensaje fue generado automaticamente desde https://htlvnetwork.org\n";

$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-type: text/plain; charset=UTF-8';
$headers[] = 'From: Red HTLV <no-reply@htlvnetwork.org>';
if (!empty($email) && filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $headers[] = 'Reply-To: ' . $email;
}
$headers[] = 'X-Mailer: PHP/' . phpversion();

$mailSent = @mail($to, $subject, $emailBody, implode("\r\n", $headers));

if ($saved !== false || $mailSent) {
    echo json_encode([
        'success' => true,
        'message' => 'Consulta procesada correctamente',
        'saved_txt' => ($saved !== false),
        'mail_sent' => $mailSent
    ]);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'No se pudo registrar la consulta']);
}
?>
