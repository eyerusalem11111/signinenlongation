<?php
/**
 * Template Name: Ador Full-Screen Portal (No Theme Chrome)
 * Description: Mounts and serves the compiled Ador Tutorial & Educational Support React application edge-to-edge.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( function_exists( 'adortutorial_render_full_portal_now' ) ) {
	$ador_initial_view_fast = isset( $GLOBALS['ador_detected_initial_view'] ) && ! empty( $GLOBALS['ador_detected_initial_view'] )
		? sanitize_text_field( (string) $GLOBALS['ador_detected_initial_view'] )
		: 'website';
	adortutorial_render_full_portal_now( $ador_initial_view_fast );
}

$ador_plugin_dir = defined( 'ADORTUTORIAL_WP_DIR' ) ? ADORTUTORIAL_WP_DIR : ( defined( 'ADOR_PORTAL_DIR' ) ? ADOR_PORTAL_DIR : ( defined( 'ADOR_PLUGIN_DIR' ) ? ADOR_PLUGIN_DIR : dirname( __DIR__ ) . '/' ) );
$ador_plugin_url = defined( 'ADORTUTORIAL_WP_URL' ) ? ADORTUTORIAL_WP_URL : ( defined( 'ADOR_PORTAL_URL' ) ? ADOR_PORTAL_URL : ( defined( 'ADOR_PLUGIN_URL' ) ? ADOR_PLUGIN_URL : plugin_dir_url( dirname( __DIR__ ) . '/ador-tutorial-portal.php' ) ) );
$ador_bundle_dir = file_exists( $ador_plugin_dir . 'index.html' ) ? $ador_plugin_dir : ( file_exists( $ador_plugin_dir . 'app/index.html' ) ? $ador_plugin_dir . 'app/' : $ador_plugin_dir );
$ador_bundle_url = file_exists( $ador_plugin_dir . 'index.html' ) ? trailingslashit( set_url_scheme( $ador_plugin_url ) ) : ( file_exists( $ador_plugin_dir . 'app/index.html' ) ? trailingslashit( set_url_scheme( $ador_plugin_url ) ) . 'app/' : trailingslashit( set_url_scheme( $ador_plugin_url ) ) );
$ador_assets_dir = $ador_bundle_dir . 'assets/';
$ador_assets_url = $ador_bundle_url . 'assets/';

$ador_initial_view = isset( $GLOBALS['ador_detected_initial_view'] ) && ! empty( $GLOBALS['ador_detected_initial_view'] )
	? sanitize_text_field( (string) $GLOBALS['ador_detected_initial_view'] )
	: 'website';

$ador_req_path = isset( $_SERVER['REQUEST_URI'] ) ? trim( (string) wp_parse_url( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ), PHP_URL_PATH ), '/' ) : '';
$ador_gateway_route = '';
if ( preg_match( '#(?:^|/)tutor-registration$#i', $ador_req_path ) ) {
	$ador_gateway_route = 'tutor-registration';
} elseif ( preg_match( '#(?:^|/)parent-registration$#i', $ador_req_path ) ) {
	$ador_gateway_route = 'parent-registration';
} elseif ( preg_match( '#(?:^|/)tutor-portal$#i', $ador_req_path ) ) {
	$ador_gateway_route = 'tutor-portal';
} elseif ( preg_match( '#(?:^|/)parent(?:/portal|-portal)$#i', $ador_req_path ) ) {
	$ador_gateway_route = 'parent-portal';
}

$ador_ver_prefix = defined( 'ADORTUTORIAL_WP_VERSION' ) ? ADORTUTORIAL_WP_VERSION : ( defined( 'ADOR_PORTAL_VERSION' ) ? ADOR_PORTAL_VERSION : '9.9.19' );

$ador_wp_config = array(
	'restUrl'             => esc_url_raw( set_url_scheme( rest_url( 'ador/v1/' ) ) ),
	'syncUrl'             => esc_url_raw( set_url_scheme( rest_url( 'adortutorial/v1/sync' ) ) ),
	'nonce'               => wp_create_nonce( 'wp_rest' ),
	'siteUrl'             => esc_url_raw( set_url_scheme( home_url( '/' ) ) ),
	'pluginUrl'           => esc_url_raw( set_url_scheme( $ador_plugin_url ) ),
	'appBaseUrl'          => esc_url_raw( $ador_bundle_url ),
	'ajaxUrl'             => esc_url_raw( set_url_scheme( admin_url( 'admin-ajax.php' ) ) ),
	'initialView'         => $ador_initial_view,
	'initialGatewayRoute' => $ador_gateway_route,
	'version'             => $ador_ver_prefix,
	'localization'       => array(
		'missionAndVisionAm' => defined( 'ADOR_MISSION_VISION_AM' ) ? ADOR_MISSION_VISION_AM : 'ተልዕኳችን እና ራዕያችን',
	),
	'telegram'           => array(
		'academyChannel' => defined( 'ADOR_TELEGRAM_ACADEMY_CHANNEL' ) ? ADOR_TELEGRAM_ACADEMY_CHANNEL : 'https://t.me/adortutorialacademy',
		'academyHandle'  => defined( 'ADOR_TELEGRAM_ACADEMY_HANDLE' ) ? ADOR_TELEGRAM_ACADEMY_HANDLE : '@adortutorialacademy',
		'tutorSupport'   => defined( 'ADOR_TELEGRAM_TUTOR_SUPPORT' ) ? ADOR_TELEGRAM_TUTOR_SUPPORT : 'https://t.me/adortutors',
		'tutorHandle'    => defined( 'ADOR_TELEGRAM_TUTOR_HANDLE' ) ? ADOR_TELEGRAM_TUTOR_HANDLE : '@adortutors',
	),
	'jobBoardThemeColor' => '#004AAD',
);

$ador_css_files = glob( $ador_assets_dir . '*.css' );
$ador_js_files  = glob( $ador_assets_dir . '*.js' );
$ador_entry_css_name = '';
$ador_entry_js_name  = '';
if ( file_exists( $ador_bundle_dir . 'index.html' ) ) {
	$ador_index_html_raw = @file_get_contents( $ador_bundle_dir . 'index.html' );
	if ( is_string( $ador_index_html_raw ) ) {
		if ( preg_match( '#<link\b[^>]*rel=["\']stylesheet["\'][^>]*href=["\']\.?/assets/([a-zA-Z0-9._-]+\.css)(?:\?[^"\']*)?["\']#i', $ador_index_html_raw, $m ) ) {
			$ador_entry_css_name = $m[1];
		}
		if ( preg_match( '#<script\b[^>]*type=["\']module["\'][^>]*src=["\']\.?/assets/([a-zA-Z0-9._-]+\.(?:js|mjs))(?:\?[^"\']*)?["\']#i', $ador_index_html_raw, $m ) ) {
			$ador_entry_js_name = $m[1];
		}
	}
}
if ( '' === $ador_entry_css_name && is_array( $ador_css_files ) ) {
	foreach ( $ador_css_files as $css_file ) {
		$css_name = basename( $css_file );
		if ( preg_match( '/^index(?:-[a-zA-Z0-9_-]+)?\.css$/i', $css_name ) ) {
			$ador_entry_css_name = $css_name;
			break;
		}
	}
}
if ( '' === $ador_entry_js_name && is_array( $ador_js_files ) ) {
	foreach ( $ador_js_files as $js_file ) {
		$js_name = basename( $js_file );
		if ( preg_match( '/^index(?:-[a-zA-Z0-9_-]+)?\.js$/i', $js_name ) ) {
			$ador_entry_js_name = $js_name;
			break;
		}
	}
}
?><!DOCTYPE html>
<html <?php language_attributes(); ?> style="margin: 0; padding: 0; max-width: 100%; overflow-x: hidden; box-sizing: border-box;">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
	<meta name="ador-wp-config" content="<?php echo esc_attr( wp_json_encode( $ador_wp_config ) ); ?>" />
	<title><?php echo esc_html( defined( 'ADOR_SEO_TITLE' ) ? ADOR_SEO_TITLE : ( get_bloginfo( 'name' ) ? get_bloginfo( 'name' ) : "Ador Tutorial Center | Ethiopia's Leading 1-on-1 Academic Tutoring Platform" ) ); ?></title>
	<?php
	if ( ! class_exists( 'Ador_Tutorial_Portal_Plugin' ) && ! class_exists( 'AdorTutorial_WordPress_Portal_Plugin' ) ) :
		if ( ! defined( 'ADOR_SEO_META_PRINTED' ) ) {
			define( 'ADOR_SEO_META_PRINTED', true );
		}
		$ador_seo_desc = defined( 'ADOR_SEO_DESCRIPTION' )
			? ADOR_SEO_DESCRIPTION
			: 'Find qualified tutors in Ethiopia for 1-on-1 home and online tutoring from KG to University. National, international curricula, and exam prep with Ador Tutorial Center.';
		$ador_seo_kw = defined( 'ADOR_SEO_KEYWORDS' )
			? ADOR_SEO_KEYWORDS
			: 'tutors in Ethiopia, tutorial in Ethiopia, home tutors in Ethiopia, online tutoring Ethiopia, KG to university tutoring, exam preparation Ethiopia, Ador Tutorial Center, Adama, home tutor Addis Ababa, private tutor Ethiopia, 1-on-1 tutor, IGCSE tutor Ethiopia, national exam preparation Ethiopia, Bishoftu, Hawassa, Bahir Dar, Dire Dawa';
		$ador_seo_og_title = defined( 'ADOR_SEO_OG_TITLE' ) ? ADOR_SEO_OG_TITLE : 'Ador Tutorial Center — Excellence in 1-on-1 Academic Tutoring';
		$ador_seo_json_ld = array(
			'@context' => 'https://schema.org',
			'@graph'   => array(
				array(
					'@type'       => array( 'EducationalOrganization', 'TutoringService' ),
					'@id'         => 'https://adortutorial.com/#organization',
					'name'        => 'Ador Tutorial Center',
					'url'         => 'https://adortutorial.com/',
					'logo'        => 'https://adortutorial.com/ador-logo-mark.png',
					'description' => $ador_seo_desc,
					'keywords'    => array( 'tutors in Ethiopia', 'tutorial in Ethiopia', 'home tutors in Ethiopia', 'online tutoring Ethiopia', 'KG to university tutoring', 'exam preparation Ethiopia', 'Ador Tutorial Center', 'Adama' ),
					'serviceType' => array( 'Tutors in Ethiopia', '1-on-1 Home Tutoring', 'Online Tutoring Ethiopia', 'KG to University Tutoring', 'Exam Preparation Ethiopia' ),
					'areaServed'  => array(
						array( '@type' => 'Country', 'name' => 'Ethiopia' ),
						array( '@type' => 'City', 'name' => 'Addis Ababa' ),
						array( '@type' => 'City', 'name' => 'Adama' ),
						array( '@type' => 'City', 'name' => 'Hawassa' ),
						array( '@type' => 'City', 'name' => 'Bishoftu' ),
						array( '@type' => 'City', 'name' => 'Bahir Dar' ),
						array( '@type' => 'City', 'name' => 'Dire Dawa' ),
					),
					'telephone'   => '+251912629431',
					'email'       => 'info@adortutorial.com',
				),
			),
		);
		?>
	<meta name="description" content="<?php echo esc_attr( $ador_seo_desc ); ?>" />
	<meta name="keywords" content="<?php echo esc_attr( $ador_seo_kw ); ?>" />
	<link rel="canonical" href="https://adortutorial.com/" />
	<meta property="og:title" content="<?php echo esc_attr( $ador_seo_og_title ); ?>" />
	<meta property="og:description" content="<?php echo esc_attr( $ador_seo_desc ); ?>" />
	<meta property="og:url" content="https://adortutorial.com/" />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:site_name" content="Ador Tutorial Center" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="<?php echo esc_attr( $ador_seo_og_title ); ?>" />
	<meta name="twitter:description" content="<?php echo esc_attr( $ador_seo_desc ); ?>" />
	<script id="ador-dynamic-jsonld" type="application/ld+json"><?php echo wp_json_encode( $ador_seo_json_ld, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ); ?></script>
	<?php endif; ?>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&family=Noto+Sans+Ethiopic:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
	<script id="ador-wp-config-Globals" data-no-optimize="1" data-cfasync="false">
		window.ADOR_WP_CONFIG = <?php echo wp_json_encode( $ador_wp_config ); ?>;
		if (typeof window !== 'undefined' && window.location && window.location.origin) {
			window.ADOR_WP_CONFIG.ajaxUrl = window.location.origin + '/wp-admin/admin-ajax.php';
			window.ADOR_WP_CONFIG.restUrl = window.location.origin + '/wp-json/ador/v1/';
			window.ADOR_WP_CONFIG.syncUrl = window.location.origin + '/wp-json/adortutorial/v1/sync';
		}
	</script>
	<?php wp_head(); ?>
	<?php
	if ( '' !== $ador_entry_css_name && file_exists( $ador_assets_dir . $ador_entry_css_name ) ) {
		$css_file   = $ador_assets_dir . $ador_entry_css_name;
		$css_handle = 'ador-app-css-' . md5( $ador_entry_css_name );
		if ( ! wp_style_is( $css_handle, 'done' ) ) {
			$css_ver = $ador_ver_prefix . '.' . (string) @filemtime( $css_file );
			$css_url = $ador_assets_url . rawurlencode( $ador_entry_css_name ) . '?ver=' . rawurlencode( $css_ver );
			echo '<link rel="stylesheet" id="' . esc_attr( $css_handle ) . '-direct" href="' . esc_url( $css_url ) . '" media="all" data-no-optimize="1" />' . "\n";
		}
	}
	?>
</head>
<body <?php body_class(); ?> style="margin: 0; padding: 0; width: 100%; max-width: 100%; overflow-x: hidden; box-sizing: border-box;">
	<div id="root" style="width: 100%; max-width: 100%; overflow-x: hidden; box-sizing: border-box;"></div>
	<?php wp_footer(); ?>
	<?php
	if ( '' !== $ador_entry_js_name && file_exists( $ador_assets_dir . $ador_entry_js_name ) ) {
		$js_file   = $ador_assets_dir . $ador_entry_js_name;
		$js_handle = 'ador-app-js-' . md5( $ador_entry_js_name );
		if ( ! wp_script_is( $js_handle, 'done' ) ) {
			$js_ver = $ador_ver_prefix . '.' . (string) @filemtime( $js_file );
			$js_url = $ador_assets_url . rawurlencode( $ador_entry_js_name ) . '?ver=' . rawurlencode( $js_ver );
			echo '<script type="module" data-no-optimize="1" data-cfasync="false" src="' . esc_url( $js_url ) . '"></script>' . "\n";
		}
	}
	?>
</body>
</html>
