<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const INVALID = 'Please enter a valid Email or a WhatsApp / Phone number so we can reply.';
const FAST = 'Please wait a second and click Send again to confirm your request.';
const UNAVAILABLE = 'We could not submit the request directly right now. Use the prefilled email (sales@klarvac.com), WhatsApp (+86 175 0399 6333), or Copy button below.';
const LIMITED = 'Too many submissions from this connection. Please wait a few minutes or contact sales@klarvac.com or WhatsApp +86 175 0399 6333.';
const SENT = 'Inquiry sent. Our engineering desk has received your request and will reply within 24–48 hours.';
const WINDOW = 300;
const MAX_SUBMISSIONS = 5;

function respond(int $status, string $message, array $extra = []): void
{
    http_response_code($status);
    $ok = $status === 200;
    echo json_encode(['ok' => $ok, ($ok ? 'message' : 'error') => $message] + $extra, JSON_UNESCAPED_UNICODE);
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
    if ($raw === '') {
        respond(422, INVALID);
    }
    if ($raw === false || strlen($raw) > 32768 || !is_object($data = json_decode($raw, false, 4))) {
        respond(400, INVALID);
    }
    $input = (array) $data;
} elseif (in_array($type, ['', 'application/x-www-form-urlencoded', 'multipart/form-data'], true)) {
    $input = $_POST;
} else {
    respond(400, INVALID);
}

$limits = ['name' => 160, 'email' => 160, 'whatsapp' => 160, 'message' => 1200,
    'page_url' => 2048, 'page_lang' => 16, 'inferred_product' => 160];
$nowMs = (int) floor(microtime(true) * 1000);
$loaded = $input['form_loaded_at'] ?? null;
$validTime = (is_string($loaded) || is_int($loaded)) && preg_match('/\A[1-9][0-9]{12}\z/', (string) $loaded);
$elapsed = $validTime ? $nowMs - (int) $loaded : null;
$flag = null;
if (array_key_exists('website', $input) && $input['website'] !== '') {
    // Keep even malformed bot submissions out of the notification path.
    $flag = 'honeypot';
} else {
    if (array_diff_key($input, $limits, ['form_loaded_at' => true, 'website' => true])) {
        respond(400, INVALID);
    }
    $fields = [];
    foreach ($limits as $key => $limit) {
        $value = array_key_exists($key, $input) ? $input[$key] : '';
        if (!is_string($value)) {
            respond(422, INVALID);
        }
        $multiline = $key === 'message';
        if ($multiline) {
            $value = str_replace(["\r\n", "\r"], "\n", $value);
        }
        if (!preg_match('/\A.{0,' . $limit . '}\z/us', $value)
            || ($key === 'inferred_product' && strlen($value) > $limit)
            || preg_match('/[\x00-\x08\x0b-\x1f\x7f-\x9f]/u', $value)
            || (!$multiline && preg_match('/[\n\t\p{Zl}\p{Zp}]|%(?:25)*0[ad]/iu', $value))) {
            respond(422, INVALID);
        }
        $fields[$key] = preg_replace('/^\s+|\s+$/u', '', $value);
    }
    $email = $fields['email'];
    $phone = $fields['whatsapp'];
    if (($email === '' && $phone === '')
        || ($email !== '' && (!filter_var($email, FILTER_VALIDATE_EMAIL)
            || preg_match('/["\[\]\\\\]/', $email)))
        || ($phone !== '' && (!preg_match('~\A\+?[0-9\p{Zs}()./-]+\z~u', $phone)
            || strlen(preg_replace('/[^0-9]/', '', $phone)) < 6))) {
        respond(422, INVALID);
    }
    // Keep only public site paths. Never include credentials, query strings or fragments.
    $url = preg_split('/[?#]/', $fields['page_url'], 2)[0];
    $fields['page_url'] = preg_match('~\Ahttps://klarvac\.com/(?:[a-z0-9-]+/)*\z~', $url)
        ? $url : 'https://klarvac.com/contact/';
    $fields['page_lang'] = 'en';
    $fields['form_loaded_at'] = $loaded;
    if ($elapsed === null || $elapsed < 2000) {
        $flag = 'fast_submit';
    }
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

// RFC 2047 encoded words, each with at most 45 UTF-8 bytes, without splitting a character.
function encodedSubject(string $text): string
{
    $words = [];
    $text = str_replace(["\r", "\n"], '', $text);
    while ($text !== '') {
        $size = min(45, strlen($text));
        while (isset($text[$size]) && (ord($text[$size]) & 0xc0) === 0x80) {
            --$size;
        }
        $words[] = '=?UTF-8?B?' . base64_encode(substr($text, 0, $size)) . '?=';
        $text = substr($text, $size);
    }
    return implode(' ', $words);
}

$mask = umask(0077);
$log = false;
$retry = 0;
try {
    $id = bin2hex(random_bytes(16));
    $received = gmdate('Y-m-d\TH:i:s\Z');
    $record = ['id' => $id, 'received_at' => $received, 'elapsed_ms' => $elapsed];
    // Use the server's client address, never a client-supplied forwarding header.
    $ip = @inet_pton($_SERVER['REMOTE_ADDR'] ?? '') ?: 'unknown';
    foreach (storagePaths() as $dir) {
        if (@is_link($dir) || (!@is_dir($dir) && !@mkdir($dir, 0700) && !@is_dir($dir))
            || !@chmod($dir, 0700)) {
            continue;
        }
        if ($flag === null) {
            $retry = reserve($dir, $ip);
            if ($retry < 0) {
                continue;
            }
            if ($retry > 0) {
                $flag = 'rate_limit';
                $record['retry_after'] = $retry;
            }
        }
        $file = privateFile($dir . ($flag === null ? '/inquiries.jsonl' : '/quarantine.jsonl'));
        if (!$file) {
            continue;
        }
        $payload = $flag === null ? ['fields' => $fields] : ['flag' => $flag, 'fields' => $input];
        if (appendRecord($file, $record + $payload)) {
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
if ($flag !== null) {
    fclose($log);
    if ($flag === 'honeypot') {
        respond(200, SENT);
    }
    if ($flag === 'fast_submit') {
        $reset = $elapsed === null || $elapsed < 0;
        respond(422, FAST, ['code' => $flag] + ($reset ? ['server_time_ms' => $nowMs] : []));
    }
    header('Retry-After: ' . $retry);
    respond(429, LIMITED);
}

$accepted = false;
try {
    $sender = 'KLARVAC Website <no-reply@klarvac.com>';
    $headers = [
        'From' => $sender,
        'Reply-To' => $sender,
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'quoted-printable',
    ];
    $model = $fields['inferred_product'];
    $subject = encodedSubject('[KLARVAC Inquiry] ' . ($model !== '' ? $model : 'General')
        . ' — ' . ($email !== '' ? $email : $phone));
    $missing = '(not provided)';
    $lines = [
        'Note: Reply directly to Buyer Email or WhatsApp below (do not reply to no-reply@klarvac.com).',
        '',
        'Buyer Email: ' . ($email !== '' ? $email : $missing),
        'WhatsApp / Phone: ' . ($phone !== '' ? $phone : $missing),
        'Buyer Name: ' . ($fields['name'] !== '' ? $fields['name'] : $missing),
        'Language / Page URL: ' . $fields['page_lang'] . ' | ' . $fields['page_url'],
        'Product / Model (Page Context): ' . ($model !== '' ? $model : 'General (verify with buyer)'),
        'Inquiry ID: ' . $id,
        'Submitted (UTC): ' . $received,
        '',
        'Message:',
        $fields['message'] !== '' ? str_replace("\n", "\r\n", $fields['message']) : '(empty)',
    ];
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
respond(200, SENT);
