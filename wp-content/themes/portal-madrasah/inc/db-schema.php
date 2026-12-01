<?php
/**
 * Skema Auto-Migrasi Tabel MySQL ($wpdb + dbDelta) & Data Awal Demo
 *
 * @package Portal_Madrasah
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Mengembalikan daftar nama tabel WordPress ber-prefix untuk sistem MDTA.
 *
 * @return array<string, string>
 */
function mdta_get_table_names() {
    global $wpdb;
    $p = $wpdb->prefix;
    return array(
        'users'        => $p . 'mdta_users',
        'kelas'        => $p . 'mdta_kelas',
        'santri'       => $p . 'mdta_santri',
        'presensi'     => $p . 'mdta_presensi',
        'absensi_guru' => $p . 'mdta_absensi_guru',
        'nilai_uas'    => $p . 'mdta_nilai_uas',
        'nilai_raport' => $p . 'mdta_nilai_raport',
        'dokumen'      => $p . 'mdta_dokumen',
    );
}

/**
 * Membuat atau memperbarui seluruh 8 tabel MySQL menggunakan dbDelta().
 *
 * @return void
 */
function mdta_install_schema() {
    global $wpdb;

    if (!function_exists('dbDelta')) {
        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    }

    $tables          = mdta_get_table_names();
    $charset_collate = $wpdb->get_charset_collate();

    $sql_users = "CREATE TABLE {$tables['users']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_user varchar(40) NOT NULL,
        username varchar(80) NOT NULL,
        password_hash varchar(255) NOT NULL,
        nama_lengkap varchar(150) NOT NULL,
        role varchar(24) NOT NULL DEFAULT 'guru',
        status_aktif varchar(24) NOT NULL DEFAULT 'aktif',
        kelas_ampu text NULL,
        no_wa varchar(40) NOT NULL DEFAULT '',
        alamat text NULL,
        pendidikan_terakhir varchar(120) NOT NULL DEFAULT '',
        bidang_ajar varchar(160) NOT NULL DEFAULT '',
        bio text NULL,
        foto_url text NULL,
        created_at date NULL,
        updated_at datetime NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_user_id (id_user),
        UNIQUE KEY uq_mdta_username (username),
        KEY idx_mdta_user_role (role)
    ) {$charset_collate};";

    $sql_kelas = "CREATE TABLE {$tables['kelas']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_kelas varchar(40) NOT NULL,
        nama_kelas varchar(100) NOT NULL,
        kategori_program varchar(40) NOT NULL DEFAULT 'Diniyyah',
        tingkat varchar(60) NOT NULL DEFAULT '',
        keterangan varchar(255) NOT NULL DEFAULT '',
        status varchar(24) NOT NULL DEFAULT 'aktif',
        jadwal varchar(60) NOT NULL DEFAULT '',
        hari_mengajar varchar(80) NOT NULL DEFAULT 'Sen,Sel,Rab,Kam,Jum',
        jam_mulai varchar(10) NOT NULL DEFAULT '',
        jam_selesai varchar(10) NOT NULL DEFAULT '',
        override_tanggal varchar(16) NOT NULL DEFAULT '',
        override_status varchar(24) NOT NULL DEFAULT 'Normal',
        override_jam_mulai varchar(10) NOT NULL DEFAULT '',
        override_jam_selesai varchar(10) NOT NULL DEFAULT '',
        override_catatan varchar(255) NOT NULL DEFAULT '',
        created_at date NULL,
        updated_at datetime NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_kelas_id (id_kelas),
        UNIQUE KEY uq_mdta_nama_kelas (nama_kelas)
    ) {$charset_collate};";

    $sql_santri = "CREATE TABLE {$tables['santri']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_santri varchar(40) NOT NULL,
        nama_lengkap varchar(150) NOT NULL,
        nama_ayah_kandung varchar(150) NOT NULL DEFAULT '',
        nis varchar(40) NOT NULL DEFAULT '',
        nik varchar(40) NOT NULL DEFAULT '',
        tempat_lahir varchar(100) NOT NULL DEFAULT '',
        tanggal_lahir varchar(16) NOT NULL DEFAULT '',
        kelas varchar(120) NOT NULL DEFAULT '',
        no_wa_ortu varchar(40) NOT NULL DEFAULT '',
        qr_token varchar(120) NOT NULL DEFAULT '',
        status varchar(24) NOT NULL DEFAULT 'aktif',
        created_at date NULL,
        updated_at datetime NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_santri_id (id_santri),
        UNIQUE KEY uq_mdta_qr_token (qr_token),
        KEY idx_mdta_santri_kelas (kelas(60)),
        KEY idx_mdta_santri_status (status)
    ) {$charset_collate};";

    $sql_presensi = "CREATE TABLE {$tables['presensi']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_presensi varchar(40) NOT NULL,
        tanggal date NOT NULL,
        waktu varchar(16) NOT NULL DEFAULT '',
        id_santri varchar(40) NOT NULL,
        nama_santri varchar(150) NOT NULL,
        kelas varchar(100) NOT NULL,
        kategori_program varchar(40) NOT NULL DEFAULT 'Diniyyah',
        status varchar(24) NOT NULL DEFAULT 'Hadir',
        id_guru_piket varchar(40) NOT NULL DEFAULT '',
        nama_guru_piket varchar(150) NOT NULL DEFAULT '',
        metode varchar(32) NOT NULL DEFAULT 'Manual',
        catatan varchar(255) NOT NULL DEFAULT '',
        updated_at datetime NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_presensi_id (id_presensi),
        UNIQUE KEY uq_mdta_presensi_daily (tanggal, id_santri, kelas),
        KEY idx_mdta_presensi_tanggal (tanggal),
        KEY idx_mdta_presensi_kelas (kelas)
    ) {$charset_collate};";

    $sql_absensi_guru = "CREATE TABLE {$tables['absensi_guru']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_absen_guru varchar(40) NOT NULL,
        tanggal date NOT NULL,
        waktu_masuk varchar(16) NOT NULL DEFAULT '',
        id_guru varchar(40) NOT NULL DEFAULT '',
        nama_guru varchar(150) NOT NULL DEFAULT '',
        kelas varchar(100) NOT NULL,
        kategori_program varchar(40) NOT NULL DEFAULT 'Diniyyah',
        status varchar(40) NOT NULL DEFAULT 'Hadir Mengajar',
        materi_diajarkan text NOT NULL,
        keterangan varchar(255) NOT NULL DEFAULT '',
        status_cek varchar(40) NOT NULL DEFAULT 'Belum Dicek',
        catatan_kepsek varchar(255) NOT NULL DEFAULT '',
        updated_at datetime NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_absen_guru_id (id_absen_guru),
        UNIQUE KEY uq_mdta_absen_guru_daily (tanggal, id_guru, kelas),
        KEY idx_mdta_absen_guru_tanggal (tanggal)
    ) {$charset_collate};";

    $sql_nilai_uas = "CREATE TABLE {$tables['nilai_uas']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_uas varchar(40) NOT NULL,
        id_santri varchar(40) NOT NULL DEFAULT '',
        nama_santri varchar(150) NOT NULL,
        kelas varchar(100) NOT NULL DEFAULT '',
        kategori_program varchar(40) NOT NULL DEFAULT 'Diniyyah',
        periode varchar(80) NOT NULL DEFAULT 'Ganjil 2026/2027',
        skema_soal varchar(80) NOT NULL DEFAULT '',
        pg_benar decimal(6,2) NOT NULL DEFAULT 0,
        essay_benar decimal(6,2) NOT NULL DEFAULT 0,
        setengah_benar decimal(6,2) NOT NULL DEFAULT 0,
        nilai_uas decimal(6,2) NOT NULL DEFAULT 0,
        id_guru varchar(40) NOT NULL DEFAULT '',
        updated_at date NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_uas_id (id_uas),
        KEY idx_mdta_uas_lookup (periode, kelas, id_santri)
    ) {$charset_collate};";

    $sql_nilai_raport = "CREATE TABLE {$tables['nilai_raport']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_raport varchar(40) NOT NULL,
        id_santri varchar(40) NOT NULL DEFAULT '',
        nama_santri varchar(150) NOT NULL,
        kelas varchar(100) NOT NULL DEFAULT '',
        kategori_program varchar(40) NOT NULL DEFAULT 'Diniyyah',
        periode varchar(80) NOT NULL DEFAULT 'Ganjil 2026/2027',
        n_harian decimal(6,2) NOT NULL DEFAULT 0,
        n_uas decimal(6,2) NOT NULL DEFAULT 0,
        n_kehadiran decimal(6,2) NOT NULL DEFAULT 100,
        bobot_harian decimal(6,2) NOT NULL DEFAULT 40,
        bobot_uas decimal(6,2) NOT NULL DEFAULT 40,
        bobot_kehadiran decimal(6,2) NOT NULL DEFAULT 20,
        n_akhir decimal(6,2) NOT NULL DEFAULT 0,
        grade varchar(4) NOT NULL DEFAULT 'D',
        keterangan varchar(60) NOT NULL DEFAULT 'Kurang',
        updated_at date NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_raport_id (id_raport),
        KEY idx_mdta_raport_lookup (periode, kelas, id_santri)
    ) {$charset_collate};";

    $sql_dokumen = "CREATE TABLE {$tables['dokumen']} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        id_dokumen varchar(40) NOT NULL,
        judul varchar(200) NOT NULL,
        kategori varchar(80) NOT NULL DEFAULT 'Arsip Resmi',
        file_path text NULL,
        drive_id varchar(100) NOT NULL DEFAULT '',
        drive_url text NULL,
        mime_type varchar(100) NOT NULL DEFAULT 'application/pdf',
        diunggah_oleh varchar(120) NOT NULL DEFAULT 'Administrator',
        tanggal_upload date NULL,
        created_at datetime NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY uq_mdta_dokumen_id (id_dokumen),
        KEY idx_mdta_dokumen_kat (kategori)
    ) {$charset_collate};";

    dbDelta(array(
        $sql_users,
        $sql_kelas,
        $sql_santri,
        $sql_presensi,
        $sql_absensi_guru,
        $sql_nilai_uas,
        $sql_nilai_raport,
        $sql_dokumen,
    ));

    if (defined('MDTA_DB_VERSION')) {
        update_option('mdta_db_schema_version', MDTA_DB_VERSION, false);
    }
}

/**
 * Mengisi akun demo, daftar kelas awal, dan data santri awal jika tabel masih kosong.
 *
 * @return void
 */
function seed_initial_data() {
    global $wpdb;
    $tables    = mdta_get_table_names();
    $tz        = new DateTimeZone('Asia/Jakarta');
    $now_dt    = new DateTimeImmutable('now', $tz);
    $today_wib = $now_dt->format('Y-m-d');
    $now_sql   = $now_dt->format('Y-m-d H:i:s');

    $user_count = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$tables['users']}");
    if ($user_count === 0) {
        $demo_users = array(
            array(
                'id_user'             => 'USR-001',
                'username'            => 'admin',
                'password_hash'       => password_hash('admin123', PASSWORD_DEFAULT),
                'nama_lengkap'        => 'Kepala Madrasah MDTA',
                'role'                => 'admin',
                'status_aktif'        => 'aktif',
                'kelas_ampu'          => '',
                'no_wa'               => '081200000001',
                'alamat'              => 'Bojongsoang, Kab. Bandung',
                'pendidikan_terakhir' => 'S1 Pendidikan Agama Islam',
                'bidang_ajar'         => 'Manajemen Madrasah',
                'bio'                 => 'Akun Administrator & Kepala Madrasah default.',
                'foto_url'            => '',
                'created_at'          => $today_wib,
                'updated_at'          => $now_sql,
            ),
            array(
                'id_user'             => 'USR-002',
                'username'            => 'guru1',
                'password_hash'       => password_hash('guru123', PASSWORD_DEFAULT),
                'nama_lengkap'        => 'Ustadz Ahmad Fauzi',
                'role'                => 'guru',
                'status_aktif'        => 'aktif',
                'kelas_ampu'          => '1 Ibtida, Tahfidz',
                'no_wa'               => '081200000002',
                'alamat'              => 'Bojongsoang, Kab. Bandung',
                'pendidikan_terakhir' => 'S1 Ilmu Al-Quran & Tafsir',
                'bidang_ajar'         => 'Fiqih, Tajwid & Tahfidz',
                'bio'                 => 'Wali Kelas 1 Ibtida dan Pembina Program Tahfidz.',
                'foto_url'            => '',
                'created_at'          => $today_wib,
                'updated_at'          => $now_sql,
            ),
            array(
                'id_user'             => 'USR-003',
                'username'            => 'guru2',
                'password_hash'       => password_hash('guru123', PASSWORD_DEFAULT),
                'nama_lengkap'        => 'Ustadzah Siti Aminah',
                'role'                => 'guru',
                'status_aktif'        => 'aktif',
                'kelas_ampu'          => '2 Ibtida, Tarikh',
                'no_wa'               => '081200000003',
                'alamat'              => 'Bojongsoang, Kab. Bandung',
                'pendidikan_terakhir' => 'S1 Pendidikan Bahasa Arab',
                'bidang_ajar'         => 'Aqidah Akhlak & Tarikh Islam',
                'bio'                 => 'Wali Kelas 2 Ibtida dan Pengampu Program Tarikh.',
                'foto_url'            => '',
                'created_at'          => $today_wib,
                'updated_at'          => $now_sql,
            ),
        );

        foreach ($demo_users as $u) {
            $wpdb->insert($tables['users'], $u);
        }
    }

    $kelas_count = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$tables['kelas']}");
    if ($kelas_count === 0) {
        $seed_classes = array(
            array(
                'id_kelas'             => 'KLS-001',
                'nama_kelas'           => '1 Ibtida',
                'kategori_program'     => 'Diniyyah',
                'tingkat'              => 'Ibtidaiyah Awal',
                'keterangan'           => 'Kelas Reguler Diniyyah Tingkat 1',
                'status'               => 'aktif',
                'jadwal'               => '15:30-17:00',
                'hari_mengajar'        => 'Sen,Sel,Rab,Kam,Jum',
                'jam_mulai'            => '15:30',
                'jam_selesai'          => '17:00',
                'override_tanggal'     => '',
                'override_status'      => 'Normal',
                'override_jam_mulai'   => '',
                'override_jam_selesai' => '',
                'override_catatan'     => '',
                'created_at'           => $today_wib,
                'updated_at'           => $now_sql,
            ),
            array(
                'id_kelas'             => 'KLS-002',
                'nama_kelas'           => '2 Ibtida',
                'kategori_program'     => 'Diniyyah',
                'tingkat'              => 'Ibtidaiyah Lanjutan',
                'keterangan'           => 'Kelas Reguler Diniyyah Tingkat 2',
                'status'               => 'aktif',
                'jadwal'               => '15:30-17:00',
                'hari_mengajar'        => 'Sen,Sel,Rab,Kam,Jum',
                'jam_mulai'            => '15:30',
                'jam_selesai'          => '17:00',
                'override_tanggal'     => '',
                'override_status'      => 'Normal',
                'override_jam_mulai'   => '',
                'override_jam_selesai' => '',
                'override_catatan'     => '',
                'created_at'           => $today_wib,
                'updated_at'           => $now_sql,
            ),
            array(
                'id_kelas'             => 'KLS-003',
                'nama_kelas'           => 'Tahfidz',
                'kategori_program'     => 'Tahfidz',
                'tingkat'              => 'Program Khusus',
                'keterangan'           => 'Bimbingan Hafalan & Setoran Al-Quran',
                'status'               => 'aktif',
                'jadwal'               => '16:00-17:30',
                'hari_mengajar'        => 'Sen,Rab,Jum',
                'jam_mulai'            => '16:00',
                'jam_selesai'          => '17:30',
                'override_tanggal'     => '',
                'override_status'      => 'Normal',
                'override_jam_mulai'   => '',
                'override_jam_selesai' => '',
                'override_catatan'     => '',
                'created_at'           => $today_wib,
                'updated_at'           => $now_sql,
            ),
            array(
                'id_kelas'             => 'KLS-004',
                'nama_kelas'           => 'Tarikh',
                'kategori_program'     => 'Tarikh',
                'tingkat'              => 'Program Tambahan',
                'keterangan'           => 'Kajian Sejarah Kebudayaan Islam Akhir Pekan',
                'status'               => 'aktif',
                'jadwal'               => '08:00-09:30',
                'hari_mengajar'        => 'Sab,Min',
                'jam_mulai'            => '08:00',
                'jam_selesai'          => '09:30',
                'override_tanggal'     => '',
                'override_status'      => 'Normal',
                'override_jam_mulai'   => '',
                'override_jam_selesai' => '',
                'override_catatan'     => '',
                'created_at'           => $today_wib,
                'updated_at'           => $now_sql,
            ),
            array(
                'id_kelas'             => 'KLS-005',
                'nama_kelas'           => 'Wustho',
                'kategori_program'     => 'Wustho',
                'tingkat'              => 'Menengah',
                'keterangan'           => 'Kajian Kitab Kuning Tingkat Wustho',
                'status'               => 'aktif',
                'jadwal'               => '18:30-20:00',
                'hari_mengajar'        => 'Sen,Sel,Rab,Kam,Jum,Sab,Min',
                'jam_mulai'            => '18:30',
                'jam_selesai'          => '20:00',
                'override_tanggal'     => '',
                'override_status'      => 'Normal',
                'override_jam_mulai'   => '',
                'override_jam_selesai' => '',
                'override_catatan'     => '',
                'created_at'           => $today_wib,
                'updated_at'           => $now_sql,
            ),
        );

        foreach ($seed_classes as $c) {
            $wpdb->insert($tables['kelas'], $c);
        }
    }

    $santri_count = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$tables['santri']}");
    if ($santri_count === 0) {
        $seed_students = array(
            array(
                'id_santri'         => 'S-001',
                'nama_lengkap'      => 'Muhammad Al-Fatih',
                'nama_ayah_kandung' => 'H. Abdullah',
                'nis'               => '202601001',
                'nik'               => '3204080101150001',
                'tempat_lahir'      => 'Bandung',
                'tanggal_lahir'     => '2015-03-14',
                'kelas'             => '1 Ibtida',
                'no_wa_ortu'        => '081320001001',
                'qr_token'          => 'QR-MDTA-S001',
                'status'            => 'aktif',
                'created_at'        => $today_wib,
                'updated_at'        => $now_sql,
            ),
            array(
                'id_santri'         => 'S-002',
                'nama_lengkap'      => 'Aisyah Humaira',
                'nama_ayah_kandung' => 'Ustadz Karim',
                'nis'               => '202601002',
                'nik'               => '3204084505150002',
                'tempat_lahir'      => 'Bandung',
                'tanggal_lahir'     => '2015-05-20',
                'kelas'             => '1 Ibtida',
                'no_wa_ortu'        => '081320001002',
                'qr_token'          => 'QR-MDTA-S002',
                'status'            => 'aktif',
                'created_at'        => $today_wib,
                'updated_at'        => $now_sql,
            ),
            array(
                'id_santri'         => 'S-003',
                'nama_lengkap'      => 'Zaidan Ahmad',
                'nama_ayah_kandung' => 'Bapak Hendra',
                'nis'               => '202601003',
                'nik'               => '3204081207140003',
                'tempat_lahir'      => 'Cimahi',
                'tanggal_lahir'     => '2014-07-12',
                'kelas'             => 'Tahfidz',
                'no_wa_ortu'        => '081320001003',
                'qr_token'          => 'QR-MDTA-S003',
                'status'            => 'aktif',
                'created_at'        => $today_wib,
                'updated_at'        => $now_sql,
            ),
            array(
                'id_santri'         => 'S-004',
                'nama_lengkap'      => 'Fatimah Az-Zahra',
                'nama_ayah_kandung' => 'H. Sulaiman',
                'nis'               => '202601004',
                'nik'               => '3204085009140004',
                'tempat_lahir'      => 'Bandung',
                'tanggal_lahir'     => '2014-09-10',
                'kelas'             => '2 Ibtida',
                'no_wa_ortu'        => '081320001004',
                'qr_token'          => 'QR-MDTA-S004',
                'status'            => 'aktif',
                'created_at'        => $today_wib,
                'updated_at'        => $now_sql,
            ),
            array(
                'id_santri'         => 'S-005',
                'nama_lengkap'      => 'Umar Faruq',
                'nama_ayah_kandung' => 'Bapak Ridwan',
                'nis'               => '202601005',
                'nik'               => '3204082211140005',
                'tempat_lahir'      => 'Bandung',
                'tanggal_lahir'     => '2014-11-22',
                'kelas'             => '2 Ibtida',
                'no_wa_ortu'        => '081320001005',
                'qr_token'          => 'QR-MDTA-S005',
                'status'            => 'aktif',
                'created_at'        => $today_wib,
                'updated_at'        => $now_sql,
            ),
            array(
                'id_santri'         => 'S-006',
                'nama_lengkap'      => 'Salma Khadijah',
                'nama_ayah_kandung' => 'H. Mahmud',
                'nis'               => '202601006',
                'nik'               => '3204086102130006',
                'tempat_lahir'      => 'Bandung',
                'tanggal_lahir'     => '2013-02-21',
                'kelas'             => 'Tarikh',
                'no_wa_ortu'        => '081320001006',
                'qr_token'          => 'QR-MDTA-S006',
                'status'            => 'aktif',
                'created_at'        => $today_wib,
                'updated_at'        => $now_sql,
            ),
        );

        foreach ($seed_students as $s) {
            $wpdb->insert($tables['santri'], $s);
        }
    }
}
