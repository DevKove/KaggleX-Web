<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(405, ['ok' => false, 'message' => 'Método não permitido.']);
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = array_filter(array_map('trim', explode(',', getenv('KAGGLEPILOT_ALLOWED_ORIGINS') ?: '')));
if ($origin !== '' && !in_array($origin, $allowedOrigins, true)) respond(403, ['ok' => false, 'message' => 'Origem não autorizada.']);
if ($origin !== '') { header('Access-Control-Allow-Origin: ' . $origin); header('Vary: Origin'); }
if (($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD'] ?? '') !== '') respond(204, []);
$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (!preg_match('/^Bearer\s+(KGAT[A-Za-z0-9._-]{20,})$/', $auth, $matches)) respond(401, ['ok' => false, 'message' => 'Token Kaggle ausente ou inválido.']);
$body = json_decode(file_get_contents('php://input') ?: '', true);
$url = is_array($body) ? (string)($body['url'] ?? '') : '';
$parts = parse_url($url);
if (($parts['scheme'] ?? '') !== 'https' || !in_array(strtolower($parts['host'] ?? ''), ['kaggle.com', 'www.kaggle.com'], true)) respond(400, ['ok' => false, 'message' => 'Informe uma URL HTTPS oficial do Kaggle.']);
$segments = array_values(array_filter(explode('/', trim($parts['path'] ?? '', '/'))));
$kind = ''; $ref = ''; $apiPath = '';
if (in_array($segments[0] ?? '', ['competitions', 'c'], true) && !empty($segments[1]) && preg_match('/^[a-z0-9-]+$/i', $segments[1])) {
    $kind = 'competition'; $ref = $segments[1];
    $apiPath = '/competitions/data/list/' . rawurlencode($ref);
} elseif (($segments[0] ?? '') === 'datasets' && !empty($segments[1]) && !empty($segments[2]) && preg_match('/^[a-z0-9-]+$/i', $segments[1]) && preg_match('/^[a-z0-9-]+$/i', $segments[2])) {
    $kind = 'dataset'; $ref = $segments[1] . '/' . $segments[2];
    $apiPath = '/datasets/list/' . rawurlencode($segments[1]) . '/' . rawurlencode($segments[2]);
} else {
    respond(422, ['ok' => false, 'message' => 'A consulta autenticada está habilitada para competições e datasets. Notebooks e benchmarks são identificados, mas ainda não consultados por este endpoint.']);
}
$ch = curl_init('https://www.kaggle.com/api/v1' . $apiPath);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 25, CURLOPT_HTTPHEADER => ['Accept: application/json', 'Authorization: Bearer ' . $matches[1]],
]);
$response = curl_exec($ch); $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); $curlError = curl_error($ch); curl_close($ch);
if ($response === false) respond(502, ['ok' => false, 'message' => 'Falha de comunicação com o Kaggle: ' . $curlError]);
if ($status < 200 || $status >= 300) respond($status === 401 || $status === 403 ? 401 : 502, ['ok' => false, 'message' => $status === 401 || $status === 403 ? 'Kaggle recusou o token ou a permissão. Verifique a credencial e as regras do recurso.' : 'Kaggle respondeu HTTP ' . $status . '.']);
$data = json_decode($response, true);
if (!is_array($data)) respond(502, ['ok' => false, 'message' => 'Resposta inesperada da API Kaggle.']);
$items = $data['files'] ?? $data;
if (isset($items['files']) && is_array($items['files'])) $items = $items['files'];
$files = [];
if (is_array($items)) foreach ($items as $item) {
    if (!is_array($item)) continue;
    $name = (string)($item['name'] ?? $item['fileName'] ?? $item['ref'] ?? '');
    if ($name === '') continue;
    $files[] = ['name' => $name, 'size' => isset($item['totalBytes']) ? (int)$item['totalBytes'] : (isset($item['size']) ? (int)$item['size'] : null)];
}
respond(200, ['ok' => true, 'resource' => ['kind' => $kind, 'ref' => $ref], 'title' => $ref, 'files' => $files]);
