<?php
/**
 * WP REST API Backend untuk Portal Digital Madrasah MDTA (Namespace: mdta/v1)
 * Menggunakan global $wpdb ($wpdb->prepare, $wpdb->insert, $wpdb->update, $wpdb->delete).
 *
 * @package Portal_Madrasah
 */

if (!defined('ABSPATH')) {
    exit;
}

define('MDTA_REST_NAMESPACE', 'mdta/v1');

add_action('rest_api_init', 'mdta_register_rest_routes');

/**
 * Mendaftarkan seluruh endpoint REST API di bawah namespace mdta/v1.
 *
 * @return void
 */
function mdta_register_rest_routes() {
    register_rest_route(MDTA_REST_NAMESPACE, '/ping', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_ping',
        'permission_callback' => '__return_true',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/login', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_login',
        'permission_callback' => '__return_true',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/sync-version', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_sync_version',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/bootstrap', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_bootstrap',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/dashboard', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_dashboard',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/rekap-kepsek', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_rekap_kepsek',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/rekap-bulanan', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_rekap_bulanan',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/monitoring-guru', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_monitoring_guru',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/users', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_get_users',
        'permission_callback' => 'mdta_rest_admin_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/user', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_save_user',
        'permission_callback' => 'mdta_rest_admin_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/profil-guru', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_update_profil_guru',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/kelas', array(
        array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => 'mdta_rest_get_kelas',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
        array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => 'mdta_rest_save_kelas',
            'permission_callback' => 'mdta_rest_admin_check',
        ),
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/kelas-mapping', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_save_kelas_mapping',
        'permission_callback' => 'mdta_rest_admin_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/kelas-santri', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_save_kelas_santri',
        'permission_callback' => 'mdta_rest_admin_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/santri-bulk-move', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_bulk_move_santri',
        'permission_callback' => 'mdta_rest_admin_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/santri', array(
        array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => 'mdta_rest_get_santri',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
        array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => 'mdta_rest_save_santri',
            'permission_callback' => 'mdta_rest_admin_check',
        ),
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/presensi', array(
        array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => 'mdta_rest_get_presensi',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
        array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => 'mdta_rest_save_presensi',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/presensi-clear', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_clear_presensi_harian',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/absensi-guru', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_save_absensi_guru',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/absensi-guru-verifikasi', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_verifikasi_absensi_guru',
        'permission_callback' => 'mdta_rest_admin_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/nilai-uas', array(
        array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => 'mdta_rest_get_nilai_uas',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
        array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => 'mdta_rest_save_nilai_uas',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/nilai-raport', array(
        array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => 'mdta_rest_get_nilai_raport',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
        array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => 'mdta_rest_save_nilai_raport',
            'permission_callback' => 'mdta_rest_auth_check',
        ),
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/dokumen', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_get_dokumen',
        'permission_callback' => 'mdta_rest_admin_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/upload-media', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_upload_media',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/import-nilai-ai', array(
        'methods'             => WP_REST_Server::CREATABLE,
        'callback'            => 'mdta_rest_import_nilai_ai',
        'permission_callback' => 'mdta_rest_auth_check',
    ));

    register_rest_route(MDTA_REST_NAMESPACE, '/log-setoran', array(
        'methods'             => WP_REST_Server::READABLE,
        'callback'            => 'mdta_rest_get_log_setoran',
        'permission_callback' => 'mdta_rest_auth_check',
    ));
}

/* ============================================================================
 * RESPONSE & ERROR HELPERS
 * ============================================================================ */

function mdta_rest_ok($data, $message = '', $status = 200) {
    return new WP_REST_Response(array(
        'success'   => true,
        'message'   => $message,
        'data'      => $data,
        'timestamp' => gmdate('c'),
    ), $status);
}

function mdta_rest_err($code, $message, $status = 400) {
    return new WP_Error($code, $message, array('status' => $status));
}

/* ============================================================================
 * TIMEZONE WIB, SANITASI & NORMALIZER HELPERS
 * ============================================================================ */

function mdta_wib_now() {
    return new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta'));
}

function mdta_wib_today() {
    return mdta_wib_now()->format('Y-m-d');
}

function mdta_wib_time() {
    return mdta_wib_now()->format('H:i:s');
}

function mdta_normalize_iso_date($raw) {
    $s = trim((string) $raw);
    if ($s === '' || $s === '0000-00-00') {
        return '';
    }
    if (preg_match('/^(\d{4})-(\d{2})-(\d{2})/', $s, $m)) {
        return $m[1] . '-' . $m[2] . '-' . $m[3];
    }
    $ts = strtotime($s);
    if ($ts !== false) {
        $dt = (new DateTimeImmutable('@' . $ts))->setTimezone(new DateTimeZone('Asia/Jakarta'));
        return $dt->format('Y-m-d');
    }
    return '';
}

function mdta_normalize_time_hhmm($raw) {
    $s = trim((string) $raw);
    if ($s === '') {
        return '';
    }
    if (preg_match('/^(\d{1,2})[:.](\d{2})(?::\d{2})?$/', $s, $m)) {
        $hh = (int) $m[1];
        $mm = (int) $m[2];
        if ($hh >= 0 && $hh <= 23 && $mm >= 0 && $mm <= 59) {
            return sprintf('%02d:%02d', $hh, $mm);
        }
    }
    return '';
}

function mdta_parse_num($val, $fallback = 0.0) {
    if (is_numeric($val)) {
        return is_finite((float) $val) ? (float) $val : $fallback;
    }
    if ($val === null || $val === '') {
        return $fallback;
    }
    $clean = str_replace(array('%', ',', ' '), array('', '.', ''), trim((string) $val));
    return is_numeric($clean) ? (float) $clean : $fallback;
}

function mdta_parse_kelas_ampu($raw) {
    $list = is_array($raw) ? $raw : preg_split('/[;,]/', (string) $raw);
    $seen = array();
    $out  = array();
    foreach ((array) $list as $item) {
        $clean = trim((string) $item);
        if ($clean === '') {
            continue;
        }
        $key = strtolower($clean);
        if (!isset($seen[$key])) {
            $seen[$key] = true;
            $out[]      = $clean;
        }
    }
    return $out;
}

function mdta_format_kelas_ampu($raw) {
    return implode(', ', mdta_parse_kelas_ampu($raw));
}

function mdta_is_kelas_allowed($kelas_val, $allowed_list) {
    $targets = array_filter(array_map('strtolower', mdta_parse_kelas_ampu($kelas_val)));
    if (empty($targets) || !is_array($allowed_list) || empty($allowed_list)) {
        return false;
    }
    $allowed_norm = array_map('strtolower', array_map('trim', $allowed_list));
    foreach ($targets as $t) {
        if (in_array($t, $allowed_norm, true)) {
            return true;
        }
    }
    return false;
}

function mdta_normalize_kategori_program($raw, $fallback_kelas = '') {
    $s = strtolower(trim((string) $raw));
    if ($s === 'tahfidz' || $s === 'tahfiz') {
        return 'Tahfidz';
    }
    if ($s === 'tarikh') {
        return 'Tarikh';
    }
    if ($s === 'wustho' || $s === 'wusto') {
        return 'Wustho';
    }
    if ($s === 'diniyyah' || $s === 'diniyah') {
        return 'Diniyyah';
    }
    $k = strtolower(trim((string) $fallback_kelas));
    if (preg_match('/tahfi[dz]/i', $k)) {
        return 'Tahfidz';
    }
    if (preg_match('/tarikh/i', $k)) {
        return 'Tarikh';
    }
    if (preg_match('/wusth?o/i', $k)) {
        return 'Wustho';
    }
    return 'Diniyyah';
}

function mdta_default_hari_mengajar($kat) {
    return mdta_normalize_kategori_program($kat) === 'Wustho'
        ? 'Sen,Sel,Rab,Kam,Jum,Sab,Min'
        : 'Sen,Sel,Rab,Kam,Jum';
}

function mdta_normalize_hari_mengajar($raw, $kat = 'Diniyyah') {
    $order  = array('Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min');
    $list   = is_array($raw) ? $raw : preg_split('/[,;|]+/', (string) $raw);
    $picked = array();

    $map_tok = function ($tok) {
        $c = preg_replace('/[^a-z]/', '', strtolower(trim((string) $tok)));
        if ($c === '') {
            return '';
        }
        if (strpos($c, 'sen') === 0) return 'Sen';
        if (strpos($c, 'sel') === 0) return 'Sel';
        if (strpos($c, 'rab') === 0) return 'Rab';
        if (strpos($c, 'kam') === 0) return 'Kam';
        if (strpos($c, 'jum') === 0) return 'Jum';
        if (strpos($c, 'sab') === 0) return 'Sab';
        if (strpos($c, 'min') === 0 || strpos($c, 'ahad') === 0) return 'Min';
        return '';
    };

    foreach ((array) $list as $item) {
        $part = trim((string) $item);
        if ($part === '') {
            continue;
        }
        $mapped = $map_tok($part);
        if ($mapped !== '') {
            $picked[$mapped] = true;
        }
    }

    $ordered = array();
    foreach ($order as $d) {
        if (!empty($picked[$d])) {
            $ordered[] = $d;
        }
    }

    return !empty($ordered) ? implode(',', $ordered) : mdta_default_hari_mengajar($kat);
}

function mdta_compute_raport_grade($score) {
    $s = (float) $score;
    if ($s >= 90) return array('grade' => 'A', 'keterangan' => 'Sangat Baik');
    if ($s >= 80) return array('grade' => 'B', 'keterangan' => 'Baik');
    if ($s >= 70) return array('grade' => 'C', 'keterangan' => 'Cukup');
    return array('grade' => 'D', 'keterangan' => 'Kurang');
}

function mdta_get_sync_version() {
    $ts = get_option('mdta_last_sync_ts', '');
    if ($ts === '' || $ts === false) {
        $ts = (string) round(microtime(true) * 1000);
        update_option('mdta_last_sync_ts', $ts, false);
    }
    return (string) $ts;
}

function mdta_bump_sync_version() {
    $prev = (float) get_option('mdta_last_sync_ts', 0);
    $now  = floor(microtime(true) * 1000);
    $next = (string) ($now <= $prev ? $prev + 1 : $now);
    update_option('mdta_last_sync_ts', $next, false);
    return $next;
}

function mdta_next_seq_id($table, $col, $prefix, $pad = 3) {
    global $wpdb;
    $vals = $wpdb->get_col("SELECT {$col} FROM {$table}");
    $max  = 0;
    $pat  = '/^' . preg_quote($prefix, '/') . '(\d+)$/i';
    foreach ((array) $vals as $v) {
        if (preg_match($pat, trim((string) $v), $m)) {
            $num = (int) $m[1];
            if ($num > $max) {
                $max = $num;
            }
        }
    }
    $next = $max + 1;
    $cand = $prefix . str_pad((string) $next, $pad, '0', STR_PAD_LEFT);
    $used = array_flip(array_map('strval', (array) $vals));
    while (isset($used[$cand])) {
        $next++;
        $cand = $prefix . str_pad((string) $next, $pad, '0', STR_PAD_LEFT);
    }
    return $cand;
}

function mdta_get_kelas_kategori_map() {
    global $wpdb;
    $tables = mdta_get_table_names();
    $rows   = $wpdb->get_results("SELECT nama_kelas, kategori_program FROM {$tables['kelas']}", ARRAY_A);
    $map    = array();
    foreach ((array) $rows as $r) {
        $k = strtolower(trim((string) ($r['nama_kelas'] ?? '')));
        if ($k !== '') {
            $map[$k] = mdta_normalize_kategori_program($r['kategori_program'] ?? '', $r['nama_kelas'] ?? '');
        }
    }
    return $map;
}

function mdta_resolve_kategori_program($kelas_name, $explicit = '') {
    $clean = trim((string) $explicit);
    if ($clean !== '') {
        return mdta_normalize_kategori_program($clean, $kelas_name);
    }
    $map = mdta_get_kelas_kategori_map();
    $key = strtolower(trim((string) $kelas_name));
    if ($key !== '' && isset($map[$key])) {
        return $map[$key];
    }
    return mdta_normalize_kategori_program('', $kelas_name);
}

/* ============================================================================
 * TOKEN HMAC-SHA256 & OTENTIKASI PORTAL
 * ============================================================================ */

function mdta_base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function mdta_base64url_decode($data) {
    $pad = strlen($data) % 4;
    if ($pad > 0) {
        $data .= str_repeat('=', 4 - $pad);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function mdta_issue_token($user) {
    $secret = function_exists('wp_salt') ? wp_salt('auth') : AUTH_KEY;
    $claims = array(
        'id_user'  => (string) ($user['id_user'] ?? ''),
        'username' => (string) ($user['username'] ?? ''),
        'role'     => strtolower((string) ($user['role'] ?? 'guru')),
        'exp'      => time() + (7 * DAY_IN_SECONDS),
    );
    $payload_b64 = mdta_base64url_encode(wp_json_encode($claims));
    $sig         = mdta_base64url_encode(hash_hmac('sha256', $payload_b64, $secret, true));
    return $payload_b64 . '.' . $sig;
}

function mdta_verify_token($token) {
    $token = trim((string) $token);
    if ($token === '' || strpos($token, '.') === false) {
        return null;
    }
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2) {
        return null;
    }
    $secret   = function_exists('wp_salt') ? wp_salt('auth') : AUTH_KEY;
    $expected = mdta_base64url_encode(hash_hmac('sha256', $parts[0], $secret, true));
    if (!hash_equals($expected, $parts[1])) {
        return null;
    }
    $json = mdta_base64url_decode($parts[0]);
    if ($json === false) {
        return null;
    }
    $claims = json_decode($json, true);
    if (!is_array($claims) || empty($claims['id_user'])) {
        return null;
    }
    if (!empty($claims['exp']) && time() > (int) $claims['exp']) {
        return null;
    }
    return $claims;
}

function mdta_format_user_row($row, $include_kelas_list = true) {
    $kelas_list = mdta_parse_kelas_ampu($row['kelas_ampu'] ?? '');
    $out = array(
        'id_user'             => (string) ($row['id_user'] ?? ''),
        'username'            => (string) ($row['username'] ?? ''),
        'nama_lengkap'        => (string) ($row['nama_lengkap'] ?? ''),
        'role'                => strtolower((string) ($row['role'] ?? 'guru')),
        'status_aktif'        => strtolower((string) ($row['status_aktif'] ?? 'aktif')),
        'kelas_ampu'          => $include_kelas_list ? $kelas_list : implode(', ', $kelas_list),
        'kelas_ampu_text'     => implode(', ', $kelas_list),
        'no_wa'               => (string) ($row['no_wa'] ?? ''),
        'alamat'              => (string) ($row['alamat'] ?? ''),
        'pendidikan_terakhir' => (string) ($row['pendidikan_terakhir'] ?? ''),
        'bidang_ajar'         => (string) ($row['bidang_ajar'] ?? ''),
        'bio'                 => (string) ($row['bio'] ?? ''),
        'foto_url'            => (string) ($row['foto_url'] ?? ''),
        'created_at'          => mdta_normalize_iso_date($row['created_at'] ?? ''),
    );
    return $out;
}

function mdta_rest_auth_check(WP_REST_Request $req) {
    global $wpdb;
    $tables = mdta_get_table_names();
    $token  = (string) $req->get_header('X-MDTA-Token');

    if ($token === '') {
        $auth_hdr = (string) $req->get_header('Authorization');
        if (stripos($auth_hdr, 'Bearer ') === 0) {
            $token = trim(substr($auth_hdr, 7));
        }
    }

    if ($token !== '') {
        $claims = mdta_verify_token($token);
        if (!$claims) {
            return mdta_rest_err('mdta_unauthorized', 'Token sesi tidak valid atau sudah kedaluwarsa.', 401);
        }
        $user = $wpdb->get_row(
            $wpdb->prepare("SELECT * FROM {$tables['users']} WHERE id_user = %s LIMIT 1", $claims['id_user']),
            ARRAY_A
        );
        if (!$user) {
            return mdta_rest_err('mdta_unauthorized', 'Akun pengguna tidak ditemukan.', 401);
        }
        if (strtolower((string) $user['status_aktif']) !== 'aktif') {
            $req->set_param('_mdta_auth_user', mdta_format_user_row($user));
            return mdta_rest_err('mdta_inactive', 'Akun Anda sudah dinonaktifkan oleh Administrator.', 403);
        }
        $req->set_param('_mdta_auth_user', mdta_format_user_row($user));
        return true;
    }

    if (function_exists('current_user_can') && current_user_can('manage_options')) {
        $wp_user = wp_get_current_user();
        $req->set_param('_mdta_auth_user', array(
            'id_user'      => 'WP-' . (int) $wp_user->ID,
            'username'     => (string) $wp_user->user_login,
            'nama_lengkap' => (string) ($wp_user->display_name ?: $wp_user->user_login),
            'role'         => 'admin',
            'status_aktif' => 'aktif',
            'kelas_ampu'   => array(),
            'foto_url'     => '',
        ));
        return true;
    }

    return mdta_rest_err('mdta_unauthorized', 'Silakan login terlebih dahulu untuk mengakses endpoint ini.', 401);
}

function mdta_rest_admin_check(WP_REST_Request $req) {
    $auth = mdta_rest_auth_check($req);
    if (is_wp_error($auth)) {
        return $auth;
    }
    $user = $req->get_param('_mdta_auth_user');
    if (strtolower((string) ($user['role'] ?? '')) === 'admin') {
        return true;
    }
    if (function_exists('current_user_can') && current_user_can('manage_options')) {
        return true;
    }
    return mdta_rest_err('mdta_forbidden', 'Akses ditolak: hanya Administrator yang diizinkan.', 403);
}

function mdta_get_guru_scope(WP_REST_Request $req) {
    $user = $req->get_param('_mdta_auth_user');
    if (!is_array($user)) {
        return array('is_guru' => false, 'user' => null, 'id_user' => '', 'username' => '', 'kelas_ampu' => array());
    }
    if (strtolower((string) ($user['role'] ?? '')) === 'admin') {
        return array(
            'is_guru'    => false,
            'user'       => $user,
            'id_user'    => (string) $user['id_user'],
            'username'   => (string) $user['username'],
            'kelas_ampu' => array(),
        );
    }
    return array(
        'is_guru'    => true,
        'user'       => $user,
        'id_user'    => (string) $user['id_user'],
        'username'   => (string) $user['username'],
        'kelas_ampu' => mdta_parse_kelas_ampu($user['kelas_ampu'] ?? array()),
    );
}

/* ============================================================================
 * ENDPOINT HANDLERS: HEALTH & AUTH
 * ============================================================================ */

function mdta_rest_ping() {
    return mdta_rest_ok(array(
        'status'  => 'online',
        'backend' => 'WordPress REST API + MySQL',
        'version' => defined('MDTA_THEME_VERSION') ? MDTA_THEME_VERSION : '1.0.0',
    ), 'API Sistem MDTA (WordPress & MySQL) aktif dan siap digunakan.');
}

function mdta_rest_sync_version() {
    $ts = mdta_get_sync_version();
    return mdta_rest_ok(array('ts' => $ts, 'last_sync_ts' => $ts), 'OK');
}

function mdta_rest_login(WP_REST_Request $req) {
    global $wpdb;
    $tables   = mdta_get_table_names();
    $params   = (array) $req->get_json_params();
    $username = trim((string) ($params['username'] ?? $req->get_param('username') ?? ''));
    $password = (string) ($params['password'] ?? $req->get_param('password') ?? '');

    if ($username === '' || $password === '') {
        return mdta_rest_err('mdta_missing_credentials', 'Username dan kata sandi wajib diisi.', 400);
    }

    $user = $wpdb->get_row(
        $wpdb->prepare("SELECT * FROM {$tables['users']} WHERE LOWER(username) = LOWER(%s) LIMIT 1", $username),
        ARRAY_A
    );
    if (!$user) {
        return mdta_rest_err('mdta_invalid_login', 'Username atau kata sandi salah.', 401);
    }

    $stored_hash = (string) ($user['password_hash'] ?? '');
    $verified    = false;
    if ($stored_hash !== '' && password_verify($password, $stored_hash)) {
        $verified = true;
    } elseif ($stored_hash !== '' && hash_equals($stored_hash, $password)) {
        // Fallback kompatibel untuk migrasi plaintext demo -> langsung upgrade hash
        $verified = true;
        $wpdb->update(
            $tables['users'],
            array('password_hash' => password_hash($password, PASSWORD_DEFAULT)),
            array('id_user' => $user['id_user']),
            array('%s'),
            array('%s')
        );
    }

    if (!$verified) {
        return mdta_rest_err('mdta_invalid_login', 'Username atau kata sandi salah.', 401);
    }

    if (strtolower((string) ($user['status_aktif'] ?? 'aktif')) !== 'aktif') {
        return mdta_rest_err('mdta_inactive_account', 'Akun Anda sedang nonaktif. Hubungi Administrator.', 403);
    }

    $formatted_user = mdta_format_user_row($user);
    $token          = mdta_issue_token($formatted_user);

    return mdta_rest_ok(array(
        'token' => $token,
        'user'  => $formatted_user,
    ), 'Login berhasil.');
}

/* ============================================================================
 * DATA READ HELPERS (SCOPED)
 * ============================================================================ */

function mdta_fetch_users_list() {
    global $wpdb;
    $tables = mdta_get_table_names();
    $rows   = $wpdb->get_results("SELECT * FROM {$tables['users']} ORDER BY id ASC", ARRAY_A);
    return array_map('mdta_format_user_row', (array) $rows);
}

function mdta_fetch_kelas_list($scope = null) {
    global $wpdb;
    $tables = mdta_get_table_names();
    $rows   = $wpdb->get_results("SELECT * FROM {$tables['kelas']} ORDER BY nama_kelas ASC", ARRAY_A);
    $out    = array();
    foreach ((array) $rows as $k) {
        $nama = trim((string) ($k['nama_kelas'] ?? ''));
        if ($nama === '') {
            continue;
        }
        if ($scope && !empty($scope['is_guru']) && !mdta_is_kelas_allowed($nama, $scope['kelas_ampu'])) {
            continue;
        }
        $kat = mdta_normalize_kategori_program($k['kategori_program'] ?? '', $nama);
        $jm  = mdta_normalize_time_hhmm($k['jam_mulai'] ?? '');
        $js  = mdta_normalize_time_hhmm($k['jam_selesai'] ?? '');
        $ov  = (string) ($k['override_status'] ?? 'Normal');
        $out[] = array(
            'id_kelas'             => (string) ($k['id_kelas'] ?? ''),
            'nama_kelas'           => $nama,
            'kategori_program'     => $kat,
            'tingkat'              => (string) ($k['tingkat'] ?? ''),
            'keterangan'           => (string) ($k['keterangan'] ?? ''),
            'status'               => strtolower((string) ($k['status'] ?? 'aktif')),
            'created_at'           => mdta_normalize_iso_date($k['created_at'] ?? ''),
            'jadwal'               => (string) ($k['jadwal'] ?? '') ?: ($jm && $js ? "$jm-$js" : ''),
            'hari_mengajar'        => mdta_normalize_hari_mengajar($k['hari_mengajar'] ?? '', $kat),
            'jam_mulai'            => $jm,
            'jam_selesai'          => $js,
            'override_tanggal'     => mdta_normalize_iso_date($k['override_tanggal'] ?? ''),
            'override_status'      => $ov ?: 'Normal',
            'override_jam_mulai'   => $ov === 'Ubah Jam' ? mdta_normalize_time_hhmm($k['override_jam_mulai'] ?? '') : '',
            'override_jam_selesai' => $ov === 'Ubah Jam' ? mdta_normalize_time_hhmm($k['override_jam_selesai'] ?? '') : '',
            'override_catatan'     => (string) ($k['override_catatan'] ?? ''),
        );
    }
    return $out;
}

function mdta_fetch_santri_list($scope = null) {
    global $wpdb;
    $tables = mdta_get_table_names();
    $rows   = $wpdb->get_results("SELECT * FROM {$tables['santri']} ORDER BY nama_lengkap ASC, id ASC", ARRAY_A);
    $out    = array();
    foreach ((array) $rows as $s) {
        if ($scope && !empty($scope['is_guru']) && !mdta_is_kelas_allowed($s['kelas'] ?? '', $scope['kelas_ampu'])) {
            continue;
        }
        $out[] = array(
            'id_santri'         => (string) ($s['id_santri'] ?? ''),
            'nama_lengkap'      => (string) ($s['nama_lengkap'] ?? ''),
            'nama_ayah_kandung' => (string) ($s['nama_ayah_kandung'] ?? ''),
            'nis'               => (string) ($s['nis'] ?? ''),
            'nik'               => (string) ($s['nik'] ?? ''),
            'tempat_lahir'      => (string) ($s['tempat_lahir'] ?? ''),
            'tanggal_lahir'     => mdta_normalize_iso_date($s['tanggal_lahir'] ?? ''),
            'kelas'             => (string) ($s['kelas'] ?? ''),
            'no_wa_ortu'        => (string) ($s['no_wa_ortu'] ?? ''),
            'qr_token'          => (string) ($s['qr_token'] ?? ''),
            'status'            => strtolower((string) ($s['status'] ?? 'aktif')),
            'created_at'        => mdta_normalize_iso_date($s['created_at'] ?? ''),
        );
    }
    return $out;
}

function mdta_fetch_presensi_list($scope = null, $tanggal = '') {
    global $wpdb;
    $tables = mdta_get_table_names();
    if ($tanggal !== '') {
        $rows = $wpdb->get_results(
            $wpdb->prepare("SELECT * FROM {$tables['presensi']} WHERE tanggal = %s ORDER BY id DESC", $tanggal),
            ARRAY_A
        );
    } else {
        $rows = $wpdb->get_results("SELECT * FROM {$tables['presensi']} ORDER BY id DESC", ARRAY_A);
    }

    $out = array();
    foreach ((array) $rows as $p) {
        if ($scope && !empty($scope['is_guru']) && !mdta_is_kelas_allowed($p['kelas'] ?? '', $scope['kelas_ampu'])) {
            continue;
        }
        $out[] = array(
            'id_presensi'      => (string) ($p['id_presensi'] ?? ''),
            'tanggal'          => mdta_normalize_iso_date($p['tanggal'] ?? ''),
            'waktu'            => (string) ($p['waktu'] ?? ''),
            'id_santri'        => (string) ($p['id_santri'] ?? ''),
            'nama_santri'      => (string) ($p['nama_santri'] ?? ''),
            'kelas'            => (string) ($p['kelas'] ?? ''),
            'kategori_program' => (string) ($p['kategori_program'] ?? 'Diniyyah'),
            'status'           => (string) ($p['status'] ?? 'Hadir'),
            'id_guru_piket'    => (string) ($p['id_guru_piket'] ?? ''),
            'nama_guru_piket'  => (string) ($p['nama_guru_piket'] ?? '-'),
            'metode'           => (string) ($p['metode'] ?? 'Manual'),
            'catatan'          => (string) ($p['catatan'] ?? ''),
        );
    }
    return $out;
}

function mdta_fetch_nilai_uas_list($scope = null) {
    global $wpdb;
    $tables = mdta_get_table_names();
    $rows   = $wpdb->get_results("SELECT * FROM {$tables['nilai_uas']} ORDER BY id DESC", ARRAY_A);
    $out    = array();
    foreach ((array) $rows as $u) {
        if ($scope && !empty($scope['is_guru']) && !mdta_is_kelas_allowed($u['kelas'] ?? '', $scope['kelas_ampu'])) {
            continue;
        }
        $out[] = array(
            'id_uas'         => (string) ($u['id_uas'] ?? ''),
            'id_santri'      => (string) ($u['id_santri'] ?? ''),
            'nama_santri'    => (string) ($u['nama_santri'] ?? '-'),
            'kelas'          => (string) ($u['kelas'] ?? '-'),
            'kategori_program' => (string) ($u['kategori_program'] ?? 'Diniyyah'),
            'periode'        => (string) ($u['periode'] ?? 'Ganjil 2026/2027'),
            'skema_soal'     => (string) ($u['skema_soal'] ?? '-'),
            'pg_benar'       => (float) ($u['pg_benar'] ?? 0),
            'essay_benar'    => (float) ($u['essay_benar'] ?? 0),
            'setengah_benar' => (float) ($u['setengah_benar'] ?? 0),
            'nilai_uas'      => (float) ($u['nilai_uas'] ?? 0),
            'id_guru'        => (string) ($u['id_guru'] ?? ''),
            'updated_at'     => mdta_normalize_iso_date($u['updated_at'] ?? ''),
        );
    }
    return $out;
}

function mdta_fetch_nilai_raport_list($scope = null) {
    global $wpdb;
    $tables = mdta_get_table_names();
    $rows   = $wpdb->get_results("SELECT * FROM {$tables['nilai_raport']} ORDER BY id ASC", ARRAY_A);
    $out    = array();
    foreach ((array) $rows as $r) {
        $nama = trim((string) ($r['nama_santri'] ?? ''));
        if ($nama === '' || $nama === '-') {
            continue;
        }
        if ($scope && !empty($scope['is_guru']) && !mdta_is_kelas_allowed($r['kelas'] ?? '', $scope['kelas_ampu'])) {
            continue;
        }
        $out[] = array(
            'id_raport'       => (string) ($r['id_raport'] ?? ''),
            'id_santri'       => (string) ($r['id_santri'] ?? ''),
            'nama_santri'     => $nama,
            'kelas'           => (string) ($r['kelas'] ?? ''),
            'kategori_program'=> (string) ($r['kategori_program'] ?? 'Diniyyah'),
            'periode'         => (string) ($r['periode'] ?? 'Ganjil 2026/2027'),
            'n_harian'        => (float) ($r['n_harian'] ?? 0),
            'n_uas'           => (float) ($r['n_uas'] ?? 0),
            'n_kehadiran'     => (float) ($r['n_kehadiran'] ?? 100),
            'bobot_harian'    => (float) ($r['bobot_harian'] ?? 40),
            'bobot_uas'       => (float) ($r['bobot_uas'] ?? 40),
            'bobot_kehadiran' => (float) ($r['bobot_kehadiran'] ?? 20),
            'n_akhir'         => (float) ($r['n_akhir'] ?? 0),
            'grade'           => (string) ($r['grade'] ?? 'D'),
            'keterangan'      => (string) ($r['keterangan'] ?? 'Kurang'),
            'updated_at'      => mdta_normalize_iso_date($r['updated_at'] ?? ''),
        );
    }
    return $out;
}

function mdta_fetch_dokumen_list() {
    global $wpdb;
    $tables = mdta_get_table_names();
    $rows   = $wpdb->get_results("SELECT * FROM {$tables['dokumen']} ORDER BY id DESC", ARRAY_A);
    $out    = array();
    foreach ((array) $rows as $d) {
        $out[] = array(
            'id_dokumen'     => (string) ($d['id_dokumen'] ?? ''),
            'judul'          => (string) ($d['judul'] ?? 'Tanpa Judul'),
            'kategori'       => (string) ($d['kategori'] ?? 'Arsip Resmi'),
            'drive_id'       => (string) ($d['drive_id'] ?? ''),
            'drive_url'      => (string) ($d['drive_url'] ?? ''),
            'diunggah_oleh'  => (string) ($d['diunggah_oleh'] ?? '-'),
            'tanggal_upload' => mdta_normalize_iso_date($d['tanggal_upload'] ?? ''),
        );
    }
    return $out;
}

function mdta_build_dashboard_data() {
    global $wpdb;
    $tables    = mdta_get_table_names();
    $today_wib = mdta_wib_today();
    $presensi  = mdta_fetch_presensi_list(null);
    $users     = mdta_fetch_users_list();
    $santri    = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$tables['santri']}");

    $summary = array('Hadir' => 0, 'Sakit' => 0, 'Izin' => 0, 'Alpa' => 0);
    foreach ($presensi as $p) {
        if ($p['tanggal'] === $today_wib && isset($summary[$p['status']])) {
            $summary[$p['status']]++;
        }
    }

    return array(
        'tanggal'          => $today_wib,
        'summary'          => $summary,
        'total_santri'     => $santri,
        'total_presensi'   => count($presensi),
        'riwayat_presensi' => array_slice($presensi, 0, 50),
        'daftar_pengguna'  => $users,
    );
}

function mdta_build_rekap_kepsek_data($tanggal_param = '', $kelas_param = '') {
    $target_tgl  = mdta_normalize_iso_date($tanggal_param) ?: mdta_wib_today();
    $target_kls  = trim((string) $kelas_param);
    $is_all_kls  = ($target_kls === '' || strtolower($target_kls) === 'semua kelas');

    $official_kelas = mdta_fetch_kelas_list(null);
    $users_list     = mdta_fetch_users_list();
    $santri_list    = mdta_fetch_santri_list(null);
    $presensi_day   = mdta_fetch_presensi_list(null, $target_tgl);
    $raport_list    = mdta_fetch_nilai_raport_list(null);
    $uas_list       = mdta_fetch_nilai_uas_list(null);

    $santri_by_id   = array();
    $santri_by_name = array();
    $kelas_cnt      = array();
    $class_set      = array();

    $reg_class = function ($raw_name) use (&$class_set) {
        $clean = trim((string) $raw_name);
        $low   = strtolower($clean);
        if ($clean === '' || $low === 'semua kelas' || $low === 'tanpa kelas') {
            return;
        }
        if (!isset($class_set[$low])) {
            $class_set[$low] = $clean;
        }
    };

    foreach ($official_kelas as $k) {
        if ($k['status'] !== 'nonaktif') {
            $reg_class($k['nama_kelas']);
        }
    }
    foreach ($santri_list as $s) {
        if ($s['id_santri'] !== '') {
            $santri_by_id[$s['id_santri']] = $s;
        }
        if ($s['nama_lengkap'] !== '') {
            $santri_by_name[strtolower($s['nama_lengkap'])] = $s;
        }
        if ($s['status'] === 'aktif') {
            foreach (mdta_parse_kelas_ampu($s['kelas']) as $ck) {
                $reg_class($ck);
                $kelas_cnt[$ck] = ($kelas_cnt[$ck] ?? 0) + 1;
            }
        }
    }
    foreach ($presensi_day as $p) {
        $reg_class($p['kelas']);
    }

    $daftar_kelas = array_values($class_set);
    sort($daftar_kelas, SORT_NATURAL | SORT_FLAG_CASE);

    $guru_by_kelas = array();
    $user_by_id    = array();
    foreach ($users_list as $u) {
        $user_by_id[$u['id_user']] = $u;
    }
    foreach ($daftar_kelas as $k) {
        $g_arr = array();
        foreach ($users_list as $u) {
            if ($u['role'] === 'guru' && $u['status_aktif'] === 'aktif' && mdta_is_kelas_allowed($k, $u['kelas_ampu'])) {
                $g_arr[] = array(
                    'id_user'      => $u['id_user'],
                    'nama_lengkap' => $u['nama_lengkap'] ?: $u['username'],
                    'username'     => $u['username'],
                    'foto_url'     => $u['foto_url'],
                );
            }
        }
        $guru_by_kelas[$k] = $g_arr;
    }

    $agregat            = array('Hadir' => 0, 'Sakit' => 0, 'Izin' => 0, 'Alpa' => 0, 'total' => 0);
    $santri_tidak_hadir = array();
    $riwayat_filtered   = array();

    foreach ($presensi_day as $p) {
        if (!$is_all_kls && strcasecmp($p['kelas'], $target_kls) !== 0) {
            continue;
        }
        $st = $p['status'];
        if (isset($agregat[$st])) {
            $agregat[$st]++;
        }
        $agregat['total']++;
        $s_ref = $santri_by_id[$p['id_santri']] ?? ($santri_by_name[strtolower($p['nama_santri'])] ?? null);
        $item  = array_merge($p, array('no_wa_ortu' => $s_ref ? $s_ref['no_wa_ortu'] : ''));
        $riwayat_filtered[] = $item;
        if (in_array($st, array('Sakit', 'Izin', 'Alpa'), true)) {
            $santri_tidak_hadir[] = $item;
        }
    }

    // Kelompokkan Nilai Raport + Nilai UAS
    $nilai_groups = array();
    foreach ($raport_list as $r) {
        $k = $r['kelas'] ?: 'Tanpa Kelas';
        if (!$is_all_kls && strcasecmp($k, $target_kls) !== 0) {
            continue;
        }
        $key = $k . '||' . $r['periode'];
        if (!isset($nilai_groups[$key])) {
            $nilai_groups[$key] = array('kelas' => $k, 'periode' => $r['periode'], 'rows' => array());
        }
        $nilai_groups[$key]['rows'][] = array_merge($r, array('jenis_nilai' => 'Nilai Raport'));
    }

    $rekap_nilai = array();
    foreach ($nilai_groups as $g) {
        $cnt     = count($g['rows']);
        $sum     = 0;
        $tuntas  = 0;
        $latest  = '';
        foreach ($g['rows'] as $row) {
            $sum += $row['n_akhir'];
            if (in_array(strtoupper($row['grade']), array('A', 'B', 'C'), true)) {
                $tuntas++;
            }
            if ($row['updated_at'] > $latest) {
                $latest = $row['updated_at'];
            }
        }
        $gurus = $guru_by_kelas[$g['kelas']] ?? array();
        $rekap_nilai[] = array(
            'id_setoran'             => '',
            'jenis_nilai'            => 'Nilai Raport',
            'kelas'                  => $g['kelas'],
            'periode'                => $g['periode'],
            'status_setoran'         => 'Tersimpan',
            'id_guru'                => '',
            'nama_guru'              => !empty($gurus) ? implode(', ', wp_list_pluck($gurus, 'nama_lengkap')) : 'Guru Pengampu',
            'tanggal_setor'          => $latest ?: '-',
            'waktu_submit'           => '',
            'ringkasan'              => '',
            'jumlah_santri'          => $cnt,
            'rata_rata'              => $cnt > 0 ? round($sum / $cnt, 2) : 0,
            'jumlah_tuntas'          => $tuntas,
            'jumlah_perlu_bimbingan' => $cnt - $tuntas,
            'detail_nilai'           => $g['rows'],
        );
    }

    $uas_groups = array();
    foreach ($uas_list as $u) {
        $k = $u['kelas'] ?: 'Tanpa Kelas';
        if (!$is_all_kls && strcasecmp($k, $target_kls) !== 0) {
            continue;
        }
        $key = $k . '||' . $u['periode'];
        if (!isset($uas_groups[$key])) {
            $uas_groups[$key] = array('kelas' => $k, 'periode' => $u['periode'], 'rows' => array(), 'latest' => '', 'id_guru' => '');
        }
        $pred = mdta_compute_raport_grade($u['nilai_uas']);
        $uas_groups[$key]['rows'][] = array(
            'id_uas'         => $u['id_uas'],
            'id_santri'      => $u['id_santri'],
            'nama_santri'    => $u['nama_santri'],
            'kelas'          => $k,
            'periode'        => $u['periode'],
            'jenis_nilai'    => 'Nilai UAS',
            'skema_soal'     => $u['skema_soal'],
            'pg_benar'       => $u['pg_benar'],
            'essay_benar'    => $u['essay_benar'],
            'setengah_benar' => $u['setengah_benar'],
            'n_harian'       => null,
            'n_uas'          => $u['nilai_uas'],
            'n_kehadiran'    => null,
            'n_akhir'        => $u['nilai_uas'],
            'grade'          => $pred['grade'],
            'keterangan'     => $pred['keterangan'],
            'id_guru'        => $u['id_guru'],
            'updated_at'     => $u['updated_at'],
        );
        if ($u['updated_at'] >= $uas_groups[$key]['latest']) {
            $uas_groups[$key]['latest'] = $u['updated_at'];
            if ($u['id_guru'] !== '') {
                $uas_groups[$key]['id_guru'] = $u['id_guru'];
            }
        }
    }

    foreach ($uas_groups as $ug) {
        $cnt    = count($ug['rows']);
        $sum    = array_sum(wp_list_pluck($ug['rows'], 'n_akhir'));
        $tuntas = count(array_filter($ug['rows'], function ($it) {
            return in_array(strtoupper($it['grade']), array('A', 'B', 'C'), true);
        }));
        $g_user = $ug['id_guru'] !== '' && isset($user_by_id[$ug['id_guru']]) ? $user_by_id[$ug['id_guru']] : null;
        $gurus  = $guru_by_kelas[$ug['kelas']] ?? array();
        $rekap_nilai[] = array(
            'id_setoran'             => '',
            'jenis_nilai'            => 'Nilai UAS',
            'kelas'                  => $ug['kelas'],
            'periode'                => $ug['periode'],
            'status_setoran'         => 'Tersimpan',
            'id_guru'                => $ug['id_guru'],
            'nama_guru'              => $g_user ? $g_user['nama_lengkap'] : (!empty($gurus) ? implode(', ', wp_list_pluck($gurus, 'nama_lengkap')) : 'Guru Pengampu'),
            'tanggal_setor'          => $ug['latest'] ?: '-',
            'waktu_submit'           => '',
            'ringkasan'              => '',
            'jumlah_santri'          => $cnt,
            'rata_rata'              => $cnt > 0 ? round($sum / $cnt, 2) : 0,
            'jumlah_tuntas'          => $tuntas,
            'jumlah_perlu_bimbingan' => $cnt - $tuntas,
            'detail_nilai'           => $ug['rows'],
        );
    }

    $laporan_per_kelas = array();
    $status_setoran    = array();
    foreach ($daftar_kelas as $k) {
        if (!$is_all_kls && strcasecmp($k, $target_kls) !== 0) {
            continue;
        }
        $gurus       = $guru_by_kelas[$k] ?? array();
        $gurus_label = !empty($gurus) ? implode(', ', wp_list_pluck($gurus, 'nama_lengkap')) : 'Belum dipetakan';
        $k_riw       = array_values(array_filter($riwayat_filtered, function ($r) use ($k) {
            return strcasecmp($r['kelas'], $k) === 0;
        }));
        $k_abs       = array_values(array_filter($santri_tidak_hadir, function ($r) use ($k) {
            return strcasecmp($r['kelas'], $k) === 0;
        }));
        $k_agregat   = array('Hadir' => 0, 'Sakit' => 0, 'Izin' => 0, 'Alpa' => 0, 'total' => count($k_riw));
        $metode      = array('qr' => 0, 'manual' => 0);
        foreach ($k_riw as $r) {
            if (isset($k_agregat[$r['status']])) {
                $k_agregat[$r['status']]++;
            }
            if (strtolower($r['metode']) === 'qr') {
                $metode['qr']++;
            } else {
                $metode['manual']++;
            }
        }
        $k_nilai    = array_values(array_filter($rekap_nilai, function ($n) use ($k) {
            return strcasecmp($n['kelas'], $k) === 0;
        }));
        $has_data   = count($k_riw) > 0;
        $status_obj = array(
            'sudah_setor'  => $has_data,
            'id_setoran'   => '',
            'nama_guru'    => $gurus_label,
            'waktu_submit' => $has_data ? ($k_riw[0]['waktu'] ?? '') : '',
            'ringkasan'    => '',
        );

        $status_setoran[] = array_merge($status_obj, array(
            'kelas'               => $k,
            'jumlah_santri'       => $kelas_cnt[$k] ?? 0,
            'guru_pengampu'       => $gurus,
            'nama_guru_pengampu'  => $gurus_label,
        ));

        $laporan_per_kelas[] = array(
            'kelas'              => $k,
            'kategori_program'   => mdta_resolve_kategori_program($k),
            'jumlah_santri'      => $kelas_cnt[$k] ?? 0,
            'guru_pengampu'      => $gurus,
            'nama_guru_pengampu' => $gurus_label,
            'status_setoran'     => $status_obj,
            'agregat_absensi'    => $k_agregat,
            'metode_absensi'     => $metode,
            'santri_tidak_hadir' => $k_abs,
            'riwayat_absensi'    => $k_riw,
            'rekap_nilai'        => $k_nilai,
        );
    }

    return array(
        'tanggal'                 => $target_tgl,
        'kelas_filter'            => $target_kls,
        'daftar_kelas'            => $daftar_kelas,
        'status_setoran_hari_ini' => $status_setoran,
        'absensi_harian'          => array(
            'tanggal'            => $target_tgl,
            'agregat'            => $agregat,
            'setoran'            => array(),
            'santri_tidak_hadir' => $santri_tidak_hadir,
            'riwayat'            => $riwayat_filtered,
        ),
        'rekap_nilai'             => $rekap_nilai,
        'laporan_per_kelas'       => $laporan_per_kelas,
        'sync_ts'                 => mdta_get_sync_version(),
    );
}

function mdta_fetch_monitoring_guru_data($params, $scope) {
    global $wpdb;
    $tables     = mdta_get_table_names();
    $target_tgl = mdta_normalize_iso_date($params['tanggal'] ?? '');
    $bulan      = !empty($params['bulan']) ? str_pad((string) (int) $params['bulan'], 2, '0', STR_PAD_LEFT) : '';
    $tahun      = trim((string) ($params['tahun'] ?? ''));
    $id_guru    = trim((string) ($params['id_guru'] ?? (!empty($scope['is_guru']) ? $scope['id_user'] : '')));

    $where  = array('1=1');
    $values = array();
    if ($id_guru !== '') {
        $where[]  = 'id_guru = %s';
        $values[] = $id_guru;
    }
    if ($target_tgl !== '') {
        $where[]  = 'tanggal = %s';
        $values[] = $target_tgl;
    } elseif ($bulan !== '' && $tahun !== '') {
        $start_d  = "{$tahun}-{$bulan}-01";
        $end_d    = "{$tahun}-{$bulan}-31";
        $where[]  = 'tanggal BETWEEN %s AND %s';
        $values[] = $start_d;
        $values[] = $end_d;
    } elseif ($tahun !== '') {
        $where[]  = 'tanggal BETWEEN %s AND %s';
        $values[] = "{$tahun}-01-01";
        $values[] = "{$tahun}-12-31";
    }

    $sql = "SELECT * FROM {$tables['absensi_guru']} WHERE " . implode(' AND ', $where) . ' ORDER BY tanggal DESC, id DESC';
    if (!empty($values)) {
        $sql = $wpdb->prepare($sql, $values);
    }
    $rows  = (array) $wpdb->get_results($sql, ARRAY_A);
    $items = array();
    foreach ($rows as $r) {
        $items[] = array(
            'id_absen_guru'    => (string) ($r['id_absen_guru'] ?? ''),
            'tanggal'          => mdta_normalize_iso_date($r['tanggal'] ?? ''),
            'waktu_masuk'      => (string) ($r['waktu_masuk'] ?? ''),
            'id_guru'          => (string) ($r['id_guru'] ?? ''),
            'nama_guru'        => (string) ($r['nama_guru'] ?? ''),
            'kelas'            => (string) ($r['kelas'] ?? ''),
            'kategori_program' => mdta_normalize_kategori_program($r['kategori_program'] ?? '', $r['kelas'] ?? ''),
            'status'           => (string) ($r['status'] ?? 'Hadir Mengajar'),
            'materi_diajarkan' => (string) ($r['materi_diajarkan'] ?? ''),
            'keterangan'       => (string) ($r['keterangan'] ?? ''),
            'status_cek'       => (string) ($r['status_cek'] ?? 'Belum Dicek'),
            'catatan_kepsek'   => (string) ($r['catatan_kepsek'] ?? ''),
        );
    }

    $gurus = array_values(array_filter(mdta_fetch_users_list(), function ($u) {
        return $u['role'] === 'guru';
    }));

    return array(
        'absensi_guru' => $items,
        'gurus'        => $gurus,
    );
}

/* ============================================================================
 * REST GET HANDLERS
 * ============================================================================ */

function mdta_rest_bootstrap(WP_REST_Request $req) {
    $scope      = mdta_get_guru_scope($req);
    $target_tgl = mdta_normalize_iso_date($req->get_param('tanggal')) ?: mdta_wib_today();
    $target_kls = (string) ($req->get_param('kelas') ?? '');
    $user       = $scope['user'];
    $mon_today  = mdta_fetch_monitoring_guru_data(array(
        'tanggal' => $target_tgl,
        'id_guru' => !empty($scope['is_guru']) ? $scope['id_user'] : '',
    ), $scope);

    if (!empty($scope['is_guru'])) {
        return mdta_rest_ok(array(
            'account_active'        => true,
            'user_profile'          => $user,
            'absensi_guru_hari_ini' => $mon_today['absensi_guru'],
            'dashboard'             => null,
            'rekap_kepsek'          => null,
            'kelas'                 => mdta_fetch_kelas_list($scope),
            'kelas_ampu'            => $scope['kelas_ampu'],
            'santri'                => mdta_fetch_santri_list($scope),
            'users'                 => array(),
            'nilai_raport'          => mdta_fetch_nilai_raport_list($scope),
            'nilai_uas'             => mdta_fetch_nilai_uas_list($scope),
            'dokumen_arsip'         => array(),
            'log_setoran'           => array(),
            'presensi_hari_ini'     => mdta_fetch_presensi_list($scope, $target_tgl),
            'sync_ts'               => mdta_get_sync_version(),
            'fetched_at'            => gmdate('c'),
        ));
    }

    return mdta_rest_ok(array(
        'account_active'        => true,
        'user_profile'          => $user,
        'absensi_guru_hari_ini' => $mon_today['absensi_guru'],
        'dashboard'             => mdta_build_dashboard_data(),
        'rekap_kepsek'          => mdta_build_rekap_kepsek_data($target_tgl, $target_kls),
        'kelas'                 => mdta_fetch_kelas_list(null),
        'kelas_ampu'            => array(),
        'santri'                => mdta_fetch_santri_list(null),
        'users'                 => mdta_fetch_users_list(),
        'nilai_raport'          => mdta_fetch_nilai_raport_list(null),
        'nilai_uas'             => mdta_fetch_nilai_uas_list(null),
        'dokumen_arsip'         => mdta_fetch_dokumen_list(),
        'log_setoran'           => array(),
        'presensi_hari_ini'     => array(),
        'sync_ts'               => mdta_get_sync_version(),
        'fetched_at'            => gmdate('c'),
    ));
}

function mdta_rest_dashboard() {
    return mdta_rest_ok(mdta_build_dashboard_data());
}

function mdta_rest_rekap_kepsek(WP_REST_Request $req) {
    return mdta_rest_ok(mdta_build_rekap_kepsek_data($req->get_param('tanggal'), $req->get_param('kelas')));
}

function mdta_rest_rekap_bulanan(WP_REST_Request $req) {
    $scope           = mdta_get_guru_scope($req);
    $bulan           = $req->get_param('bulan') ? str_pad((string) (int) $req->get_param('bulan'), 2, '0', STR_PAD_LEFT) : '';
    $tahun           = trim((string) ($req->get_param('tahun') ?? ''));
    $target_kat      = $req->get_param('kategori_program') ? mdta_normalize_kategori_program($req->get_param('kategori_program')) : '';
    $target_sem      = strtolower(trim((string) ($req->get_param('semester') ?? '')));
    $target_ta       = trim((string) ($req->get_param('tahun_ajaran') ?? ''));

    $santri_list   = mdta_fetch_santri_list($scope);
    $presensi_list = mdta_fetch_presensi_list($scope);
    $kelas_kat_map = mdta_get_kelas_kategori_map();

    $sem_start = '';
    $sem_end   = '';
    if ($target_sem !== '' && $target_ta !== '') {
        preg_match_all('/\d{4}/', $target_ta, $m_yrs);
        $y1 = !empty($m_yrs[0][0]) ? (int) $m_yrs[0][0] : ($tahun !== '' ? (int) $tahun : (int) gmdate('Y'));
        $y2 = !empty($m_yrs[0][1]) ? (int) $m_yrs[0][1] : ($y1 + 1);
        if ($target_sem === 'genap') {
            $sem_start = "{$y2}-01-01";
            $sem_end   = "{$y2}-06-31";
        } else {
            $sem_start = "{$y1}-07-01";
            $sem_end   = "{$y1}-12-31";
        }
    }

    $filtered_presensi = array_values(array_filter($presensi_list, function ($p) use ($sem_start, $sem_end, $tahun, $bulan) {
        $tgl = $p['tanggal'];
        if ($tgl === '') {
            return false;
        }
        if ($sem_start !== '' && $sem_end !== '') {
            return $tgl >= $sem_start && $tgl <= $sem_end;
        }
        $parts = explode('-', $tgl);
        if ($tahun !== '' && ($parts[0] ?? '') !== $tahun) {
            return false;
        }
        if ($bulan !== '' && ($parts[1] ?? '') !== $bulan) {
            return false;
        }
        return true;
    }));

    $entries      = array();
    $santri_by_id = array();
    foreach ($santri_list as $s) {
        if ($s['id_santri'] !== '') {
            $santri_by_id[$s['id_santri']] = $s;
        }
        $classes = mdta_parse_kelas_ampu($s['kelas']);
        if (!empty($scope['is_guru'])) {
            $classes = array_values(array_filter($classes, function ($k) use ($scope) {
                return mdta_is_kelas_allowed($k, $scope['kelas_ampu']);
            }));
        }
        if (empty($classes)) {
            $classes = array('Tanpa Kelas');
        }
        foreach ($classes as $kls) {
            $k_low = strtolower(trim($kls)) ?: 'tanpa kelas';
            $kat   = $kelas_kat_map[$k_low] ?? mdta_normalize_kategori_program('', $kls);
            if ($target_kat !== '' && $kat !== $target_kat) {
                continue;
            }
            $ckey = "{$kat}::{$k_low}::" . ($s['id_santri'] ?: strtolower($s['nama_lengkap']));
            if (!isset($entries[$ckey])) {
                $entries[$ckey] = array(
                    'id_santri'        => $s['id_santri'],
                    'nama_lengkap'     => $s['nama_lengkap'],
                    'kelas'            => $kls,
                    'kelas_key'        => $k_low,
                    'kategori_program' => $kat,
                );
            }
        }
    }

    foreach ($filtered_presensi as $p) {
        $kls   = $p['kelas'] ?: 'Tanpa Kelas';
        $k_low = strtolower(trim($kls)) ?: 'tanpa kelas';
        $kat   = $p['kategori_program'] ? mdta_normalize_kategori_program($p['kategori_program'], $kls) : ($kelas_kat_map[$k_low] ?? mdta_normalize_kategori_program('', $kls));
        if ($target_kat !== '' && $kat !== $target_kat) {
            continue;
        }
        $ckey = "{$kat}::{$k_low}::" . ($p['id_santri'] ?: strtolower($p['nama_santri']));
        if (!isset($entries[$ckey])) {
            $s_ref          = $santri_by_id[$p['id_santri']] ?? null;
            $entries[$ckey] = array(
                'id_santri'        => $p['id_santri'],
                'nama_lengkap'     => $s_ref ? $s_ref['nama_lengkap'] : $p['nama_santri'],
                'kelas'            => $kls,
                'kelas_key'        => $k_low,
                'kategori_program' => $kat,
            );
        }
    }

    $out = array();
    foreach ($entries as $entry) {
        $cnt = array('Hadir' => 0, 'Sakit' => 0, 'Izin' => 0, 'Alpa' => 0);
        foreach ($filtered_presensi as $p) {
            $p_klow = strtolower(trim($p['kelas'])) ?: 'tanpa kelas';
            $p_kat  = $p['kategori_program'] ? mdta_normalize_kategori_program($p['kategori_program'], $p['kelas']) : ($kelas_kat_map[$p_klow] ?? mdta_normalize_kategori_program('', $p['kelas']));
            $match  = $entry['id_santri'] !== ''
                ? $p['id_santri'] === $entry['id_santri']
                : strcasecmp($p['nama_santri'], $entry['nama_lengkap']) === 0;
            if ($match && $p_klow === $entry['kelas_key'] && $p_kat === $entry['kategori_program']) {
                if (isset($cnt[$p['status']])) {
                    $cnt[$p['status']]++;
                }
            }
        }
        $total = $cnt['Hadir'] + $cnt['Sakit'] + $cnt['Izin'] + $cnt['Alpa'];
        $pct   = $total > 0 ? (int) round(($cnt['Hadir'] / $total) * 100) : 0;
        $out[] = array(
            'id_santri'        => $entry['id_santri'],
            'nama_lengkap'     => $entry['nama_lengkap'],
            'kelas'            => $entry['kelas'],
            'kategori_program' => $entry['kategori_program'],
            'hadir'            => $cnt['Hadir'],
            'sakit'            => $cnt['Sakit'],
            'izin'             => $cnt['Izin'],
            'alpa'             => $cnt['Alpa'],
            'total'            => $total,
            'persentase'       => $pct,
        );
    }

    return mdta_rest_ok($out);
}

function mdta_rest_monitoring_guru(WP_REST_Request $req) {
    $scope = mdta_get_guru_scope($req);
    $data  = mdta_fetch_monitoring_guru_data(array(
        'tanggal' => $req->get_param('tanggal'),
        'bulan'   => $req->get_param('bulan'),
        'tahun'   => $req->get_param('tahun'),
        'id_guru' => $req->get_param('id_guru'),
    ), $scope);
    return mdta_rest_ok($data);
}

function mdta_rest_get_users() {
    return mdta_rest_ok(mdta_fetch_users_list());
}

function mdta_rest_get_kelas(WP_REST_Request $req) {
    return mdta_rest_ok(mdta_fetch_kelas_list(mdta_get_guru_scope($req)));
}

function mdta_rest_get_santri(WP_REST_Request $req) {
    return mdta_rest_ok(mdta_fetch_santri_list(mdta_get_guru_scope($req)));
}

function mdta_rest_get_presensi(WP_REST_Request $req) {
    return mdta_rest_ok(mdta_fetch_presensi_list(mdta_get_guru_scope($req)));
}

function mdta_rest_get_nilai_uas(WP_REST_Request $req) {
    return mdta_rest_ok(mdta_fetch_nilai_uas_list(mdta_get_guru_scope($req)));
}

function mdta_rest_get_nilai_raport(WP_REST_Request $req) {
    return mdta_rest_ok(mdta_fetch_nilai_raport_list(mdta_get_guru_scope($req)));
}

function mdta_rest_get_dokumen() {
    return mdta_rest_ok(mdta_fetch_dokumen_list());
}

function mdta_rest_get_log_setoran() {
    return mdta_rest_ok(array());
}

/* ============================================================================
 * REST POST MUTATION HANDLERS ($wpdb->prepare, insert, update, delete)
 * ============================================================================ */

function mdta_rest_save_user(WP_REST_Request $req) {
    global $wpdb;
    $tables  = mdta_get_table_names();
    $payload = (array) $req->get_json_params();

    if (($payload['_op'] ?? '') === 'delete') {
        $id_user = trim((string) ($payload['id_user'] ?? ''));
        if ($id_user === '') {
            return mdta_rest_err('mdta_invalid_id', 'ID pengguna tidak valid.', 400);
        }
        $deleted = $wpdb->delete($tables['users'], array('id_user' => $id_user), array('%s'));
        if (!$deleted) {
            return mdta_rest_err('mdta_not_found', 'Pengguna tidak ditemukan.', 404);
        }
        return mdta_rest_ok(array('deletedId' => $id_user, 'sync_ts' => mdta_bump_sync_version()), 'Pengguna dihapus.');
    }

    $data         = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $username     = trim((string) ($data['username'] ?? ''));
    $nama_lengkap = trim((string) ($data['nama_lengkap'] ?? ''));
    if ($username === '' || $nama_lengkap === '') {
        return mdta_rest_err('mdta_validation', 'Nama lengkap dan username wajib diisi.', 400);
    }

    $is_edit = !empty($data['isEdit']);
    $now_wib = mdta_wib_now();
    $today   = $now_wib->format('Y-m-d');
    $now_sql = $now_wib->format('Y-m-d H:i:s');
    $role    = strtolower(trim((string) ($data['role'] ?? 'guru')));
    if (!in_array($role, array('admin', 'guru'), true)) {
        $role = 'guru';
    }
    $status_aktif = strtolower(trim((string) ($data['status_aktif'] ?? 'aktif')));
    $kelas_ampu   = $role === 'admin' ? '' : mdta_format_kelas_ampu($data['kelas_ampu'] ?? array());

    if ($is_edit) {
        $id_user  = trim((string) ($data['id_user'] ?? ''));
        $existing = $wpdb->get_row(
            $wpdb->prepare("SELECT * FROM {$tables['users']} WHERE id_user = %s LIMIT 1", $id_user),
            ARRAY_A
        );
        if (!$existing) {
            return mdta_rest_err('mdta_not_found', 'Data pengguna yang akan diubah tidak ditemukan.', 404);
        }
        $dup = $wpdb->get_var(
            $wpdb->prepare("SELECT id_user FROM {$tables['users']} WHERE LOWER(username) = LOWER(%s) AND id_user <> %s LIMIT 1", $username, $existing['id_user'])
        );
        if ($dup) {
            return mdta_rest_err('mdta_duplicate', 'Username "' . $username . '" sudah dipakai akun lain.', 409);
        }

        $upd = array(
            'username'     => $username,
            'nama_lengkap' => $nama_lengkap,
            'role'         => $role,
            'status_aktif' => $status_aktif,
            'kelas_ampu'   => $kelas_ampu,
            'updated_at'   => $now_sql,
        );
        if (!empty($data['password'])) {
            $upd['password_hash'] = password_hash((string) $data['password'], PASSWORD_DEFAULT);
        }
        $wpdb->update($tables['users'], $upd, array('id_user' => $existing['id_user']));

        return mdta_rest_ok(array(
            'id_user'      => $existing['id_user'],
            'username'     => $username,
            'nama_lengkap' => $nama_lengkap,
            'role'         => $role,
            'status_aktif' => $status_aktif,
            'kelas_ampu'   => mdta_parse_kelas_ampu($kelas_ampu),
            'updated'      => true,
            'sync_ts'      => mdta_bump_sync_version(),
        ), 'Data pengguna diperbarui.');
    }

    $dup_new = $wpdb->get_var(
        $wpdb->prepare("SELECT id_user FROM {$tables['users']} WHERE LOWER(username) = LOWER(%s) LIMIT 1", $username)
    );
    if ($dup_new) {
        return mdta_rest_err('mdta_duplicate', 'Username "' . $username . '" sudah digunakan oleh akun lain.', 409);
    }

    $new_id   = mdta_next_seq_id($tables['users'], 'id_user', 'USR-', 3);
    $raw_pass = !empty($data['password']) ? (string) $data['password'] : '123456';

    $wpdb->insert($tables['users'], array(
        'id_user'       => $new_id,
        'username'      => $username,
        'password_hash' => password_hash($raw_pass, PASSWORD_DEFAULT),
        'nama_lengkap'  => $nama_lengkap,
        'role'          => $role,
        'status_aktif'  => $status_aktif,
        'kelas_ampu'    => $kelas_ampu,
        'created_at'    => $today,
        'updated_at'    => $now_sql,
    ));

    return mdta_rest_ok(array(
        'id_user'      => $new_id,
        'username'     => $username,
        'nama_lengkap' => $nama_lengkap,
        'role'         => $role,
        'status_aktif' => $status_aktif,
        'kelas_ampu'   => mdta_parse_kelas_ampu($kelas_ampu),
        'created_at'   => $today,
        'created'      => true,
        'sync_ts'      => mdta_bump_sync_version(),
    ), 'Pengguna baru tersimpan.', 201);
}

function mdta_rest_save_kelas(WP_REST_Request $req) {
    global $wpdb;
    $tables  = mdta_get_table_names();
    $payload = (array) $req->get_json_params();

    if (($payload['_op'] ?? '') === 'delete') {
        $id_kelas   = trim((string) ($payload['id_kelas'] ?? ''));
        $nama_kelas = trim((string) ($payload['nama_kelas'] ?? ''));
        $found      = null;
        if ($id_kelas !== '') {
            $found = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['kelas']} WHERE id_kelas = %s LIMIT 1", $id_kelas), ARRAY_A);
        }
        if (!$found && $nama_kelas !== '') {
            $found = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['kelas']} WHERE LOWER(nama_kelas) = LOWER(%s) LIMIT 1", $nama_kelas), ARRAY_A);
        }
        if (!$found) {
            return mdta_rest_err('mdta_not_found', 'Data kelas tidak ditemukan.', 404);
        }
        $santri_cnt = (int) $wpdb->get_var(
            $wpdb->prepare("SELECT COUNT(*) FROM {$tables['santri']} WHERE LOWER(kelas) = LOWER(%s)", $found['nama_kelas'])
        );
        if ($santri_cnt > 0) {
            return mdta_rest_err(
                'mdta_kelas_in_use',
                'Kelas "' . $found['nama_kelas'] . '" masih memiliki ' . $santri_cnt . ' santri. Pindahkan santri terlebih dahulu.',
                400
            );
        }
        $wpdb->delete($tables['kelas'], array('id_kelas' => $found['id_kelas']), array('%s'));
        return mdta_rest_ok(array(
            'deletedId'  => $found['id_kelas'],
            'nama_kelas' => $found['nama_kelas'],
            'sync_ts'    => mdta_bump_sync_version(),
        ), 'Kelas berhasil dihapus.');
    }

    $data       = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $nama_kelas = trim((string) ($data['nama_kelas'] ?? ''));
    if ($nama_kelas === '') {
        return mdta_rest_err('mdta_validation', 'Nama kelas wajib diisi.', 400);
    }

    $kat         = mdta_normalize_kategori_program($data['kategori_program'] ?? '', $nama_kelas);
    $hari        = mdta_normalize_hari_mengajar($data['hari_mengajar'] ?? '', $kat);
    $jam_mulai   = mdta_normalize_time_hhmm($data['jam_mulai'] ?? '');
    $jam_selesai = mdta_normalize_time_hhmm($data['jam_selesai'] ?? '');

    if (($jam_mulai !== '' && $jam_selesai === '') || ($jam_mulai === '' && $jam_selesai !== '')) {
        return mdta_rest_err('mdta_validation', 'Lengkapi Jam Mulai dan Jam Selesai jadwal tetap.', 400);
    }
    if ($jam_mulai !== '' && $jam_selesai !== '' && $jam_selesai <= $jam_mulai) {
        return mdta_rest_err('mdta_validation', 'Jam Selesai jadwal tetap harus lebih akhir dari Jam Mulai.', 400);
    }

    $ov_raw    = strtolower(trim((string) ($data['override_status'] ?? 'Normal')));
    $ov_status = $ov_raw === 'libur' ? 'Libur' : (in_array($ov_raw, array('ubah jam', 'ubah_jam', 'ganti jam'), true) ? 'Ubah Jam' : 'Normal');
    $ov_tgl    = mdta_normalize_iso_date($data['override_tanggal'] ?? '');
    $ov_jm     = mdta_normalize_time_hhmm($data['override_jam_mulai'] ?? '');
    $ov_js     = mdta_normalize_time_hhmm($data['override_jam_selesai'] ?? '');
    $ov_cat    = trim((string) ($data['override_catatan'] ?? ''));

    if ($ov_status === 'Normal') {
        $ov_tgl = '';
        $ov_jm  = '';
        $ov_js  = '';
        $ov_cat = '';
    } else {
        if ($ov_tgl === '') {
            return mdta_rest_err('mdta_validation', 'Tanggal berlaku penyesuaian sementara wajib diisi.', 400);
        }
        if ($ov_status === 'Ubah Jam') {
            if ($ov_jm === '' || $ov_js === '' || $ov_js <= $ov_jm) {
                return mdta_rest_err('mdta_validation', 'Jam mulai dan jam selesai pengganti wajib valid.', 400);
            }
        } else {
            $ov_jm = '';
            $ov_js = '';
        }
    }

    $now_wib = mdta_wib_now();
    $today   = $now_wib->format('Y-m-d');
    $now_sql = $now_wib->format('Y-m-d H:i:s');
    $row_in  = array(
        'nama_kelas'           => $nama_kelas,
        'kategori_program'     => $kat,
        'tingkat'              => trim((string) ($data['tingkat'] ?? '')),
        'keterangan'           => trim((string) ($data['keterangan'] ?? '')),
        'status'               => strtolower(trim((string) ($data['status'] ?? 'aktif'))),
        'jadwal'               => ($jam_mulai && $jam_selesai) ? "$jam_mulai-$jam_selesai" : '',
        'hari_mengajar'        => $hari,
        'jam_mulai'            => $jam_mulai,
        'jam_selesai'          => $jam_selesai,
        'override_tanggal'     => $ov_tgl,
        'override_status'      => $ov_status,
        'override_jam_mulai'   => $ov_jm,
        'override_jam_selesai' => $ov_js,
        'override_catatan'     => $ov_cat,
        'updated_at'           => $now_sql,
    );

    if (!empty($data['isEdit'])) {
        $id_kelas = trim((string) ($data['id_kelas'] ?? ''));
        $existing = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['kelas']} WHERE id_kelas = %s LIMIT 1", $id_kelas), ARRAY_A);
        if (!$existing) {
            return mdta_rest_err('mdta_not_found', 'Data kelas yang akan diubah tidak ditemukan.', 404);
        }
        $dup = $wpdb->get_var(
            $wpdb->prepare("SELECT id_kelas FROM {$tables['kelas']} WHERE LOWER(nama_kelas) = LOWER(%s) AND id_kelas <> %s LIMIT 1", $nama_kelas, $existing['id_kelas'])
        );
        if ($dup) {
            return mdta_rest_err('mdta_duplicate', 'Nama kelas "' . $nama_kelas . '" sudah terdaftar.', 409);
        }
        $old_name = trim((string) ($existing['nama_kelas'] ?? ''));
        $wpdb->update($tables['kelas'], $row_in, array('id_kelas' => $existing['id_kelas']));

        if ($old_name !== '' && strcasecmp($old_name, $nama_kelas) !== 0) {
            $wpdb->update($tables['santri'], array('kelas' => $nama_kelas), array('kelas' => $old_name));
            foreach ((array) $wpdb->get_results("SELECT id_user, kelas_ampu FROM {$tables['users']} WHERE role = 'guru'", ARRAY_A) as $u) {
                $list    = mdta_parse_kelas_ampu($u['kelas_ampu'] ?? '');
                $changed = false;
                $next    = array();
                foreach ($list as $k) {
                    if (strcasecmp($k, $old_name) === 0) {
                        $changed = true;
                        $next[]  = $nama_kelas;
                    } else {
                        $next[] = $k;
                    }
                }
                if ($changed) {
                    $wpdb->update($tables['users'], array('kelas_ampu' => implode(', ', $next)), array('id_user' => $u['id_user']));
                }
            }
        }

        return mdta_rest_ok(array_merge($row_in, array(
            'id_kelas'     => $existing['id_kelas'],
            'created_at'   => mdta_normalize_iso_date($existing['created_at'] ?? ''),
            'renamed_from' => ($old_name !== '' && strcasecmp($old_name, $nama_kelas) !== 0) ? $old_name : '',
            'updated'      => true,
            'sync_ts'      => mdta_bump_sync_version(),
        )), 'Data kelas diperbarui.');
    }

    $dup_new = $wpdb->get_var($wpdb->prepare("SELECT id_kelas FROM {$tables['kelas']} WHERE LOWER(nama_kelas) = LOWER(%s) LIMIT 1", $nama_kelas));
    if ($dup_new) {
        return mdta_rest_err('mdta_duplicate', 'Nama kelas "' . $nama_kelas . '" sudah terdaftar.', 409);
    }

    $new_id = mdta_next_seq_id($tables['kelas'], 'id_kelas', 'KLS-', 3);
    $wpdb->insert($tables['kelas'], array_merge($row_in, array(
        'id_kelas'   => $new_id,
        'created_at' => $today,
    )));

    return mdta_rest_ok(array_merge($row_in, array(
        'id_kelas'   => $new_id,
        'created_at' => $today,
        'created'    => true,
        'sync_ts'    => mdta_bump_sync_version(),
    )), 'Kelas baru berhasil disimpan.', 201);
}

function mdta_rest_save_kelas_mapping(WP_REST_Request $req) {
    global $wpdb;
    $tables     = mdta_get_table_names();
    $payload    = (array) $req->get_json_params();
    $data       = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $nama_kelas = trim((string) ($data['nama_kelas'] ?? ''));
    if ($nama_kelas === '') {
        return mdta_rest_err('mdta_validation', 'Nama kelas wajib diisi.', 400);
    }

    $target_ids = array_flip(array_filter(array_map('strval', (array) ($data['guru_ids'] ?? array()))));
    $users      = (array) $wpdb->get_results("SELECT id_user, username, role, kelas_ampu FROM {$tables['users']}", ARRAY_A);
    $updated    = 0;

    foreach ($users as $u) {
        if (strtolower((string) $u['role']) === 'admin') {
            continue;
        }
        $should_assign = isset($target_ids[$u['id_user']]) || isset($target_ids[$u['username']]);
        $curr          = mdta_parse_kelas_ampu($u['kelas_ampu'] ?? '');
        $has_class     = mdta_is_kelas_allowed($nama_kelas, $curr);
        $next          = $curr;

        if ($should_assign && !$has_class) {
            $next[] = $nama_kelas;
        } elseif (!$should_assign && $has_class) {
            $next = array_values(array_filter($curr, function ($k) use ($nama_kelas) {
                return strcasecmp($k, $nama_kelas) !== 0;
            }));
        } else {
            continue;
        }

        $wpdb->update($tables['users'], array('kelas_ampu' => implode(', ', $next)), array('id_user' => $u['id_user']));
        $updated++;
    }

    return mdta_rest_ok(array(
        'nama_kelas'   => $nama_kelas,
        'updatedCount' => $updated,
        'sync_ts'      => mdta_bump_sync_version(),
    ), 'Pemetaan guru kelas berhasil disimpan.');
}

function mdta_rest_save_kelas_santri(WP_REST_Request $req) {
    global $wpdb;
    $tables     = mdta_get_table_names();
    $payload    = (array) $req->get_json_params();
    $data       = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $nama_kelas = trim((string) ($data['nama_kelas'] ?? ''));
    if ($nama_kelas === '') {
        return mdta_rest_err('mdta_validation', 'Nama kelas wajib diisi.', 400);
    }

    $target_ids = array_flip(array_filter(array_map('strval', (array) ($data['santri_ids'] ?? array()))));
    $rows       = (array) $wpdb->get_results("SELECT id_santri, kelas FROM {$tables['santri']}", ARRAY_A);
    $updated    = 0;

    foreach ($rows as $s) {
        $should = isset($target_ids[$s['id_santri']]);
        $curr   = mdta_parse_kelas_ampu($s['kelas'] ?? '');
        $has    = mdta_is_kelas_allowed($nama_kelas, $curr);
        $next   = $curr;

        if ($should && !$has) {
            $next[] = $nama_kelas;
        } elseif (!$should && $has) {
            $next = array_values(array_filter($curr, function ($k) use ($nama_kelas) {
                return strcasecmp($k, $nama_kelas) !== 0;
            }));
        } else {
            continue;
        }
        $wpdb->update($tables['santri'], array('kelas' => implode(', ', $next)), array('id_santri' => $s['id_santri']));
        $updated++;
    }

    return mdta_rest_ok(array(
        'nama_kelas'   => $nama_kelas,
        'updatedCount' => $updated,
        'sync_ts'      => mdta_bump_sync_version(),
    ), 'Anggota santri kelas berhasil disimpan.');
}

function mdta_rest_bulk_move_santri(WP_REST_Request $req) {
    global $wpdb;
    $tables       = mdta_get_table_names();
    $payload      = (array) $req->get_json_params();
    $data         = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $ids          = array_values(array_filter(array_map('strval', (array) ($data['ids'] ?? array()))));
    $target_kelas = trim((string) ($data['target_kelas'] ?? $data['kelas'] ?? ''));

    if (empty($ids)) {
        return mdta_rest_err('mdta_validation', 'Pilih minimal satu santri untuk dipindahkan.', 400);
    }
    if ($target_kelas === '') {
        return mdta_rest_err('mdta_validation', 'Kelas tujuan wajib dipilih.', 400);
    }

    $updated = 0;
    foreach ($ids as $sid) {
        $res = $wpdb->update($tables['santri'], array('kelas' => $target_kelas), array('id_santri' => $sid));
        if ($res !== false) {
            $updated += (int) $res;
        }
    }

    return mdta_rest_ok(array(
        'updatedCount' => $updated,
        'target_kelas' => $target_kelas,
        'sync_ts'      => mdta_bump_sync_version(),
    ), 'Kelas santri berhasil diperbarui.');
}

function mdta_rest_save_santri(WP_REST_Request $req) {
    global $wpdb;
    $tables  = mdta_get_table_names();
    $payload = (array) $req->get_json_params();

    if (($payload['_op'] ?? '') === 'delete') {
        $id_santri = trim((string) ($payload['id_santri'] ?? ''));
        if ($id_santri === '') {
            return mdta_rest_err('mdta_invalid_id', 'ID santri tidak valid.', 400);
        }
        $deleted = $wpdb->delete($tables['santri'], array('id_santri' => $id_santri), array('%s'));
        if (!$deleted) {
            return mdta_rest_err('mdta_not_found', 'Data santri tidak ditemukan.', 404);
        }
        return mdta_rest_ok(array('deletedId' => $id_santri, 'sync_ts' => mdta_bump_sync_version()), 'Data santri dihapus.');
    }

    $data         = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $nama_lengkap = trim((string) ($data['nama_lengkap'] ?? ''));
    if ($nama_lengkap === '') {
        return mdta_rest_err('mdta_validation', 'Nama lengkap santri wajib diisi.', 400);
    }

    $now_wib = mdta_wib_now();
    $today   = $now_wib->format('Y-m-d');
    $now_sql = $now_wib->format('Y-m-d H:i:s');

    $fields = array(
        'nama_lengkap'      => $nama_lengkap,
        'nama_ayah_kandung' => trim((string) ($data['nama_ayah_kandung'] ?? '')),
        'nis'               => trim((string) ($data['nis'] ?? '')),
        'nik'               => preg_replace('/\s+/', '', trim((string) ($data['nik'] ?? ''))),
        'tempat_lahir'      => trim((string) ($data['tempat_lahir'] ?? '')),
        'tanggal_lahir'     => mdta_normalize_iso_date($data['tanggal_lahir'] ?? ''),
        'kelas'             => trim((string) ($data['kelas'] ?? '')),
        'no_wa_ortu'        => trim((string) ($data['no_wa_ortu'] ?? '')),
        'status'            => strtolower(trim((string) ($data['status'] ?? 'aktif'))),
        'updated_at'        => $now_sql,
    );

    if (!empty($data['isEdit'])) {
        $id_santri = trim((string) ($data['id_santri'] ?? ''));
        $existing  = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['santri']} WHERE id_santri = %s LIMIT 1", $id_santri), ARRAY_A);
        if (!$existing) {
            return mdta_rest_err('mdta_not_found', 'Data santri tidak ditemukan.', 404);
        }
        $qr_token            = trim((string) ($data['qr_token'] ?? '')) ?: ($existing['qr_token'] ?: 'QR-MDTA-' . preg_replace('/[^a-zA-Z0-9]/', '', $existing['id_santri']));
        $fields['qr_token']  = $qr_token;
        $wpdb->update($tables['santri'], $fields, array('id_santri' => $existing['id_santri']));

        return mdta_rest_ok(array_merge($fields, array(
            'id_santri'  => $existing['id_santri'],
            'created_at' => mdta_normalize_iso_date($existing['created_at'] ?? ''),
            'updated'    => true,
            'sync_ts'    => mdta_bump_sync_version(),
        )), 'Data santri diperbarui.');
    }

    $id_santri = mdta_next_seq_id($tables['santri'], 'id_santri', 'S-', 3);
    $qr_token  = trim((string) ($data['qr_token'] ?? '')) ?: ('QR-MDTA-' . preg_replace('/[^a-zA-Z0-9]/', '', $id_santri));
    $qr_exists = $wpdb->get_var($wpdb->prepare("SELECT id_santri FROM {$tables['santri']} WHERE qr_token = %s LIMIT 1", $qr_token));
    if ($qr_exists) {
        $qr_token .= '-' . substr((string) time(), -4);
    }

    $fields['id_santri']  = $id_santri;
    $fields['qr_token']   = $qr_token;
    $fields['created_at'] = $today;
    $wpdb->insert($tables['santri'], $fields);

    return mdta_rest_ok(array_merge($fields, array(
        'created' => true,
        'sync_ts' => mdta_bump_sync_version(),
    )), 'Santri baru berhasil didaftarkan.', 201);
}

function mdta_rest_save_presensi(WP_REST_Request $req) {
    global $wpdb;
    $tables    = mdta_get_table_names();
    $scope     = mdta_get_guru_scope($req);
    $payload   = (array) $req->get_json_params();
    $raw_data  = array_key_exists('data', $payload) ? $payload['data'] : $payload;
    $is_batch  = is_array($raw_data) && (array_keys($raw_data) === range(0, count($raw_data) - 1));
    $raw_items = $is_batch ? $raw_data : array($raw_data);

    if (empty($raw_items)) {
        return mdta_rest_err('mdta_validation', 'Daftar presensi yang dikirim kosong.', 400);
    }
    if (!empty($scope['is_guru']) && empty($scope['kelas_ampu'])) {
        return mdta_rest_err('mdta_no_class_scope', 'Akun guru Anda belum dipetakan ke kelas mana pun.', 403);
    }

    $prepared = array();
    foreach ($raw_items as $item) {
        if (!is_array($item)) {
            continue;
        }
        $santri = null;
        if (!empty($item['id_santri'])) {
            $santri = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['santri']} WHERE id_santri = %s LIMIT 1", $item['id_santri']), ARRAY_A);
        } elseif (!empty($item['qr_token'])) {
            $santri = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['santri']} WHERE LOWER(qr_token) = LOWER(%s) LIMIT 1", $item['qr_token']), ARRAY_A);
        } elseif (!empty($item['nama_santri'])) {
            $santri = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['santri']} WHERE LOWER(nama_lengkap) = LOWER(%s) LIMIT 1", $item['nama_santri']), ARRAY_A);
        }
        if (!$santri) {
            return mdta_rest_err('mdta_santri_not_found', 'Data santri tidak ditemukan di database.', 404);
        }
        if (!empty($scope['is_guru']) && !mdta_is_kelas_allowed($santri['kelas'], $scope['kelas_ampu'])) {
            return mdta_rest_err('mdta_forbidden', 'Akses ditolak: Santri berada di luar kelas ampu Anda.', 403);
        }
        $prepared[] = array('item' => $item, 'santri' => $santri);
    }

    $now_wib       = mdta_wib_now();
    $def_tgl       = $now_wib->format('Y-m-d');
    $def_waktu     = $now_wib->format('H:i:s');
    $now_sql       = $now_wib->format('Y-m-d H:i:s');
    $created_count = 0;
    $updated_count = 0;
    $saved_items   = array();

    foreach ($prepared as $pair) {
        $item   = $pair['item'];
        $santri = $pair['santri'];

        $tanggal = mdta_normalize_iso_date($item['tanggal'] ?? '') ?: $def_tgl;
        $waktu   = trim((string) ($item['waktu'] ?? '')) ?: $def_waktu;
        $status  = trim((string) ($item['status'] ?? 'Hadir')) ?: 'Hadir';
        $metode  = trim((string) ($item['metode'] ?? 'Manual')) ?: 'Manual';
        $catatan = trim((string) ($item['catatan'] ?? ''));

        $req_classes    = mdta_parse_kelas_ampu($item['kelas'] ?? '');
        $santri_classes = mdta_parse_kelas_ampu($santri['kelas'] ?? '');
        $target_kelas   = !empty($req_classes) ? $req_classes[0] : ($santri_classes[0] ?? '');
        if (!empty($scope['is_guru'])) {
            foreach ($santri_classes as $sc) {
                if (mdta_is_kelas_allowed($sc, $scope['kelas_ampu'])) {
                    $target_kelas = !empty($req_classes) && mdta_is_kelas_allowed($req_classes[0], $scope['kelas_ampu'])
                        ? $req_classes[0]
                        : $sc;
                    break;
                }
            }
        }
        $kat = mdta_resolve_kategori_program($target_kelas, $item['kategori_program'] ?? '');

        $existing = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT * FROM {$tables['presensi']} WHERE tanggal = %s AND id_santri = %s AND LOWER(kelas) = LOWER(%s) LIMIT 1",
                $tanggal,
                $santri['id_santri'],
                $target_kelas
            ),
            ARRAY_A
        );

        if ($existing) {
            $id_presensi = $existing['id_presensi'];
            $id_guru     = !empty($item['id_guru_piket']) ? (string) $item['id_guru_piket'] : (string) $existing['id_guru_piket'];
            $nama_guru   = !empty($item['nama_guru_piket']) ? (string) $item['nama_guru_piket'] : (string) $existing['nama_guru_piket'];
            $wpdb->update(
                $tables['presensi'],
                array(
                    'waktu'            => $waktu,
                    'nama_santri'      => $santri['nama_lengkap'],
                    'kategori_program' => $kat,
                    'status'           => $status,
                    'id_guru_piket'    => $id_guru,
                    'nama_guru_piket'  => $nama_guru,
                    'metode'           => $metode,
                    'catatan'          => $catatan,
                    'updated_at'       => $now_sql,
                ),
                array('id_presensi' => $id_presensi)
            );
            $updated_count++;
            $saved_items[] = array(
                'id_presensi' => $id_presensi,
                'tanggal'     => $tanggal,
                'waktu'       => $waktu,
                'id_santri'   => $santri['id_santri'],
                'santri'      => $santri['nama_lengkap'],
                'nama_santri' => $santri['nama_lengkap'],
                'kelas'       => $target_kelas,
                'status'      => $status,
                'metode'      => $metode,
                'catatan'     => $catatan,
                'updated'     => true,
            );
        } else {
            $id_presensi = mdta_next_seq_id($tables['presensi'], 'id_presensi', 'PRS-', 4);
            $id_guru     = (string) ($item['id_guru_piket'] ?? $scope['id_user'] ?? '');
            $nama_guru   = (string) ($item['nama_guru_piket'] ?? ($scope['user']['nama_lengkap'] ?? ''));
            $wpdb->insert($tables['presensi'], array(
                'id_presensi'      => $id_presensi,
                'tanggal'          => $tanggal,
                'waktu'            => $waktu,
                'id_santri'        => $santri['id_santri'],
                'nama_santri'      => $santri['nama_lengkap'],
                'kelas'            => $target_kelas,
                'kategori_program' => $kat,
                'status'           => $status,
                'id_guru_piket'    => $id_guru,
                'nama_guru_piket'  => $nama_guru,
                'metode'           => $metode,
                'catatan'          => $catatan,
                'updated_at'       => $now_sql,
            ));
            $created_count++;
            $saved_items[] = array(
                'id_presensi' => $id_presensi,
                'tanggal'     => $tanggal,
                'waktu'       => $waktu,
                'id_santri'   => $santri['id_santri'],
                'santri'      => $santri['nama_lengkap'],
                'nama_santri' => $santri['nama_lengkap'],
                'kelas'       => $target_kelas,
                'status'      => $status,
                'metode'      => $metode,
                'catatan'     => $catatan,
                'updated'     => false,
            );
        }
    }

    $sync_ts = mdta_bump_sync_version();
    if (!$is_batch && !empty($saved_items)) {
        return mdta_rest_ok(array_merge($saved_items[0], array(
            'savedCount'   => 1,
            'createdCount' => $created_count,
            'updatedCount' => $updated_count,
            'items'        => $saved_items,
            'sync_ts'      => $sync_ts,
        )), 'Presensi berhasil dicatat.');
    }

    return mdta_rest_ok(array(
        'savedCount'   => count($saved_items),
        'createdCount' => $created_count,
        'updatedCount' => $updated_count,
        'items'        => $saved_items,
        'sync_ts'      => $sync_ts,
    ), 'Presensi kelas berhasil disimpan.');
}

function mdta_rest_clear_presensi_harian(WP_REST_Request $req) {
    global $wpdb;
    $tables   = mdta_get_table_names();
    $scope    = mdta_get_guru_scope($req);
    $payload  = (array) $req->get_json_params();
    $src      = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $tanggal  = mdta_normalize_iso_date($src['tanggal'] ?? '') ?: mdta_wib_today();
    $kelas    = trim((string) ($src['kelas'] ?? ''));
    $has_kls  = ($kelas !== '' && strtolower($kelas) !== 'semua kelas');

    if (!empty($scope['is_guru'])) {
        if (empty($scope['kelas_ampu'])) {
            return mdta_rest_err('mdta_no_class_scope', 'Akun guru belum dipetakan ke kelas mana pun.', 403);
        }
        if ($has_kls && !mdta_is_kelas_allowed($kelas, $scope['kelas_ampu'])) {
            return mdta_rest_err('mdta_forbidden', 'Akses ditolak untuk kelas di luar kelas ampu.', 403);
        }
    }

    $rows = (array) $wpdb->get_results($wpdb->prepare("SELECT id_presensi, kelas FROM {$tables['presensi']} WHERE tanggal = %s", $tanggal), ARRAY_A);
    $del  = 0;
    foreach ($rows as $r) {
        if (!empty($scope['is_guru']) && !mdta_is_kelas_allowed($r['kelas'], $scope['kelas_ampu'])) {
            continue;
        }
        if ($has_kls && strcasecmp($r['kelas'], $kelas) !== 0) {
            continue;
        }
        $del += (int) $wpdb->delete($tables['presensi'], array('id_presensi' => $r['id_presensi']), array('%s'));
    }

    return mdta_rest_ok(array(
        'deletedCount' => $del,
        'tanggal'      => $tanggal,
        'sync_ts'      => mdta_bump_sync_version(),
    ), 'Log presensi harian dibersihkan.');
}

function mdta_rest_save_absensi_guru(WP_REST_Request $req) {
    global $wpdb;
    $tables  = mdta_get_table_names();
    $scope   = mdta_get_guru_scope($req);
    $payload = (array) $req->get_json_params();
    $data    = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;

    $now_wib = mdta_wib_now();
    $tanggal = mdta_normalize_iso_date($data['tanggal'] ?? '') ?: $now_wib->format('Y-m-d');
    $waktu   = trim((string) ($data['waktu_masuk'] ?? '')) ?: $now_wib->format('H:i:s');
    $now_sql = $now_wib->format('Y-m-d H:i:s');
    $id_guru = trim((string) ($data['id_guru'] ?? $scope['id_user'] ?? ''));
    $nama    = trim((string) ($data['nama_guru'] ?? ($scope['user']['nama_lengkap'] ?? '')));
    $kelas   = trim((string) ($data['kelas'] ?? ''));
    $kat     = mdta_resolve_kategori_program($kelas, $data['kategori_program'] ?? '');
    $status  = trim((string) ($data['status'] ?? 'Hadir Mengajar'));
    $materi  = trim((string) ($data['materi_diajarkan'] ?? ''));
    $ket     = trim((string) ($data['keterangan'] ?? ''));

    if ($id_guru === '' && $nama === '') {
        return mdta_rest_err('mdta_validation', 'Identitas guru wajib diisi.', 400);
    }
    if ($kelas === '') {
        return mdta_rest_err('mdta_validation', 'Pilih kelas terlebih dahulu.', 400);
    }
    if ($materi === '' && $status === 'Hadir Mengajar') {
        return mdta_rest_err('mdta_validation', 'Laporan materi yang diajarkan wajib diisi.', 400);
    }

    $existing = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT * FROM {$tables['absensi_guru']} WHERE tanggal = %s AND id_guru = %s AND LOWER(kelas) = LOWER(%s) LIMIT 1",
            $tanggal,
            $id_guru,
            $kelas
        ),
        ARRAY_A
    );

    if ($existing) {
        $id_absen = $existing['id_absen_guru'];
        $wpdb->update($tables['absensi_guru'], array(
            'waktu_masuk'      => $waktu,
            'nama_guru'        => $nama,
            'kategori_program' => $kat,
            'status'           => $status,
            'materi_diajarkan' => $materi,
            'keterangan'       => $ket,
            'updated_at'       => $now_sql,
        ), array('id_absen_guru' => $id_absen));
        $status_cek = (string) ($existing['status_cek'] ?? 'Belum Dicek');
        $catatan_ks = (string) ($existing['catatan_kepsek'] ?? '');
    } else {
        $id_absen   = mdta_next_seq_id($tables['absensi_guru'], 'id_absen_guru', 'ABG-', 4);
        $status_cek = 'Belum Dicek';
        $catatan_ks = '';
        $wpdb->insert($tables['absensi_guru'], array(
            'id_absen_guru'    => $id_absen,
            'tanggal'          => $tanggal,
            'waktu_masuk'      => $waktu,
            'id_guru'          => $id_guru,
            'nama_guru'        => $nama,
            'kelas'            => $kelas,
            'kategori_program' => $kat,
            'status'           => $status,
            'materi_diajarkan' => $materi,
            'keterangan'       => $ket,
            'status_cek'       => $status_cek,
            'catatan_kepsek'   => '',
            'updated_at'       => $now_sql,
        ));
    }

    return mdta_rest_ok(array(
        'id_absen_guru'    => $id_absen,
        'tanggal'          => $tanggal,
        'waktu_masuk'      => $waktu,
        'id_guru'          => $id_guru,
        'nama_guru'        => $nama,
        'kelas'            => $kelas,
        'kategori_program' => $kat,
        'status'           => $status,
        'materi_diajarkan' => $materi,
        'keterangan'       => $ket,
        'status_cek'       => $status_cek,
        'catatan_kepsek'   => $catatan_ks,
        'updated'          => (bool) $existing,
        'sync_ts'          => mdta_bump_sync_version(),
    ), 'Absensi dan laporan materi guru tersimpan.');
}

function mdta_rest_verifikasi_absensi_guru(WP_REST_Request $req) {
    global $wpdb;
    $tables  = mdta_get_table_names();
    $payload = (array) $req->get_json_params();
    $data    = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;
    $id      = trim((string) ($data['id_absen_guru'] ?? ''));
    if ($id === '') {
        return mdta_rest_err('mdta_validation', 'ID absensi guru wajib diisi.', 400);
    }
    $existing = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['absensi_guru']} WHERE id_absen_guru = %s LIMIT 1", $id), ARRAY_A);
    if (!$existing) {
        return mdta_rest_err('mdta_not_found', 'Catatan absensi guru tidak ditemukan.', 404);
    }

    $next_cek = trim((string) ($data['status_cek'] ?? 'Sudah Dicek'));
    $next_cat = array_key_exists('catatan_kepsek', $data) ? trim((string) $data['catatan_kepsek']) : (string) $existing['catatan_kepsek'];
    $wpdb->update($tables['absensi_guru'], array(
        'status_cek'     => $next_cek,
        'catatan_kepsek' => $next_cat,
    ), array('id_absen_guru' => $id));

    return mdta_rest_ok(array(
        'id_absen_guru'  => $id,
        'status_cek'     => $next_cek,
        'catatan_kepsek' => $next_cat,
        'sync_ts'        => mdta_bump_sync_version(),
    ), 'Status pengecekan guru diperbarui.');
}

function mdta_rest_save_nilai_uas(WP_REST_Request $req) {
    global $wpdb;
    $tables  = mdta_get_table_names();
    $scope   = mdta_get_guru_scope($req);
    $payload = (array) $req->get_json_params();

    if (($payload['_op'] ?? '') === 'delete') {
        $id_uas   = trim((string) ($payload['id_uas'] ?? ($payload['data']['id_uas'] ?? '')));
        $existing = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['nilai_uas']} WHERE id_uas = %s LIMIT 1", $id_uas), ARRAY_A);
        if (!$existing) {
            return mdta_rest_err('mdta_not_found', 'Data nilai UAS tidak ditemukan.', 404);
        }
        if (!empty($scope['is_guru']) && !mdta_is_kelas_allowed($existing['kelas'], $scope['kelas_ampu'])) {
            return mdta_rest_err('mdta_forbidden', 'Akses ditolak untuk nilai UAS di luar kelas ampu.', 403);
        }
        $wpdb->delete($tables['nilai_uas'], array('id_uas' => $id_uas), array('%s'));
        return mdta_rest_ok(array('deletedId' => $id_uas, 'sync_ts' => mdta_bump_sync_version()), 'Nilai UAS berhasil dihapus.');
    }

    $raw_data  = array_key_exists('data', $payload) ? $payload['data'] : $payload;
    $is_batch  = is_array($raw_data) && (array_keys($raw_data) === range(0, count($raw_data) - 1));
    $raw_items = $is_batch ? $raw_data : array($raw_data);
    if (empty($raw_items)) {
        return mdta_rest_err('mdta_validation', 'Tidak ada data nilai UAS untuk disimpan.', 400);
    }

    $today   = mdta_wib_today();
    $saved   = array();
    $created = 0;
    $updated = 0;

    foreach ($raw_items as $item) {
        if (!is_array($item)) {
            continue;
        }
        $kelas   = trim((string) ($item['kelas'] ?? ''));
        $periode = trim((string) ($item['periode'] ?? 'Ganjil 2026/2027')) ?: 'Ganjil 2026/2027';
        $nama    = trim((string) ($item['nama_santri'] ?? ''));
        $id_s    = trim((string) ($item['id_santri'] ?? ''));

        if ($nama === '') {
            return mdta_rest_err('mdta_validation', 'Nama santri pada data nilai UAS wajib diisi.', 400);
        }
        if (!empty($scope['is_guru']) && !mdta_is_kelas_allowed($kelas, $scope['kelas_ampu'])) {
            return mdta_rest_err('mdta_forbidden', 'Akses ditolak: kelas di luar kelas ampu Anda.', 403);
        }

        $existing = null;
        if (!empty($item['id_uas'])) {
            $existing = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['nilai_uas']} WHERE id_uas = %s LIMIT 1", $item['id_uas']), ARRAY_A);
        }
        if (!$existing && $id_s !== '') {
            $existing = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM {$tables['nilai_uas']} WHERE periode = %s AND id_santri = %s AND LOWER(kelas) = LOWER(%s) LIMIT 1",
                $periode,
                $id_s,
                $kelas
            ), ARRAY_A);
        }
        if (!$existing && $nama !== '') {
            $existing = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM {$tables['nilai_uas']} WHERE periode = %s AND LOWER(nama_santri) = LOWER(%s) AND LOWER(kelas) = LOWER(%s) LIMIT 1",
                $periode,
                $nama,
                $kelas
            ), ARRAY_A);
        }

        $kat   = mdta_resolve_kategori_program($kelas, $item['kategori_program'] ?? '');
        $row_d = array(
            'id_santri'        => $id_s,
            'nama_santri'      => $nama,
            'kelas'            => $kelas,
            'kategori_program' => $kat,
            'periode'          => $periode,
            'skema_soal'       => (string) ($item['skema_soal'] ?? ''),
            'pg_benar'         => mdta_parse_num($item['pg_benar'] ?? 0),
            'essay_benar'      => mdta_parse_num($item['essay_benar'] ?? 0),
            'setengah_benar'   => mdta_parse_num($item['setengah_benar'] ?? 0),
            'nilai_uas'        => mdta_parse_num($item['nilai_uas'] ?? 0),
            'id_guru'          => (string) ($item['id_guru'] ?? $scope['id_user'] ?? ''),
            'updated_at'       => $today,
        );

        if ($existing) {
            $id_uas = $existing['id_uas'];
            $wpdb->update($tables['nilai_uas'], $row_d, array('id_uas' => $id_uas));
            $updated++;
            $saved[] = array_merge($row_d, array('id_uas' => $id_uas, 'updated' => true));
        } else {
            $id_uas = mdta_next_seq_id($tables['nilai_uas'], 'id_uas', 'UAS-', 3);
            $wpdb->insert($tables['nilai_uas'], array_merge($row_d, array('id_uas' => $id_uas)));
            $created++;
            $saved[] = array_merge($row_d, array('id_uas' => $id_uas, 'updated' => false));
        }
    }

    $sync_ts = mdta_bump_sync_version();
    if (!$is_batch && !empty($saved)) {
        return mdta_rest_ok(array_merge($saved[0], array(
            'savedCount'   => 1,
            'createdCount' => $created,
            'updatedCount' => $updated,
            'items'        => $saved,
            'sync_ts'      => $sync_ts,
        )), 'Nilai UAS tersimpan.');
    }

    return mdta_rest_ok(array(
        'savedCount'   => count($saved),
        'createdCount' => $created,
        'updatedCount' => $updated,
        'items'        => $saved,
        'sync_ts'      => $sync_ts,
    ), 'Semua nilai UAS berhasil disimpan.');
}

function mdta_rest_save_nilai_raport(WP_REST_Request $req) {
    global $wpdb;
    $tables   = mdta_get_table_names();
    $scope    = mdta_get_guru_scope($req);
    $payload  = (array) $req->get_json_params();
    $raw_data = array_key_exists('data', $payload) ? $payload['data'] : $payload;
    $list     = is_array($raw_data) && (array_keys($raw_data) === range(0, count($raw_data) - 1)) ? $raw_data : array($raw_data);

    if (!empty($scope['is_guru'])) {
        foreach ($list as $item) {
            $k = trim((string) ($item['kelas'] ?? ''));
            if ($k === '' || !mdta_is_kelas_allowed($k, $scope['kelas_ampu'])) {
                return mdta_rest_err('mdta_forbidden', 'Akses ditolak: kelas nilai raport di luar kelas ampu Anda.', 403);
            }
        }
    }

    $today = mdta_wib_today();
    $saved = array();

    foreach ($list as $item) {
        if (!is_array($item)) {
            continue;
        }
        $nama    = trim((string) ($item['nama_santri'] ?? ''));
        $kelas   = trim((string) ($item['kelas'] ?? ''));
        $periode = trim((string) ($item['periode'] ?? 'Ganjil 2026/2027')) ?: 'Ganjil 2026/2027';
        $id_s    = trim((string) ($item['id_santri'] ?? ''));
        if ($nama === '') {
            continue;
        }

        $nh = mdta_parse_num($item['n_harian'] ?? 0);
        $nu = mdta_parse_num($item['n_uas'] ?? 0);
        $nk = mdta_parse_num($item['n_kehadiran'] ?? 0);
        $bh = mdta_parse_num($item['bobot_harian'] ?? 40, 40);
        $bu = mdta_parse_num($item['bobot_uas'] ?? 40, 40);
        $bk = mdta_parse_num($item['bobot_kehadiran'] ?? 20, 20);
        $bs = ($bh + $bu + $bk) ?: 100;
        $na = round((($nh * $bh) + ($nu * $bu) + ($nk * $bk)) / $bs, 2);
        $pr = mdta_compute_raport_grade($na);
        $kat = mdta_resolve_kategori_program($kelas, $item['kategori_program'] ?? '');

        $existing = null;
        if (!empty($item['id_raport'])) {
            $existing = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['nilai_raport']} WHERE id_raport = %s LIMIT 1", $item['id_raport']), ARRAY_A);
        }
        if (!$existing && $id_s !== '') {
            $existing = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM {$tables['nilai_raport']} WHERE periode = %s AND id_santri = %s AND LOWER(kelas) = LOWER(%s) LIMIT 1",
                $periode,
                $id_s,
                $kelas
            ), ARRAY_A);
        }
        if (!$existing && $nama !== '') {
            $existing = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM {$tables['nilai_raport']} WHERE periode = %s AND LOWER(nama_santri) = LOWER(%s) AND LOWER(kelas) = LOWER(%s) LIMIT 1",
                $periode,
                $nama,
                $kelas
            ), ARRAY_A);
        }

        $row_d = array(
            'id_santri'        => $id_s,
            'nama_santri'      => $nama,
            'kelas'            => $kelas,
            'kategori_program' => $kat,
            'periode'          => $periode,
            'n_harian'         => $nh,
            'n_uas'            => $nu,
            'n_kehadiran'      => $nk,
            'bobot_harian'     => $bh,
            'bobot_uas'        => $bu,
            'bobot_kehadiran'  => $bk,
            'n_akhir'          => $na,
            'grade'            => $pr['grade'],
            'keterangan'       => $pr['keterangan'],
            'updated_at'       => $today,
        );

        if ($existing) {
            $id_raport = $existing['id_raport'];
            $wpdb->update($tables['nilai_raport'], $row_d, array('id_raport' => $id_raport));
        } else {
            $id_raport = mdta_next_seq_id($tables['nilai_raport'], 'id_raport', 'RPT-', 3);
            $wpdb->insert($tables['nilai_raport'], array_merge($row_d, array('id_raport' => $id_raport)));
        }

        $saved[] = array(
            'id_raport'   => $id_raport,
            'id_santri'   => $id_s,
            'nama_santri' => $nama,
            'kelas'       => $kelas,
            'periode'     => $periode,
            'n_akhir'     => $na,
            'grade'       => $pr['grade'],
        );
    }

    return mdta_rest_ok(array(
        'savedCount' => count($saved),
        'items'      => $saved,
        'sync_ts'    => mdta_bump_sync_version(),
    ), 'Nilai raport tersimpan.');
}

/* ============================================================================
 * UPLOAD MEDIA LOKAL (wp_handle_upload -> wp-content/uploads/mdta/)
 * ============================================================================ */

function mdta_custom_upload_subdir($dirs) {
    $dirs['subdir'] = '/mdta';
    $dirs['path']   = $dirs['basedir'] . '/mdta';
    $dirs['url']    = $dirs['baseurl'] . '/mdta';
    return $dirs;
}

function mdta_process_media_upload($file_info, $base64_str = '', $filename = '', $mime_type = 'application/pdf') {
    if (!function_exists('wp_handle_upload')) {
        require_once ABSPATH . 'wp-admin/includes/file.php';
    }

    $allowed_mimes = array(
        'pdf'  => 'application/pdf',
        'jpg|jpeg|jpe' => 'image/jpeg',
        'png'  => 'image/png',
        'webp' => 'image/webp',
    );

    add_filter('upload_dir', 'mdta_custom_upload_subdir');
    try {
        if (!empty($file_info) && is_array($file_info) && !empty($file_info['tmp_name'])) {
            $res = wp_handle_upload($file_info, array(
                'test_form' => false,
                'mimes'     => $allowed_mimes,
            ));
            return $res;
        }

        if ($base64_str !== '' && $filename !== '') {
            $clean_b64 = $base64_str;
            if (preg_match('/^data:([^;]+);base64,(.+)$/', $base64_str, $m)) {
                $mime_type = $m[1] ?: $mime_type;
                $clean_b64 = $m[2];
            }
            $bytes = base64_decode($clean_b64, true);
            if ($bytes === false || strlen($bytes) === 0) {
                return array('error' => 'Konten base64 berkas tidak valid.');
            }
            if (strlen($bytes) > 10 * 1024 * 1024) {
                return array('error' => 'Ukuran berkas melebihi batas maksimal 10 MB.');
            }

            $safe_name = sanitize_file_name($filename);
            $tmp_path  = wp_tempnam($safe_name);
            if (!$tmp_path || file_put_contents($tmp_path, $bytes) === false) {
                return array('error' => 'Gagal menyiapkan berkas sementara di server.');
            }

            $file_array = array(
                'name'     => $safe_name,
                'type'     => $mime_type,
                'tmp_name' => $tmp_path,
                'error'    => 0,
                'size'     => strlen($bytes),
            );

            if (function_exists('wp_handle_sideload')) {
                $res = wp_handle_sideload($file_array, array(
                    'test_form' => false,
                    'mimes'     => $allowed_mimes,
                ));
            } else {
                $res = wp_handle_upload($file_array, array(
                    'test_form' => false,
                    'mimes'     => $allowed_mimes,
                ));
            }
            if (file_exists($tmp_path)) {
                @unlink($tmp_path);
            }
            return $res;
        }
    } finally {
        remove_filter('upload_dir', 'mdta_custom_upload_subdir');
    }

    return array('error' => 'Tidak ada berkas yang diunggah.');
}

function mdta_rest_upload_media(WP_REST_Request $req) {
    global $wpdb;
    $tables      = mdta_get_table_names();
    $scope       = mdta_get_guru_scope($req);
    $file_params = $req->get_file_params();
    $json_params = (array) $req->get_json_params();
    $data        = isset($json_params['data']) && is_array($json_params['data']) ? $json_params['data'] : $json_params;

    $file_info   = !empty($file_params['file']) ? $file_params['file'] : null;
    $filename    = trim((string) ($data['filename'] ?? $req->get_param('filename') ?? ($file_info['name'] ?? 'dokumen.pdf')));
    $mime_type   = trim((string) ($data['mimeType'] ?? $req->get_param('mimeType') ?? ($file_info['type'] ?? 'application/pdf')));
    $b64         = (string) ($data['base64Content'] ?? '');
    $kategori    = trim((string) ($data['kategori'] ?? $req->get_param('kategori') ?? 'Arsip Resmi'));
    $judul       = trim((string) ($data['judul'] ?? $req->get_param('judul') ?? $filename));
    $uploader    = trim((string) ($data['diunggah_oleh'] ?? $req->get_param('diunggah_oleh') ?? ($scope['user']['nama_lengkap'] ?? 'Administrator')));

    $uploaded = mdta_process_media_upload($file_info, $b64, $filename, $mime_type);
    if (!is_array($uploaded) || !empty($uploaded['error'])) {
        return mdta_rest_err('mdta_upload_error', $uploaded['error'] ?? 'Gagal mengunggah berkas.', 400);
    }

    $now_wib = mdta_wib_now();
    $new_id  = mdta_next_seq_id($tables['dokumen'], 'id_dokumen', 'DOK-', 3);
    $url     = (string) ($uploaded['url'] ?? '');

    $wpdb->insert($tables['dokumen'], array(
        'id_dokumen'     => $new_id,
        'judul'          => $judul,
        'kategori'       => $kategori,
        'file_path'      => (string) ($uploaded['file'] ?? ''),
        'drive_id'       => $new_id,
        'drive_url'      => $url,
        'mime_type'      => (string) ($uploaded['type'] ?? $mime_type),
        'diunggah_oleh'  => $uploader,
        'tanggal_upload' => $now_wib->format('Y-m-d'),
        'created_at'     => $now_wib->format('Y-m-d H:i:s'),
    ));

    return mdta_rest_ok(array(
        'id_dokumen' => $new_id,
        'drive_id'   => $new_id,
        'drive_url'  => $url,
        'url'        => $url,
        'filename'   => basename((string) ($uploaded['file'] ?? $filename)),
        'mime_type'  => (string) ($uploaded['type'] ?? $mime_type),
        'sync_ts'    => mdta_bump_sync_version(),
    ), 'Berkas berhasil diunggah ke folder Media lokal WordPress.', 201);
}

function mdta_rest_update_profil_guru(WP_REST_Request $req) {
    global $wpdb;
    $tables  = mdta_get_table_names();
    $scope   = mdta_get_guru_scope($req);
    $payload = (array) $req->get_json_params();
    $data    = isset($payload['data']) && is_array($payload['data']) ? $payload['data'] : $payload;

    $target_id   = trim((string) ($data['id_user'] ?? $scope['id_user'] ?? ''));
    $target_user = trim((string) ($data['username'] ?? $scope['username'] ?? ''));

    if (!empty($scope['is_guru']) && $target_id !== '' && $target_id !== $scope['id_user']) {
        return mdta_rest_err('mdta_forbidden', 'Akses ditolak: hanya dapat memperbarui profil akun Anda sendiri.', 403);
    }

    $existing = null;
    if ($target_id !== '') {
        $existing = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['users']} WHERE id_user = %s LIMIT 1", $target_id), ARRAY_A);
    }
    if (!$existing && $target_user !== '') {
        $existing = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$tables['users']} WHERE LOWER(username) = LOWER(%s) LIMIT 1", $target_user), ARRAY_A);
    }
    if (!$existing) {
        return mdta_rest_err('mdta_not_found', 'Akun pengguna tidak ditemukan.', 404);
    }

    $foto_url = array_key_exists('foto_url', $data) ? trim((string) $data['foto_url']) : (string) ($existing['foto_url'] ?? '');
    if (!empty($data['foto_base64'])) {
        $ext      = strpos((string) ($data['foto_mime'] ?? 'image/jpeg'), 'png') !== false ? 'png' : 'jpg';
        $fname    = 'profil_' . sanitize_file_name($existing['id_user']) . '_' . time() . '.' . $ext;
        $uploaded = mdta_process_media_upload(null, (string) $data['foto_base64'], $fname, (string) ($data['foto_mime'] ?? 'image/jpeg'));
        if (is_array($uploaded) && !empty($uploaded['url'])) {
            $foto_url = $uploaded['url'];
        }
    }

    $upd = array(
        'nama_lengkap'        => trim((string) ($data['nama_lengkap'] ?? '')) ?: $existing['nama_lengkap'],
        'no_wa'               => array_key_exists('no_wa', $data) ? trim((string) $data['no_wa']) : (string) $existing['no_wa'],
        'alamat'              => array_key_exists('alamat', $data) ? trim((string) $data['alamat']) : (string) $existing['alamat'],
        'pendidikan_terakhir' => array_key_exists('pendidikan_terakhir', $data) ? trim((string) $data['pendidikan_terakhir']) : (string) $existing['pendidikan_terakhir'],
        'bidang_ajar'         => array_key_exists('bidang_ajar', $data) ? trim((string) $data['bidang_ajar']) : (string) $existing['bidang_ajar'],
        'bio'                 => array_key_exists('bio', $data) ? trim((string) $data['bio']) : (string) $existing['bio'],
        'foto_url'            => $foto_url,
        'updated_at'          => mdta_wib_now()->format('Y-m-d H:i:s'),
    );

    $wpdb->update($tables['users'], $upd, array('id_user' => $existing['id_user']));

    return mdta_rest_ok(array_merge($upd, array(
        'id_user'  => $existing['id_user'],
        'username' => $existing['username'],
        'sync_ts'  => mdta_bump_sync_version(),
    )), 'Profil guru berhasil diperbarui.');
}

function mdta_rest_import_nilai_ai() {
    return mdta_rest_err(
        'mdta_ai_offline',
        'Ekstraksi cloud AI tidak aktif pada mode lokal WordPress/XAMPP. Gunakan tombol "Urai Teks CSV Lokal" di sebelah kiri untuk mengimpor teks nilai secara instan tanpa koneksi AI.',
        400
    );
}
