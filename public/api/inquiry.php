<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const INVALID = 'Please complete the required fields and enter a valid work email before submitting.';
const UNAVAILABLE = 'We could not submit the request directly right now. Use the prefilled email (sales@klarvac.com), WhatsApp (+86 175 0399 6333), or Copy Summary button below to send your details.';
const LIMITED = 'Too many submissions from this connection. Please wait a few minutes or contact us at sales@klarvac.com or on WhatsApp.';
const WINDOW = 300;
const MAX_SUBMISSIONS = 5;

function respond(int $status, string $message): void
{
    http_response_code($status);
    $ok = $status === 200;
    echo json_encode(['ok' => $ok, ($ok ? 'message' : 'error') => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, 'Method not allowed. Use POST to submit an inquiry.');
}

if (($_SERVER['HTTP_ORIGIN'] ?? 'https://klarvac.com') !== 'https://klarvac.com'
    || ($_SERVER['CONTENT_LENGTH'] ?? 0) > 32768 || $_FILES) {
    respond(400, INVALID);
}
$type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($type === 'application/json') {
    $raw = file_get_contents('php://input', false, null, 0, 32769);
    if ($raw === false || strlen($raw) > 32768 || !is_object($data = json_decode($raw, false, 4))) {
        respond(400, INVALID);
    }
    $input = (array) $data;
} elseif (in_array($type, ['', 'application/x-www-form-urlencoded', 'multipart/form-data'], true)) {
    $input = $_POST;
} else {
    respond(400, INVALID);
}

$labels = [
    'name' => 'Full Name',
    'company' => 'Company & Country',
    'email' => 'Work Email',
    'tel' => 'WhatsApp / Phone',
    'model' => 'Model or Series of Interest',
    'oil' => 'Oil Type & Flow Requirement',
    'power' => 'Site Power Supply (e.g., 380V 50Hz / 480V 60Hz)',
    'details' => 'Project Details',
];
if (array_diff_key($input, $labels, ['website' => true])
    || (array_key_exists('website', $input) && $input['website'] !== '')) {
    respond(400, INVALID);
}

$fields = [];
foreach ($labels as $key => $label) {
    $value = array_key_exists($key, $input) ? $input[$key] : '';
    $multiline = $key === 'details';
    if (!is_string($value)) {
        respond(422, INVALID);
    }
    if ($multiline) {
        $value = str_replace(["\r\n", "\r"], "\n", $value);
    }
    $limit = $multiline ? 1200 : 160;
    if (!preg_match('/\A.{0,' . $limit . '}\z/us', $value)
        || preg_match('/[\x00-\x08\x0b-\x1f\x7f]/', $value)
        || (!$multiline && preg_match('/[\n\t\p{Zl}\p{Zp}\x{85}]/u', $value))) {
        respond(422, INVALID);
    }
    $fields[$key] = preg_replace('/^\s+|\s+$/u', '', $value);
}
// Only this validated address can enter a header. Never interpolate the form into the subject.
$reply = $fields['email'];
if ($fields['name'] === '' || $fields['company'] === '' || $fields['oil'] === ''
    || !filter_var($reply, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]|%(?:25)*0[ad]/i', $reply)) {
    respond(422, INVALID);
}

function privateFile(string $path)
{
    if (@is_link($path) || (@file_exists($path) && !@is_file($path))) {
        return false;
    }
    $file = @fopen($path, 'c+b');
    if ($file && !@chmod($path, 0600)) {
        fclose($file);
        return false;
    }
    return $file;
}

// Serialize the entire read/prune/check/update, including simultaneous first requests.
// A positive result is a retry delay. A storage failure must never count as permission.
function reserve(string $dir, string $ip): int
{
    $file = privateFile($dir . '/rates.json');
    if (!$file) {
        return -1;
    }
    try {
        if (!@flock($file, LOCK_EX)) {
            return -1;
        }
        $now = time();
        $raw = stream_get_contents($file);
        $rates = $raw === '' ? [] : json_decode($raw, true);
        if (!is_array($rates)) {
            return -1;
        }
        foreach ($rates as $key => $times) {
            $rates[$key] = array_values(array_filter($times, static function ($t) use ($now) {
                return $t > $now - WINDOW;
            }));
            if (!$rates[$key]) {
                unset($rates[$key]);
            }
        }
        $key = hash('sha256', $ip);
        if (count($rates[$key] ?? []) >= MAX_SUBMISSIONS) {
            return max(1, $rates[$key][0] + WINDOW - $now);
        }
        $rates[$key][] = $now;
        $data = json_encode($rates);
        return rewind($file) && @fwrite($file, $data) === strlen($data)
            && @ftruncate($file, strlen($data)) && @fflush($file) ? 0 : -1;
    } finally {
        fclose($file);
    }
}

function appendRecord($file, array $record): bool
{
    $line = json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($line === false || !@flock($file, LOCK_EX)) {
        return false;
    }
    try {
        if (fseek($file, 0, SEEK_END) !== 0 || ($start = ftell($file)) === false) {
            return false;
        }
        $line .= "\n";
        if (@fwrite($file, $line) === strlen($line) && @fflush($file)
            && (!function_exists('fsync') || @fsync($file))) {
            return true;
        }
        @ftruncate($file, $start);
        return false;
    } finally {
        flock($file, LOCK_UN);
    }
}

function storagePaths(): Generator
{
    $root = @realpath(($_SERVER['DOCUMENT_ROOT'] ?? '') ?: dirname(__DIR__));
    if ($root && dirname($root) !== $root && basename($root) !== 'klarvac-inquiries') {
        yield dirname($root) . '/klarvac-inquiries';
    }
    $private = __DIR__ . '/_private';
    $rules = @file_get_contents($private . '/.htaccess');
    if ($rules && strpos($rules, 'Require all denied') !== false && strpos($rules, 'Deny from all') !== false) {
        yield $private;
    }
}

$mask = umask(0077);
$log = false;
try {
    $id = bin2hex(random_bytes(16));
    $record = ['id' => $id, 'received_at' => gmdate('c'), 'fields' => $fields];
    // Use the server's client address, never a client-supplied forwarding header.
    $ip = @inet_pton($_SERVER['REMOTE_ADDR'] ?? '') ?: 'unknown';
    foreach (storagePaths() as $dir) {
        if (@is_link($dir) || (!@is_dir($dir) && !@mkdir($dir, 0700) && !@is_dir($dir))
            || !@chmod($dir, 0700)) {
            continue;
        }
        $file = privateFile($dir . '/inquiries.jsonl');
        if (!$file) {
            continue;
        }
        $retry = reserve($dir, $ip);
        if ($retry > 0) {
            header('Retry-After: ' . $retry);
            respond(429, LIMITED);
        }
        if ($retry === 0 && appendRecord($file, $record)) {
            $log = $file;
            break;
        }
        fclose($file);
    }
} catch (Throwable $error) {
    $log = false;
} finally {
    umask($mask);
}
if (!$log) {
    respond(500, UNAVAILABLE);
}

$accepted = false;
try {
    $headers = [
        'From' => 'KLARVAC Website <no-reply@klarvac.com>',
        'Reply-To' => str_replace(["\r", "\n"], '', $reply),
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'quoted-printable',
    ];
    $subject = '=?UTF-8?B?' . base64_encode('KLARVAC | Send Sizing Request') . '?=';
    $lines = [];
    foreach ($labels as $key => $label) {
        $lines[] = $label . ': ' . str_replace("\n", "\r\n", $fields[$key]);
    }
    $body = quoted_printable_encode(implode("\r\n", $lines));
    $accepted = function_exists('mail') && @mail('sales@klarvac.com', $subject, $body, $headers);
} catch (Throwable $error) {
    $accepted = false;
}
// The full inquiry is already durable. Record the transport result separately by ID.
if (!appendRecord($log, ['id' => $id, 'mail_accepted' => $accepted])) {
    error_log('KLARVAC id=' . $id . ' mail_accepted=' . ($accepted ? 'true' : 'false'));
}
fclose($log);
respond(200, 'Inquiry sent. Our engineering desk has received your sizing request and will reply within 24–48 hours. You can also reach us on WhatsApp or copy the summary below.');
