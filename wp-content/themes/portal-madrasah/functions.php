<?php
/**
 * Portal Madrasah MDTA Theme Functions & Bootstrap
 *
 * @package Portal_Madrasah
 */

if (!defined('ABSPATH')) {
    exit;
}

define('MDTA_THEME_VERSION', '1.1.0');
define('MDTA_DB_VERSION', '1.0.0');
define('MDTA_THEME_DIR', get_template_directory());
define('MDTA_THEME_URI', get_template_directory_uri());

require_once MDTA_THEME_DIR . '/inc/db-schema.php';
require_once MDTA_THEME_DIR . '/inc/rest-api.php';

/**
 * Konfigurasi fitur tema WordPress (judul, logo kustom, menu navigasi).
 */
function mdta_theme_setup() {
    load_theme_textdomain('portal-madrasah', MDTA_THEME_DIR . '/languages');
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array(
        'search-form',
        'comment-form',
        'comment-list',
        'gallery',
        'caption',
        'style',
        'script',
    ));
    add_theme_support('custom-logo', array(
        'height'      => 120,
        'width'       => 120,
        'flex-height' => true,
        'flex-width'  => true,
    ));

    register_nav_menus(array(
        'portal_primary' => __('Navigasi Utama Portal', 'portal-madrasah'),
        'portal_footer'  => __('Navigasi Footer Portal', 'portal-madrasah'),
    ));
}
add_action('after_setup_theme', 'mdta_theme_setup');

/**
 * Mengaktifkan skema tabel MySQL & seeding awal saat tema diaktifkan.
 */
function mdta_activate_theme() {
    mdta_install_schema();
    seed_initial_data();
    flush_rewrite_rules();
}
add_action('after_switch_theme', 'mdta_activate_theme');

/**
 * Pastikan skema MySQL dan akun demo tersedia walau folder tema disalin manual tanpa switch hook.
 */
function mdta_maybe_install_db() {
    $installed_ver = get_option('mdta_db_schema_version', '');
    if ($installed_ver !== MDTA_DB_VERSION) {
        mdta_install_schema();
        seed_initial_data();
    }
}
add_action('init', 'mdta_maybe_install_db', 5);

/**
 * Memastikan tag script bertipe defer untuk aset frontend portal.
 */
function mdta_script_loader_tag($tag, $handle, $src) {
    $defer_handles = array(
        'mdta-lucide',
        'mdta-qrcodejs',
        'mdta-html5-qrcode',
        'mdta-jspdf',
        'mdta-gsap',
        'mdta-gsap-scrolltrigger',
        'mdta-motion',
        'mdta-lenis',
        'mdta-config',
        'mdta-api',
        'mdta-calculators',
        'mdta-admin',
        'mdta-guru',
        'mdta-motion-effects',
        'mdta-auth',
    );
    if (in_array($handle, $defer_handles, true) && strpos($tag, ' defer') === false) {
        return str_replace(' src=', ' defer src=', $tag);
    }
    return $tag;
}
add_filter('script_loader_tag', 'mdta_script_loader_tag', 10, 3);

/**
 * Mendaftarkan seluruh stylesheet dan script portal + menyuntikkan wpApiSettings.
 */
function mdta_enqueue_assets() {
    $ver = MDTA_THEME_VERSION;

    wp_enqueue_style(
        'mdta-google-fonts',
        'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
        array(),
        null
    );

    wp_enqueue_style(
        'mdta-tokens',
        MDTA_THEME_URI . '/assets/css/tokens.css',
        array('mdta-google-fonts'),
        $ver
    );

    wp_enqueue_style(
        'mdta-lenis-css',
        'https://cdn.jsdelivr.net/npm/lenis@1.3.11/dist/lenis.css',
        array(),
        '1.3.11'
    );

    wp_enqueue_style(
        'mdta-style',
        MDTA_THEME_URI . '/assets/css/style.css',
        array('mdta-tokens', 'mdta-lenis-css'),
        $ver
    );

    wp_enqueue_style(
        'mdta-theme-root',
        get_stylesheet_uri(),
        array('mdta-style'),
        $ver
    );

    wp_enqueue_script('mdta-lucide', 'https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js', array(), '0.468.0', true);
    wp_enqueue_script('mdta-qrcodejs', 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js', array(), '1.0.0', true);
    wp_enqueue_script('mdta-html5-qrcode', 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js', array(), '2.3.8', true);
    wp_enqueue_script('mdta-jspdf', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', array(), '2.5.1', true);
    wp_enqueue_script('mdta-gsap', 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', array(), '3.13.0', true);
    wp_enqueue_script('mdta-gsap-scrolltrigger', 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js', array('mdta-gsap'), '3.13.0', true);
    wp_enqueue_script('mdta-motion', 'https://cdn.jsdelivr.net/npm/motion@12.23.24/dist/motion.js', array(), '12.23.24', true);
    wp_enqueue_script('mdta-lenis', 'https://cdn.jsdelivr.net/npm/lenis@1.3.11/dist/lenis.min.js', array(), '1.3.11', true);

    wp_enqueue_script(
        'mdta-config',
        MDTA_THEME_URI . '/assets/js/config.js',
        array(),
        $ver,
        true
    );

    $upload_dir = wp_upload_dir();
    $site_name  = get_bloginfo('name');
    $site_desc  = get_bloginfo('description');

    wp_localize_script('mdta-config', 'wpApiSettings', array(
        'root'       => esc_url_raw(rest_url('mdta/v1/')),
        'nonce'      => wp_create_nonce('wp_rest'),
        'themeUrl'   => MDTA_THEME_URI,
        'siteName'   => $site_name ? $site_name : "MDTA ASY SYIFA AL MUSRI'",
        'siteDesc'   => $site_desc ? $site_desc : 'Portal Digital Madrasah & Penilaian Raport',
        'uploadsUrl' => trailingslashit($upload_dir['baseurl']) . 'mdta/',
    ));

    wp_enqueue_script(
        'mdta-api',
        MDTA_THEME_URI . '/assets/js/api.js',
        array('mdta-config'),
        $ver,
        true
    );

    wp_enqueue_script(
        'mdta-calculators',
        MDTA_THEME_URI . '/assets/js/calculators.js',
        array('mdta-config', 'mdta-api'),
        $ver,
        true
    );

    wp_enqueue_script(
        'mdta-admin',
        MDTA_THEME_URI . '/assets/js/admin.js',
        array('mdta-config', 'mdta-api', 'mdta-calculators'),
        $ver,
        true
    );

    wp_enqueue_script(
        'mdta-guru',
        MDTA_THEME_URI . '/assets/js/guru.js',
        array('mdta-config', 'mdta-api', 'mdta-calculators'),
        $ver,
        true
    );

    wp_enqueue_script(
        'mdta-motion-effects',
        MDTA_THEME_URI . '/assets/js/motion-effects.js',
        array('mdta-gsap', 'mdta-gsap-scrolltrigger', 'mdta-motion', 'mdta-lenis', 'mdta-api'),
        $ver,
        true
    );

    wp_enqueue_script(
        'mdta-auth',
        MDTA_THEME_URI . '/assets/js/auth.js',
        array('mdta-config', 'mdta-api', 'mdta-admin', 'mdta-guru', 'mdta-motion-effects'),
        $ver,
        true
    );
}
add_action('wp_enqueue_scripts', 'mdta_enqueue_assets');
