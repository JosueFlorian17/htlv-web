<?php
/**
 * API de consulta y descarga segura de constancias - Red HTLV
 * Compatible con Apache/PHP 8+ (DreamHost y servidor PHP local).
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

date_default_timezone_set('America/Lima');

$DATA_ROOT = __DIR__ . '/constancias_data';

function json_response(array $payload, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function sanitize_slug(string $slug): string {
    return preg_replace('/[^a-z0-9\-_]/', '', strtolower(trim($slug)));
}

function normalize_email(string $email): string {
    $clean = trim($email);
    $clean = function_exists('mb_strtolower') ? mb_strtolower($clean, 'UTF-8') : strtolower($clean);
    return strtr($clean, [
        'á' => 'a', 'à' => 'a', 'ä' => 'a', 'â' => 'a',
        'é' => 'e', 'è' => 'e', 'ë' => 'e', 'ê' => 'e',
        'í' => 'i', 'ì' => 'i', 'ï' => 'i', 'î' => 'i',
        'ó' => 'o', 'ò' => 'o', 'ö' => 'o', 'ô' => 'o',
        'ú' => 'u', 'ù' => 'u', 'ü' => 'u', 'û' => 'u',
        'ñ' => 'n',
    ]);
}

function is_event_active(array $evento): bool {
    if (empty($evento['expira_en'])) {
        return false;
    }
    $expTs = strtotime($evento['expira_en']);
    if ($expTs === false) {
        return false;
    }
    return time() <= $expTs;
}

function load_event_index(string $dataRoot, string $slug): ?array {
    $safeSlug = sanitize_slug($slug);
    if ($safeSlug === '') {
        return null;
    }
    $indexPath = $dataRoot . '/' . $safeSlug . '/indice.json';
    if (!is_file($indexPath)) {
        return null;
    }
    $raw = file_get_contents($indexPath);
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function make_token(string $slug, string $email, int $expTs, string $secret): string {
    $payloadJson = json_encode([
        's' => $slug,
        'e' => $email,
        'x' => $expTs,
    ]);
    $payloadB64Url = rtrim(strtr(base64_encode($payloadJson), '+/', '-_'), '=');
    $sig = hash_hmac('sha256', $payloadB64Url, $secret);
    return $payloadB64Url . '.' . $sig;
}

function verify_token(string $token, string $expectedSlug, string $secret): ?array {
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2) {
        return null;
    }
    [$payloadB64Url, $sig] = $parts;

    $expectedSig = hash_hmac('sha256', $payloadB64Url, $secret);
    if (!hash_equals($expectedSig, $sig)) {
        return null;
    }

    $payloadB64 = strtr($payloadB64Url, '-_', '+/');
    $pad = strlen($payloadB64) % 4;
    if ($pad > 0) {
        $payloadB64 .= str_repeat('=', 4 - $pad);
    }

    $decoded = json_decode(base64_decode($payloadB64), true);
    if (!is_array($decoded) || empty($decoded['s']) || empty($decoded['e']) || empty($decoded['x'])) {
        return null;
    }
    if ($decoded['s'] !== $expectedSlug) {
        return null;
    }
    if (time() > (int)$decoded['x']) {
        return null;
    }
    return $decoded;
}

// ============================================================================
// 1. LISTAR EVENTOS DISPONIBLES (sin exponer participantes ni correos)
// ============================================================================
$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET' && ($action === 'list' || $action === '')) {
    $eventosFile = $DATA_ROOT . '/eventos.json';
    if (!is_file($eventosFile)) {
        json_response(['success' => true, 'eventos' => []]);
    }
    $rawList = json_decode(file_get_contents($eventosFile), true);
    $eventos = [];
    if (is_array($rawList)) {
        foreach ($rawList as $ev) {
            $eventos[] = [
                'slug' => $ev['slug'] ?? '',
                'titulo_es' => $ev['titulo_es'] ?? '',
                'titulo_en' => $ev['titulo_en'] ?? ($ev['titulo_es'] ?? ''),
                'fecha_evento' => $ev['fecha_evento'] ?? '',
                'expira_en' => $ev['expira_en'] ?? '',
                'vigente' => is_event_active($ev),
            ];
        }
    }
    json_response(['success' => true, 'eventos' => $eventos]);
}

// ============================================================================
// 2. DESCARGAR O PREVISUALIZAR PDF CON TOKEN FIRMADO
// ============================================================================
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'download') {
    $slug = sanitize_slug($_GET['evento'] ?? '');
    $token = $_GET['token'] ?? '';
    $mode = ($_GET['mode'] ?? 'attachment') === 'inline' ? 'inline' : 'attachment';

    $index = load_event_index($DATA_ROOT, $slug);
    if (!$index) {
        json_response(['success' => false, 'error' => 'Evento no encontrado.'], 404);
    }

    if (!is_event_active($index['evento'] ?? [])) {
        json_response(['success' => false, 'expired' => true, 'error' => 'El periodo de 30 dias para descargar constancias ha finalizado.'], 410);
    }

    $secret = $index['secret'] ?? '';
    $tokenData = verify_token($token, $slug, $secret);
    if (!$tokenData) {
        json_response(['success' => false, 'error' => 'Enlace de descarga invalido o caducado. Vuelva a consultar con su correo.'], 403);
    }

    $email = $tokenData['e'];
    $participante = $index['participantes'][$email] ?? null;
    if (!$participante) {
        json_response(['success' => false, 'error' => 'Participante no encontrado.'], 404);
    }

    $pdfFile = $DATA_ROOT . '/' . $slug . '/pdfs/' . basename($participante['pdf_interno'] ?? '');
    if (!is_file($pdfFile)) {
        json_response(['success' => false, 'error' => 'Archivo PDF no disponible en el servidor.'], 404);
    }

    // Registrar descarga en log interno protegido
    $logLine = sprintf(
        "[%s] IP=%s | EVENTO=%s | MODE=%s | CORREO=%s | NOMBRE=%s\n",
        date('Y-m-d H:i:s'),
        $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        $slug,
        $mode,
        $email,
        $participante['nombre'] ?? ''
    );
    @file_put_contents($DATA_ROOT . '/' . $slug . '/descargas.txt', $logLine, FILE_APPEND | LOCK_EX);

    $downloadName = $participante['nombre_descarga'] ?? 'Constancia_RedHTLV.pdf';
    $downloadName = preg_replace('/[^A-Za-z0-9_.-]/', '_', $downloadName);

    header('Content-Type: application/pdf');
    header('Content-Disposition: ' . $mode . '; filename="' . $downloadName . '"');
    header('Content-Length: ' . filesize($pdfFile));
    header('Cache-Control: private, max-age=0, must-revalidate');
    header('Pragma: public');
    readfile($pdfFile);
    exit;
}

// ============================================================================
// 3. CONSULTAR POR CORREO ELECTRONICO (POST)
// ============================================================================
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawBody = file_get_contents('php://input');
    $body = json_decode($rawBody, true);
    if (!is_array($body)) {
        $body = $_POST;
    }

    $slug = sanitize_slug($body['evento'] ?? '');
    $emailRaw = trim($body['email'] ?? '');
    $emailLower = function_exists('mb_strtolower') ? mb_strtolower($emailRaw, 'UTF-8') : strtolower($emailRaw);
    $emailNorm = normalize_email($emailRaw);

    if ($slug === '' || $emailLower === '') {
        json_response([
            'success' => false,
            'error' => 'Debe seleccionar una actividad e ingresar su correo electronico.',
        ], 400);
    }

    $index = load_event_index($DATA_ROOT, $slug);
    if (!$index) {
        json_response([
            'success' => false,
            'error' => 'No se encontro la actividad solicitada.',
        ], 404);
    }

    $evento = $index['evento'] ?? [];
    if (!is_event_active($evento)) {
        json_response([
            'success' => true,
            'found' => false,
            'expired' => true,
            'evento' => [
                'slug' => $evento['slug'] ?? $slug,
                'titulo_es' => $evento['titulo_es'] ?? '',
                'titulo_en' => $evento['titulo_en'] ?? '',
                'expira_en' => $evento['expira_en'] ?? '',
            ],
            'message' => 'El plazo de disponibilidad de 1 mes para esta constancia ha finalizado.',
        ]);
    }

    $emailMatched = $emailLower;
    $participante = $index['participantes'][$emailLower] ?? null;
    if (!$participante && $emailNorm !== $emailLower) {
        $participante = $index['participantes'][$emailNorm] ?? null;
        if ($participante) {
            $emailMatched = $emailNorm;
        }
    }

    if (!$participante) {
        $pendiente = $index['pendientes_nombre_incompleto'][$emailLower]
            ?? $index['pendientes_nombre_incompleto'][$emailNorm]
            ?? null;
        if ($pendiente) {
            json_response([
                'success' => true,
                'found' => false,
                'expired' => false,
                'incompleteName' => true,
                'nombreRegistrado' => $pendiente['nombre_registrado'] ?? '',
                'message' => 'Tu asistencia fue registrada, pero no se pudo emitir la constancia porque tu nombre figuraba incompleto en la sala.',
            ]);
        }

        json_response([
            'success' => true,
            'found' => false,
            'expired' => false,
            'incompleteName' => false,
            'message' => 'No se encontro ninguna constancia asociada a este correo electronico.',
        ]);
    }

    $pdfPath = $DATA_ROOT . '/' . $slug . '/pdfs/' . basename($participante['pdf_interno'] ?? '');
    if (!is_file($pdfPath)) {
        json_response([
            'success' => true,
            'found' => false,
            'expired' => false,
            'message' => 'Tu registro existe pero el PDF aun no se encuentra cargado.',
        ]);
    }

    // Token valido por 1 hora para descarga/vista previa
    $token = make_token($slug, $emailMatched, time() + 3600, $index['secret'] ?? '');

    json_response([
        'success' => true,
        'found' => true,
        'expired' => false,
        'participante' => [
            'nombre' => $participante['nombre'] ?? '',
            'correo' => $emailMatched,
            'nombre_descarga' => $participante['nombre_descarga'] ?? 'Constancia_RedHTLV.pdf',
        ],
        'evento' => [
            'slug' => $evento['slug'] ?? $slug,
            'titulo_es' => $evento['titulo_es'] ?? '',
            'titulo_en' => $evento['titulo_en'] ?? '',
            'fecha_evento' => $evento['fecha_evento'] ?? '',
            'expira_en' => $evento['expira_en'] ?? '',
        ],
        'token' => $token,
    ]);
}

json_response(['success' => false, 'error' => 'Metodo o accion no soportada.'], 405);
?>
