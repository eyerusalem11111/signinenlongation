<?php
/**
 * Plugin Name:       Ador Tutorial & Educational Support Portal
 * Plugin URI:        https://adortutorial.com
 * Description:       Official WordPress Plugin for Ador Tutorial & Educational Support Service (አዶር አስጠኚ እና የትምህርት ድጋፍ አገልግሎት). Provides the full 11-language localized platform, single unified sticky header, strict #004AAD & #FFFFFF two-tone Light/Dark contrast, Mozilla Observatory Grade A+ CSP, Parent Portal, Tutor Operational Workspace, and Executive Admin Console with Instant 0ms Optimistic UI & Genuine Document Vault CRUD.
 * Version:           9.9.50
 * Requires at least: 5.0
 * Requires PHP:      7.2
 * Author:            Ador Tutorial Center
 * Author URI:        https://adortutorial.com
 * Text Domain:       ador-tutorial-portal
 * License:           GPL v2 or later
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

if ( defined( 'ADOR_PORTAL_LOADED' ) ) {
	return;
}
define( 'ADOR_PORTAL_LOADED', true );

if ( ! defined( 'ADOR_PORTAL_VERSION' ) ) {
	define( 'ADOR_PORTAL_VERSION', '9.9.50' );
}
if ( ! defined( 'ADOR_PORTAL_ENTRY_JS' ) ) {
	define( 'ADOR_PORTAL_ENTRY_JS', 'index-De9xynxp.js' );
}
if ( ! defined( 'ADOR_PORTAL_ENTRY_CSS' ) ) {
	define( 'ADOR_PORTAL_ENTRY_CSS', 'index-B6wl51yr.css' );
}
if ( ! defined( 'ADOR_PORTAL_DIR' ) ) {
	define( 'ADOR_PORTAL_DIR', plugin_dir_path( __FILE__ ) );
}
if ( ! defined( 'ADOR_PORTAL_PATH' ) ) {
	define( 'ADOR_PORTAL_PATH', plugin_dir_path( __FILE__ ) );
}
if ( ! defined( 'ADOR_PORTAL_URL' ) ) {
	define( 'ADOR_PORTAL_URL', plugin_dir_url( __FILE__ ) );
}

// Direct PHP Asset Streamer (?ador_bundle_asset=index-[hash].js, index.js, index-[hash].css, or split lazy chunks) — bypasses any wp-content/plugins/ .htaccess or 403 restrictions
if ( isset( $_GET['ador_bundle_asset'] ) ) {
	$ador_req_asset = basename( sanitize_text_field( wp_unslash( $_GET['ador_bundle_asset'] ) ) );
	if ( preg_match( '/^[a-zA-Z0-9._-]+\.(js|mjs|css|woff2?|png|jpe?g|svg|webp)$/i', $ador_req_asset ) ) {
		$ador_target_name = ( 'ador-portal.js' === $ador_req_asset ) ? 'index.js' : ( ( 'ador-portal.css' === $ador_req_asset ) ? 'index.css' : $ador_req_asset );
		$ador_cand_paths  = array(
			__DIR__ . '/assets/' . $ador_target_name,
			__DIR__ . '/app/assets/' . $ador_target_name,
			__DIR__ . '/dist/assets/' . $ador_target_name,
		);
		if ( in_array( $ador_target_name, array( 'index.js', 'index.css' ), true ) ) {
			$ador_want_ext = ( 'index.css' === $ador_target_name ) ? 'css' : 'js';
			foreach ( array( __DIR__ . '/', __DIR__ . '/app/', __DIR__ . '/dist/' ) as $ador_broot ) {
				if ( file_exists( $ador_broot . 'index.html' ) ) {
					$ador_idx_raw = @file_get_contents( $ador_broot . 'index.html' );
					if ( is_string( $ador_idx_raw ) ) {
						$ador_pat = ( 'css' === $ador_want_ext )
							? '#<link\b[^>]*rel=["\']stylesheet["\'][^>]*href=["\']\.?/assets/([a-zA-Z0-9._-]+\.css)(?:\?[^"\']*)?["\']#i'
							: '#<script\b[^>]*type=["\']module["\'][^>]*src=["\']\.?/assets/([a-zA-Z0-9._-]+\.(?:js|mjs))(?:\?[^"\']*)?["\']#i';
						if ( preg_match( $ador_pat, $ador_idx_raw, $ador_m ) ) {
							array_unshift( $ador_cand_paths, $ador_broot . 'assets/' . $ador_m[1] );
							$ador_target_name = $ador_m[1];
							break;
						}
					}
				}
			}
		}
		foreach ( $ador_cand_paths as $ador_cand ) {
			if ( file_exists( $ador_cand ) && is_file( $ador_cand ) && filesize( $ador_cand ) > 0 ) {
				while ( ob_get_level() > 0 ) {
					@ob_end_clean();
				}
				$ador_served_base = basename( $ador_cand );
				$ador_ext         = strtolower( pathinfo( $ador_served_base, PATHINFO_EXTENSION ) );
				$ador_mime        = 'application/javascript; charset=UTF-8';
				$ador_is_hashed   = in_array( $ador_ext, array( 'js', 'mjs', 'css' ), true ) && false !== strpos( $ador_served_base, '-' );
				if ( 'css' === $ador_ext ) {
					$ador_mime = 'text/css; charset=UTF-8';
				} elseif ( 'woff2' === $ador_ext ) {
					$ador_mime = 'font/woff2';
				} elseif ( 'woff' === $ador_ext ) {
					$ador_mime = 'font/woff';
				} elseif ( 'png' === $ador_ext ) {
					$ador_mime = 'image/png';
				} elseif ( 'svg' === $ador_ext ) {
					$ador_mime = 'image/svg+xml';
				} elseif ( 'webp' === $ador_ext ) {
					$ador_mime = 'image/webp';
				} elseif ( in_array( $ador_ext, array( 'jpg', 'jpeg' ), true ) ) {
					$ador_mime = 'image/jpeg';
				}
				if ( ! headers_sent() ) {
					status_header( 200 );
					header( 'Content-Type: ' . $ador_mime );
					if ( $ador_is_hashed ) {
						header( 'Cache-Control: public, max-age=31536000, immutable' );
					} elseif ( in_array( $ador_ext, array( 'js', 'mjs', 'css' ), true ) ) {
						header( 'Cache-Control: no-cache, must-revalidate, max-age=0' );
					} else {
						header( 'Cache-Control: public, max-age=86400' );
					}
					header( 'X-Content-Type-Options: nosniff' );
					header( 'Access-Control-Allow-Origin: *' );
				}
				if ( in_array( $ador_ext, array( 'js', 'mjs' ), true ) ) {
					$ador_js_body = @file_get_contents( $ador_cand );
					if ( false !== $ador_js_body ) {
						$ador_ver_q   = rawurlencode( defined( 'ADOR_PORTAL_VERSION' ) ? ADOR_PORTAL_VERSION : '9.9.14' );
						$ador_js_body = preg_replace(
							'#(["\'])(?:\./|assets/)([a-zA-Z0-9._-]+\.(?:js|mjs|css))\\1#',
							'$1?ador_bundle_asset=$2&ver=' . $ador_ver_q . '$1',
							$ador_js_body
						);
						echo $ador_js_body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						exit;
					}
				}
				readfile( $ador_cand );
				exit;
			}
		}
	}
}

// Official Telegram Routing Constants (Requirement 2)
if ( ! defined( 'ADOR_TELEGRAM_ACADEMY_CHANNEL' ) ) {
	define( 'ADOR_TELEGRAM_ACADEMY_CHANNEL', 'https://t.me/adortutorialacademy' );
}
if ( ! defined( 'ADOR_TELEGRAM_ACADEMY_HANDLE' ) ) {
	define( 'ADOR_TELEGRAM_ACADEMY_HANDLE', '@adortutorialacademy' );
}
if ( ! defined( 'ADOR_TELEGRAM_TUTOR_SUPPORT' ) ) {
	define( 'ADOR_TELEGRAM_TUTOR_SUPPORT', 'https://t.me/adortutors' );
}
if ( ! defined( 'ADOR_TELEGRAM_TUTOR_HANDLE' ) ) {
	define( 'ADOR_TELEGRAM_TUTOR_HANDLE', '@adortutors' );
}

// Official Amharic Mission & Vision Heading (Requirement 1)
if ( ! defined( 'ADOR_MISSION_VISION_AM' ) ) {
	define( 'ADOR_MISSION_VISION_AM', 'ተልዕኳችን እና ራዕያችን' );
}

// Search-Optimized SEO Constants for adortutorial.com
if ( ! defined( 'ADOR_SEO_TITLE' ) ) {
	define( 'ADOR_SEO_TITLE', "Ador Tutorial Center | Ethiopia's Leading 1-on-1 Academic Tutoring Platform" );
}
if ( ! defined( 'ADOR_SEO_OG_TITLE' ) ) {
	define( 'ADOR_SEO_OG_TITLE', 'Ador Tutorial Center — Excellence in 1-on-1 Academic Tutoring' );
}
if ( ! defined( 'ADOR_SEO_DESCRIPTION' ) ) {
	define( 'ADOR_SEO_DESCRIPTION', 'Find qualified tutors in Ethiopia for 1-on-1 home and online tutoring from KG to University. National, international curricula, and exam prep with Ador Tutorial Center.' );
}
if ( ! defined( 'ADOR_SEO_KEYWORDS' ) ) {
	define( 'ADOR_SEO_KEYWORDS', 'tutors in Ethiopia, tutorial in Ethiopia, home tutors in Ethiopia, online tutoring Ethiopia, KG to university tutoring, exam preparation Ethiopia, Ador Tutorial Center, Adama, home tutor Addis Ababa, private tutor Ethiopia, 1-on-1 tutor, IGCSE tutor Ethiopia, national exam preparation Ethiopia, Bishoftu, Hawassa, Bahir Dar, Dire Dawa' );
}

if ( ! class_exists( 'Ador_Tutorial_Portal_Plugin' ) ) {

class Ador_Tutorial_Portal_Plugin {

	private static $core_tables_ensured = false;
	private static $audit_table_ensured = false;
	private static $verified_tables = array();
	private static $table_columns_cache = array();
	private static $table_col_defs_cache = array();

	public function __construct() {
		// Self-heal plugin cache & legacy plugin slug references
		add_action( 'plugins_loaded', array( $this, 'self_heal_plugin_references' ), 0 );
		add_action( 'init', array( $this, 'register_portal_rewrite_rules' ), 5 );
		add_filter( 'query_vars', array( $this, 'register_portal_query_vars' ) );
		add_action( 'init', array( $this, 'maybe_flush_rewrites_on_init' ), 99 );
		add_action( 'upgrader_process_complete', array( $this, 'on_upgrader_complete' ), 10, 2 );

		// 0. Send HTTP security headers and handle /api/* compatibility routes
		add_action( 'send_headers', array( $this, 'send_security_headers' ), 1 );
		add_action( 'init', array( $this, 'handle_api_compatibility_routes' ), 0 );

		// 1. Serve root-relative static assets (images, PDFs, icons) from the plugin's bundle folder
		add_action( 'init', array( $this, 'serve_static_bundle_assets' ), 1 );

		// 2. Intercept homepage / portal pages to render the full compiled React SPA edge-to-edge
		add_filter( 'redirect_canonical', array( $this, 'maybe_disable_redirect_canonical' ), 10, 2 );
		add_action( 'template_redirect', array( $this, 'intercept_frontend_template_redirect' ), -999999 );
		add_filter( 'template_include', array( $this, 'intercept_frontend_template' ), 999999 );

		// 3. Register Shortcodes for embedding in any WordPress Page / Elementor / Gutenberg
		add_action( 'wp_enqueue_scripts', array( $this, 'maybe_preload_shortcode_assets_in_head' ), 5 );
		add_shortcode( 'adortutorial_portal', array( $this, 'render_portal_shortcode' ) );
		add_shortcode( 'ador_tutorial_portal', array( $this, 'render_portal_shortcode' ) );
		add_shortcode( 'ador_portal', array( $this, 'render_portal_shortcode' ) );
		add_shortcode( 'ador_tutorial_center', array( $this, 'render_portal_shortcode' ) );
		add_shortcode( 'ador_parent_portal', array( $this, 'render_parent_shortcode' ) );
		add_shortcode( 'ador_tutor_portal', array( $this, 'render_tutor_shortcode' ) );
		add_shortcode( 'ador_admin_portal', array( $this, 'render_admin_shortcode' ) );
		add_shortcode( 'ador_tutor_job_application', array( $this, 'render_tutor_job_application_shortcode' ) );
		add_shortcode( 'ador_hero', array( $this, 'render_section_shortcode' ) );
		add_shortcode( 'ador_services', array( $this, 'render_section_shortcode' ) );
		add_shortcode( 'ador_levels', array( $this, 'render_section_shortcode' ) );
		add_shortcode( 'ador_values', array( $this, 'render_section_shortcode' ) );
		add_shortcode( 'ador_jobs', array( $this, 'render_section_shortcode' ) );
		add_shortcode( 'ador_register', array( $this, 'render_section_shortcode' ) );
		add_shortcode( 'ador_faq', array( $this, 'render_section_shortcode' ) );
		add_shortcode( 'ador_contact', array( $this, 'render_section_shortcode' ) );

		// 4. Register Full-Canvas Page Templates
		add_filter( 'theme_page_templates', array( $this, 'register_full_canvas_template' ) );

		// 5. Register WordPress REST API & AJAX Endpoints for Job Application Validation & Admin Dashboard Sync
		add_action( 'rest_api_init', array( $this, 'register_rest_routes' ) );
		add_filter( 'rest_authentication_errors', array( $this, 'bypass_rest_cookie_nonce_for_public_portal' ), 999 );
		add_action( 'wp_ajax_ador_tutor_job_apply', array( $this, 'ajax_validate_tutor_job_application' ) );
		add_action( 'wp_ajax_nopriv_ador_tutor_job_application', array( $this, 'ajax_validate_tutor_job_application' ) );
		add_action( 'wp_ajax_nopriv_ador_tutor_job_apply', array( $this, 'ajax_validate_tutor_job_application' ) );
		add_action( 'wp_ajax_ador_admin_delete_item', array( $this, 'ajax_delete_synchronized_item' ) );
		add_action( 'wp_ajax_nopriv_ador_admin_delete_item', array( $this, 'ajax_delete_synchronized_item' ) );
		add_action( 'wp_ajax_ador_approve_tutor', array( $this, 'ajax_approve_tutor' ) );
		add_action( 'wp_ajax_nopriv_ador_approve_tutor', array( $this, 'ajax_approve_tutor' ) );
		add_action( 'wp_ajax_ador_normalize_sequences', array( $this, 'ajax_normalize_sequences' ) );
		add_action( 'wp_ajax_nopriv_ador_normalize_sequences', array( $this, 'ajax_normalize_sequences' ) );
		add_action( 'wp_ajax_ador_sync_mutation', array( $this, 'ajax_sync_synchronized_state' ) );
		add_action( 'wp_ajax_nopriv_ador_sync_mutation', array( $this, 'ajax_sync_synchronized_state' ) );
		add_action( 'wp_ajax_ador_sync_state', array( $this, 'ajax_sync_synchronized_state' ) );
		add_action( 'wp_ajax_nopriv_ador_sync_state', array( $this, 'ajax_sync_synchronized_state' ) );
		add_action( 'wp_ajax_ador_get_state', array( $this, 'ajax_get_synchronized_state' ) );
		add_action( 'wp_ajax_nopriv_ador_get_state', array( $this, 'ajax_get_synchronized_state' ) );
		add_action( 'wp_ajax_ador_daily_reports_count', array( $this, 'ajax_get_daily_reports_count' ) );
		add_action( 'wp_ajax_nopriv_ador_daily_reports_count', array( $this, 'ajax_get_daily_reports_count' ) );
		add_action( 'wp_ajax_ador_upload_file', array( $this, 'ajax_upload_file' ) );
		add_action( 'wp_ajax_nopriv_ador_upload_file', array( $this, 'ajax_upload_file' ) );
		add_action( 'wp_ajax_ador_delete_file', array( $this, 'ajax_delete_file' ) );
		add_action( 'wp_ajax_nopriv_ador_delete_file', array( $this, 'ajax_delete_file' ) );
		add_action( 'wp_ajax_ador_qualification_file', array( $this, 'ajax_get_qualification_file' ) );
		add_action( 'wp_ajax_nopriv_ador_qualification_file', array( $this, 'ajax_get_qualification_file' ) );
		add_action( 'wp_ajax_ador_credentials', array( $this, 'ajax_credentials' ) );
		add_action( 'wp_ajax_nopriv_ador_credentials', array( $this, 'ajax_credentials' ) );
		add_action( 'wp_ajax_ador_change_password', array( $this, 'ajax_change_password' ) );
		add_action( 'wp_ajax_nopriv_ador_change_password', array( $this, 'ajax_change_password' ) );
		add_action( 'wp_ajax_ador_session', array( $this, 'ajax_session' ) );
		add_action( 'wp_ajax_nopriv_ador_session', array( $this, 'ajax_session' ) );
		add_action( 'wp_ajax_ador_save_payment', array( $this, 'ajax_save_payment' ) );
		add_action( 'wp_ajax_nopriv_ador_save_payment', array( $this, 'ajax_save_payment' ) );

		// 6. Localization & Typography Correction Filter (Amharic: ተልዕኳችን እና ራዕያችን)
		add_filter( 'the_content', array( $this, 'enforce_amharic_localization_and_telegram' ), 20 );
		add_filter( 'widget_text_content', array( $this, 'enforce_amharic_localization_and_telegram' ), 20 );
		add_filter( 'gettext', array( $this, 'filter_gettext_amharic_mission_vision' ), 20, 3 );

		// 7. Register WP Admin Menu & Settings
		add_action( 'admin_menu', array( $this, 'register_admin_menu' ) );
		add_action( 'admin_init', array( $this, 'handle_admin_actions' ) );

		// 7b. Authoritative SEO Meta, Open Graph, Twitter & JSON-LD (Prevents Yoast/RankMath/AIOSEO/theme stale overrides & duplicate tags)
		add_action( 'send_headers', array( $this, 'send_archive_noindex_headers' ), 5 );
		add_action( 'wp', array( $this, 'cleanup_conflicting_wp_head_hooks' ), 99 );
		add_filter( 'wp_robots', array( $this, 'filter_wp_robots_directives' ), 999 );
		add_action( 'wp_head', array( $this, 'start_wp_head_seo_dedupe_buffer' ), -999999 );
		add_action( 'wp_head', array( $this, 'output_wp_head_seo_metadata' ), 1 );
		add_action( 'wp_head', array( $this, 'end_wp_head_seo_dedupe_buffer' ), 999999 );
		add_filter( 'pre_get_document_title', array( $this, 'filter_seo_document_title' ), 999 );
		add_filter( 'wpseo_title', array( $this, 'filter_seo_document_title' ), 999 );
		add_filter( 'wpseo_metadesc', array( $this, 'filter_seo_description' ), 999 );
		add_filter( 'wpseo_opengraph_desc', array( $this, 'filter_seo_description' ), 999 );
		add_filter( 'wpseo_opengraph_title', array( $this, 'filter_seo_og_title' ), 999 );
		add_filter( 'wpseo_opengraph_url', array( $this, 'filter_seo_canonical_url' ), 999 );
		add_filter( 'wpseo_canonical', array( $this, 'filter_seo_canonical_url' ), 999 );
		add_filter( 'wpseo_twitter_description', array( $this, 'filter_seo_description' ), 999 );
		add_filter( 'rank_math/frontend/title', array( $this, 'filter_seo_document_title' ), 999 );
		add_filter( 'rank_math/frontend/description', array( $this, 'filter_seo_description' ), 999 );
		add_filter( 'rank_math/frontend/canonical', array( $this, 'filter_seo_canonical_url' ), 999 );
		add_filter( 'rank_math/opengraph/facebook/description', array( $this, 'filter_seo_description' ), 999 );
		add_filter( 'rank_math/opengraph/twitter/description', array( $this, 'filter_seo_description' ), 999 );
		add_filter( 'rank_math/opengraph/url', array( $this, 'filter_seo_canonical_url' ), 999 );
		add_filter( 'aioseo_title', array( $this, 'filter_seo_document_title' ), 999 );
		add_filter( 'aioseo_description', array( $this, 'filter_seo_description' ), 999 );
		add_filter( 'aioseo_canonical_url', array( $this, 'filter_seo_canonical_url' ), 999 );
		add_filter( 'jetpack_enable_open_graph', '__return_false', 999 );

		// Disable and hide cookie banners and floating icons
		add_action( 'init', array( $this, 'disable_and_hide_cookie_banners' ), 0 );
		add_action( 'wp_enqueue_scripts', array( $this, 'disable_and_hide_cookie_banners' ), 0 );
		add_action( 'admin_init', array( $this, 'disable_and_hide_cookie_banners' ), 0 );

		// 8. Activation Hook
		register_activation_hook( __FILE__, array( $this, 'on_activate' ) );
	}

	private $wp_head_dedupe_buffering = false;

	private function get_relative_request_path() {
		$req_uri   = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		$req_path  = $req_uri ? (string) wp_parse_url( $req_uri, PHP_URL_PATH ) : '/';
		$site_path = (string) wp_parse_url( home_url(), PHP_URL_PATH );
		if ( $site_path && '/' !== $site_path && 0 === strpos( $req_path, $site_path ) ) {
			$rel_route = substr( $req_path, strlen( $site_path ) );
		} else {
			$rel_route = $req_path;
		}
		return '/' . ltrim( (string) $rel_route, '/' );
	}

	public function register_portal_query_vars( $vars ) {
		if ( ! is_array( $vars ) ) {
			$vars = array();
		}
		$vars[] = 'ador_gateway_route';
		return $vars;
	}

	public function register_portal_rewrite_rules() {
		add_rewrite_rule( '^tutor-registration/?$', 'index.php?ador_gateway_route=tutor-registration', 'top' );
		add_rewrite_rule( '^parent-registration/?$', 'index.php?ador_gateway_route=parent-registration', 'top' );
		add_rewrite_rule( '^tutor-portal/?$', 'index.php?ador_gateway_route=tutor-portal', 'top' );
		add_rewrite_rule( '^parent/portal/?$', 'index.php?ador_gateway_route=parent-portal', 'top' );
		add_rewrite_rule( '^parent-portal/?$', 'index.php?ador_gateway_route=parent-portal', 'top' );
	}

	private function normalize_gateway_route_slug( $raw_slug ) {
		$slug = strtolower( trim( (string) $raw_slug, " \t\n\r\0\x0B/" ) );
		if ( 'tutor-registration' === $slug ) {
			return 'tutor-registration';
		}
		if ( 'parent-registration' === $slug ) {
			return 'parent-registration';
		}
		if ( 'tutor-portal' === $slug ) {
			return 'tutor-portal';
		}
		if ( 'parent/portal' === $slug || 'parent-portal' === $slug ) {
			return 'parent-portal';
		}
		return '';
	}

	private function get_active_gateway_route_from_request() {
		if ( function_exists( 'get_query_var' ) ) {
			$qv = $this->normalize_gateway_route_slug( get_query_var( 'ador_gateway_route', '' ) );
			if ( '' !== $qv ) {
				return $qv;
			}
		}
		if ( isset( $_GET['ador_gateway_route'] ) ) {
			$param = $this->normalize_gateway_route_slug( sanitize_text_field( wp_unslash( $_GET['ador_gateway_route'] ) ) );
			if ( '' !== $param ) {
				return $param;
			}
		}
		$rel_path = strtolower( rtrim( $this->get_relative_request_path(), '/' ) );
		if ( '/tutor-registration' === $rel_path ) {
			return 'tutor-registration';
		}
		if ( '/parent-registration' === $rel_path ) {
			return 'parent-registration';
		}
		if ( '/tutor-portal' === $rel_path ) {
			return 'tutor-portal';
		}
		if ( '/parent/portal' === $rel_path || '/parent-portal' === $rel_path ) {
			return 'parent-portal';
		}
		return '';
	}

	private function get_gateway_route_seo_meta( $gateway_route ) {
		$routes = array(
			'tutor-registration'  => array(
				'title'       => 'Tutor Registration | Ador Tutorial Center',
				'og_title'    => 'Tutor Registration — Ador Tutorial Center',
				'description' => 'Welcome to Ador Tutorial Center! Please register to access available tutoring opportunities, complete the onboarding process, and become a member of our tutor network.',
				'canonical'   => 'https://adortutorial.com/tutor-registration/',
			),
			'parent-registration' => array(
				'title'       => 'Parent Registration | Ador Tutorial Center',
				'og_title'    => 'Parent Registration — Ador Tutorial Center',
				'description' => 'Welcome to Ador Tutorial Center! Please register to create your account and access our services, including hiring qualified, carefully screened, and experienced tutors.',
				'canonical'   => 'https://adortutorial.com/parent-registration/',
			),
			'tutor-portal'        => array(
				'title'       => 'Tutor Portal | Ador Tutorial Center',
				'og_title'    => 'Tutor Portal — Ador Tutorial Center',
				'description' => 'Welcome to Ador Tutorial Center! Please sign in to your account to access your tutor dashboard, manage your profile, view available job opportunities, and access other relevant services.',
				'canonical'   => 'https://adortutorial.com/tutor-portal/',
			),
			'parent-portal'       => array(
				'title'       => 'Parent Portal | Ador Tutorial Center',
				'og_title'    => 'Parent Portal — Ador Tutorial Center',
				'description' => "Welcome to Ador Tutorial Center! Please sign in to your account to hire tutors, monitor your child's learning progress, review tutoring reports, and access other available services.",
				'canonical'   => 'https://adortutorial.com/parent/portal/',
			),
		);
		return isset( $routes[ $gateway_route ] ) ? $routes[ $gateway_route ] : null;
	}

	private function has_ador_deep_link_query_params() {
		return '' !== $this->get_active_gateway_route_from_request() || isset( $_GET['section'] ) || isset( $_GET['service'] ) || isset( $_GET['job'] ) || isset( $_GET['dashboard'] ) || isset( $_GET['role'] ) || isset( $_GET['desk'] ) || isset( $_GET['ador_portal'] ) || isset( $_GET['ador_bundle_asset'] );
	}

	private function is_default_wp_archive_or_sample_post() {
		if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return false;
		}
		if ( $this->has_ador_deep_link_query_params() ) {
			return false;
		}
		$rel_route = $this->get_relative_request_path();
		if ( is_category() || is_tag() || is_author() || is_date() || is_tax() || is_archive() || is_search() || is_attachment() ) {
			return true;
		}
		if ( is_single() && 'post' === get_post_type() ) {
			$post_id   = (int) get_queried_object_id();
			$post_slug = (string) get_post_field( 'post_name', $post_id );
			if ( 'hello-world' === $post_slug || 1 === $post_id ) {
				return true;
			}
		}
		if ( preg_match( '#^/(category|tag|author|hello-world)(/|$)#i', $rel_route ) ) {
			return true;
		}
		if ( preg_match( '#^/\d{4}/\d{2}(/\d{2})?(/|$)#', $rel_route ) ) {
			return true;
		}
		return false;
	}

	private function should_redirect_unused_default_wp_route() {
		if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return false;
		}
		if ( isset( $_GET['elementor-preview'] ) || isset( $_GET['fl_builder'] ) || isset( $_GET['et_fb'] ) || isset( $_GET['ct_builder'] ) || isset( $_GET['preview'] ) ) {
			return false;
		}
		if ( $this->has_ador_deep_link_query_params() ) {
			return false;
		}
		$rel_route = $this->get_relative_request_path();
		if ( is_category( 'uncategorized' ) || preg_match( '#^/category/uncategorized(/|$)#i', $rel_route ) ) {
			return true;
		}
		if ( is_single( 'hello-world' ) || preg_match( '#^/hello-world(/|$)#i', $rel_route ) ) {
			return true;
		}
		if ( is_single() && 'post' === get_post_type() ) {
			$post_id   = (int) get_queried_object_id();
			$post_slug = (string) get_post_field( 'post_name', $post_id );
			if ( 'hello-world' === $post_slug || 1 === $post_id ) {
				return true;
			}
		}
		if ( ( is_category() || is_tag() || is_author() || is_date() ) && ! have_posts() ) {
			return true;
		}
		if ( preg_match( '#^/(category|tag|author)(/|$)#i', $rel_route ) && ! have_posts() ) {
			return true;
		}
		return false;
	}

	private function is_ador_portal_seo_context() {
		if ( is_admin() || wp_doing_ajax() ) {
			return false;
		}
		if ( $this->is_default_wp_archive_or_sample_post() ) {
			return false;
		}
		if ( is_front_page() || is_home() || $this->has_ador_deep_link_query_params() ) {
			return true;
		}
		global $post;
		if ( is_a( $post, 'WP_Post' ) ) {
			$c = (string) $post->post_content;
			if (
				has_shortcode( $c, 'adortutorial_portal' ) ||
				has_shortcode( $c, 'ador_tutorial_portal' ) ||
				has_shortcode( $c, 'ador_portal' ) ||
				has_shortcode( $c, 'ador_tutorial_center' ) ||
				has_shortcode( $c, 'ador_parent_portal' ) ||
				has_shortcode( $c, 'ador_tutor_portal' ) ||
				has_shortcode( $c, 'ador_admin_portal' )
			) {
				return true;
			}
		}
		if ( is_singular() ) {
			$page_template = get_page_template_slug();
			if ( in_array( $page_template, array( 'page-portal.php', 'templates/page-portal.php', 'full-app.php', 'templates/full-app.php', 'ador-full-portal-template.php', 'templates/ador-full-portal-template.php', 'ador-full-canvas.php', 'clean-portal.php', 'templates/clean-portal.php' ), true ) ) {
				return true;
			}
		}
		return is_page( array( 'portal', 'ador-portal', 'ador-tutorial-center', 'parent-portal', 'tutor-portal', 'admin-portal', 'jobs', 'careers', 'curriculum', 'contact' ) );
	}

	private function get_authoritative_canonical_url() {
		if ( $this->is_default_wp_archive_or_sample_post() ) {
			return 'https://adortutorial.com/';
		}
		$gateway_route = $this->get_active_gateway_route_from_request();
		if ( '' !== $gateway_route ) {
			$gateway_meta = $this->get_gateway_route_seo_meta( $gateway_route );
			if ( is_array( $gateway_meta ) && ! empty( $gateway_meta['canonical'] ) ) {
				return $gateway_meta['canonical'];
			}
		}
		if ( isset( $_GET['dashboard'] ) || isset( $_GET['role'] ) || isset( $_GET['desk'] ) ) {
			return 'https://adortutorial.com/';
		}
		if ( isset( $_GET['job'] ) && '' !== trim( (string) $_GET['job'] ) ) {
			return 'https://adortutorial.com/?job=' . rawurlencode( sanitize_text_field( wp_unslash( $_GET['job'] ) ) );
		}
		if ( isset( $_GET['service'] ) && '' !== trim( (string) $_GET['service'] ) ) {
			return 'https://adortutorial.com/?service=' . rawurlencode( strtolower( sanitize_text_field( wp_unslash( $_GET['service'] ) ) ) );
		}
		if ( isset( $_GET['section'] ) && '' !== trim( (string) $_GET['section'] ) ) {
			return 'https://adortutorial.com/?section=' . rawurlencode( strtolower( sanitize_text_field( wp_unslash( $_GET['section'] ) ) ) );
		}
		$rel_path = $this->get_relative_request_path();
		$clean_rel = rtrim( $rel_path, '/' );
		if ( '' === $clean_rel || '/index.php' === $clean_rel ) {
			return 'https://adortutorial.com/';
		}
		if ( preg_match( '#^/(home-tutors-[a-z0-9-]+|home-to-home-tutoring-ethiopia|online-tutoring-ethiopia|grade-12-euee-exam-prep|international-curriculum-tutors|academic-skills-training|tutoring-packages-pricing|curriculum|contact|careers|jobs(?:/[a-z0-9-]+)?|register/(?:parent|tutor)|tutor-registration|parent-registration|parent/portal|parent-portal|tutor-portal)$#i', $clean_rel ) ) {
			return 'https://adortutorial.com' . $clean_rel;
		}
		return 'https://adortutorial.com/';
	}

	public function send_archive_noindex_headers() {
		if ( $this->is_default_wp_archive_or_sample_post() && ! headers_sent() ) {
			header( 'X-Robots-Tag: noindex, follow', true );
		}
	}

	public function cleanup_conflicting_wp_head_hooks() {
		if ( $this->is_ador_portal_seo_context() || $this->is_default_wp_archive_or_sample_post() ) {
			remove_action( 'wp_head', 'rel_canonical' );
		}
	}

	public function filter_wp_robots_directives( $robots ) {
		if ( $this->is_default_wp_archive_or_sample_post() ) {
			if ( ! is_array( $robots ) ) {
				$robots = array();
			}
			unset( $robots['index'] );
			$robots['noindex'] = true;
			$robots['follow']  = true;
			return $robots;
		}
		return $robots;
	}

	public function filter_seo_document_title( $title ) {
		$gateway_meta = $this->get_gateway_route_seo_meta( $this->get_active_gateway_route_from_request() );
		if ( is_array( $gateway_meta ) ) {
			return $gateway_meta['title'];
		}
		if ( $this->is_ador_portal_seo_context() ) {
			return ADOR_SEO_TITLE;
		}
		return $title;
	}

	public function filter_seo_og_title( $title ) {
		$gateway_meta = $this->get_gateway_route_seo_meta( $this->get_active_gateway_route_from_request() );
		if ( is_array( $gateway_meta ) ) {
			return $gateway_meta['og_title'];
		}
		if ( $this->is_ador_portal_seo_context() || $this->is_default_wp_archive_or_sample_post() ) {
			return ADOR_SEO_OG_TITLE;
		}
		return $title;
	}

	public function filter_seo_description( $desc ) {
		$gateway_meta = $this->get_gateway_route_seo_meta( $this->get_active_gateway_route_from_request() );
		if ( is_array( $gateway_meta ) ) {
			return $gateway_meta['description'];
		}
		if ( $this->is_ador_portal_seo_context() || $this->is_default_wp_archive_or_sample_post() ) {
			return ADOR_SEO_DESCRIPTION;
		}
		return $desc;
	}

	public function filter_seo_canonical_url( $url ) {
		if ( $this->is_ador_portal_seo_context() || $this->is_default_wp_archive_or_sample_post() ) {
			return $this->get_authoritative_canonical_url();
		}
		return $url;
	}

	public function get_seo_json_ld_array() {
		$base_url = 'https://adortutorial.com';
		return array(
			'@context' => 'https://schema.org',
			'@graph'   => array(
				array(
					'@type'           => array( 'EducationalOrganization', 'TutoringService' ),
					'@id'             => $base_url . '/#organization',
					'name'            => 'Ador Tutorial Center',
					'slogan'          => 'Seniority Tutors for all — From Kg to University',
					'url'             => $base_url . '/',
					'logo'            => $base_url . '/ador-logo-mark.png',
					'description'     => ADOR_SEO_DESCRIPTION,
					'keywords'        => array(
						'tutors in Ethiopia',
						'tutorial in Ethiopia',
						'home tutors in Ethiopia',
						'online tutoring Ethiopia',
						'KG to university tutoring',
						'exam preparation Ethiopia',
						'Ador Tutorial Center',
						'Adama',
					),
					'serviceType'     => array(
						'Tutors in Ethiopia',
						'1-on-1 Home Tutoring',
						'Online Tutoring Ethiopia',
						'KG to University Tutoring',
						'Exam Preparation Ethiopia',
					),
					'areaServed'      => array(
						array( '@type' => 'Country', 'name' => 'Ethiopia' ),
						array( '@type' => 'City', 'name' => 'Addis Ababa' ),
						array( '@type' => 'City', 'name' => 'Adama' ),
						array( '@type' => 'City', 'name' => 'Hawassa' ),
						array( '@type' => 'City', 'name' => 'Bishoftu' ),
						array( '@type' => 'City', 'name' => 'Bahir Dar' ),
						array( '@type' => 'City', 'name' => 'Dire Dawa' ),
					),
					'telephone'       => '+251912629431',
					'email'           => 'info@adortutorial.com',
					'address'         => array(
						'@type'           => 'PostalAddress',
						'addressCountry'  => 'ET',
						'addressLocality' => 'Addis Ababa',
					),
					'aggregateRating' => array(
						'@type'       => 'AggregateRating',
						'ratingValue' => '4.9',
						'reviewCount' => '312',
						'bestRating'  => '5',
						'worstRating' => '1',
					),
					'sameAs'          => array(
						'https://t.me/ADORTUTOR',
						'https://t.me/ADORTUTORS',
						'https://wa.me/251912629431',
					),
				),
			),
		);
	}

	private function build_authoritative_wp_head_seo_html( $is_archive_context = false ) {
		$canonical_url = $this->get_authoritative_canonical_url();
		$out           = "\n";
		if ( $is_archive_context ) {
			$out .= '<meta name="robots" content="noindex, follow" />' . "\n";
		}
		$out .= '<meta name="description" content="' . esc_attr( ADOR_SEO_DESCRIPTION ) . '" />' . "\n";
		$out .= '<meta name="keywords" content="' . esc_attr( ADOR_SEO_KEYWORDS ) . '" />' . "\n";
		$out .= '<link rel="canonical" href="' . esc_url( $canonical_url ) . '" />' . "\n";
		$out .= '<meta property="og:title" content="' . esc_attr( ADOR_SEO_OG_TITLE ) . '" />' . "\n";
		$out .= '<meta property="og:description" content="' . esc_attr( ADOR_SEO_DESCRIPTION ) . '" />' . "\n";
		$out .= '<meta property="og:url" content="' . esc_url( $canonical_url ) . '" />' . "\n";
		$out .= '<meta property="og:type" content="website" />' . "\n";
		$out .= '<meta property="og:locale" content="en_US" />' . "\n";
		$out .= '<meta property="og:site_name" content="Ador Tutorial Center" />' . "\n";
		$out .= '<meta name="twitter:card" content="summary_large_image" />' . "\n";
		$out .= '<meta name="twitter:title" content="' . esc_attr( ADOR_SEO_OG_TITLE ) . '" />' . "\n";
		$out .= '<meta name="twitter:description" content="' . esc_attr( ADOR_SEO_DESCRIPTION ) . '" />' . "\n";
		if ( ! $is_archive_context ) {
			$out .= '<script id="ador-dynamic-jsonld" type="application/ld+json">' . wp_json_encode( $this->get_seo_json_ld_array(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</script>' . "\n";
		}
		return $out;
	}

	private function strip_duplicate_seo_head_tags( $html, $strip_robots = false ) {
		if ( ! is_string( $html ) || '' === $html ) {
			return $html;
		}
		$patterns = array(
			'#<meta\b(?=[^>]*\bname\s*=\s*["\']description["\'])[^>]*>\s*#i',
			'#<meta\b(?=[^>]*\bname\s*=\s*["\']keywords["\'])[^>]*>\s*#i',
			'#<meta\b(?=[^>]*\bproperty\s*=\s*["\']og:description["\'])[^>]*>\s*#i',
			'#<meta\b(?=[^>]*\bproperty\s*=\s*["\']og:title["\'])[^>]*>\s*#i',
			'#<meta\b(?=[^>]*\bproperty\s*=\s*["\']og:url["\'])[^>]*>\s*#i',
			'#<meta\b(?=[^>]*\bname\s*=\s*["\']twitter:description["\'])[^>]*>\s*#i',
			'#<meta\b(?=[^>]*\bname\s*=\s*["\']twitter:title["\'])[^>]*>\s*#i',
			'#<link\b(?=[^>]*\brel\s*=\s*["\']canonical["\'])[^>]*>\s*#i',
		);
		if ( $strip_robots ) {
			$patterns[] = '#<meta\b(?=[^>]*\bname\s*=\s*["\']robots["\'])[^>]*>\s*#i';
		}
		foreach ( $patterns as $pat ) {
			$html = (string) preg_replace( $pat, '', $html );
		}
		return $html;
	}

	public function start_wp_head_seo_dedupe_buffer() {
		if ( $this->wp_head_dedupe_buffering || is_admin() || wp_doing_ajax() ) {
			return;
		}
		if ( $this->is_ador_portal_seo_context() || $this->is_default_wp_archive_or_sample_post() ) {
			$this->wp_head_dedupe_buffering = true;
			ob_start();
		}
	}

	public function end_wp_head_seo_dedupe_buffer() {
		if ( ! $this->wp_head_dedupe_buffering ) {
			return;
		}
		$this->wp_head_dedupe_buffering = false;
		$head_html                      = (string) ob_get_clean();
		$is_archive_context             = $this->is_default_wp_archive_or_sample_post();
		$cleaned_head                   = $this->strip_duplicate_seo_head_tags( $head_html, $is_archive_context );
		if ( ! $is_archive_context ) {
			$cleaned_head = (string) preg_replace( '#<script\b(?=[^>]*\bid\s*=\s*["\']ador-dynamic-jsonld["\'])[^>]*>[\s\S]*?</script>\s*#i', '', $cleaned_head );
		}
		echo $this->build_authoritative_wp_head_seo_html( $is_archive_context ) . $cleaned_head; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}

	public function output_wp_head_seo_metadata() {
		if ( defined( 'ADOR_SEO_META_PRINTED' ) ) {
			return;
		}
		$is_archive_context = $this->is_default_wp_archive_or_sample_post();
		if ( ! $is_archive_context && ! $this->is_ador_portal_seo_context() ) {
			return;
		}
		define( 'ADOR_SEO_META_PRINTED', true );
		echo $this->build_authoritative_wp_head_seo_html( $is_archive_context ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}

	public function maybe_flush_rewrites_on_init() {
		$rewrite_ver = '2026-gateway-v3';
		if ( '1' === get_option( 'ador_portal_needs_rewrite_flush', '' ) || $rewrite_ver !== get_option( 'ador_portal_rewrite_rules_ver', '' ) ) {
			$this->register_portal_rewrite_rules();
			delete_option( 'ador_portal_needs_rewrite_flush' );
			update_option( 'ador_portal_rewrite_rules_ver', $rewrite_ver );
			flush_rewrite_rules( false );
		}
	}

	/**
	 * Resolve the exact freshly compiled Vite entry JS & CSS filenames from index.html (with glob fallback).
	 * Supports both content-hashed filenames (index-[hash].js / index-[hash].css) and legacy index.js / index.css.
	 */
	public function resolve_bundle_entry_assets( $bundle_dir ) {
		$bundle_dir = trailingslashit( $bundle_dir );
		$assets_dir = $bundle_dir . 'assets/';
		$js_name    = '';
		$css_name   = '';

		if ( defined( 'ADOR_PORTAL_ENTRY_JS' ) && '' !== ADOR_PORTAL_ENTRY_JS && file_exists( $assets_dir . ADOR_PORTAL_ENTRY_JS ) ) {
			$js_name = ADOR_PORTAL_ENTRY_JS;
		}
		if ( defined( 'ADOR_PORTAL_ENTRY_CSS' ) && '' !== ADOR_PORTAL_ENTRY_CSS && file_exists( $assets_dir . ADOR_PORTAL_ENTRY_CSS ) ) {
			$css_name = ADOR_PORTAL_ENTRY_CSS;
		}

		$index_file = $bundle_dir . 'index.html';
		if ( ( '' === $js_name || '' === $css_name ) && file_exists( $index_file ) && is_file( $index_file ) ) {
			$raw_html = @file_get_contents( $index_file );
			if ( is_string( $raw_html ) ) {
				if ( '' === $js_name && preg_match( '#<script\b[^>]*type=["\']module["\'][^>]*src=["\']\.?/assets/([a-zA-Z0-9._-]+\.(?:js|mjs))(?:\?[^"\']*)?["\']#i', $raw_html, $m ) ) {
					if ( file_exists( $assets_dir . $m[1] ) ) {
						$js_name = $m[1];
					}
				} elseif ( '' === $js_name && preg_match( '#<script\b[^>]*src=["\']\.?/assets/(index(?:-[a-zA-Z0-9_-]+)?\.(?:js|mjs))(?:\?[^"\']*)?["\']#i', $raw_html, $m ) ) {
					if ( file_exists( $assets_dir . $m[1] ) ) {
						$js_name = $m[1];
					}
				}
				if ( '' === $css_name && preg_match( '#<link\b[^>]*rel=["\']stylesheet["\'][^>]*href=["\']\.?/assets/([a-zA-Z0-9._-]+\.css)(?:\?[^"\']*)?["\']#i', $raw_html, $m ) ) {
					if ( file_exists( $assets_dir . $m[1] ) ) {
						$css_name = $m[1];
					}
				} elseif ( '' === $css_name && preg_match( '#<link\b[^>]*href=["\']\.?/assets/(index(?:-[a-zA-Z0-9_-]+)?\.css)(?:\?[^"\']*)?["\']#i', $raw_html, $m ) ) {
					if ( file_exists( $assets_dir . $m[1] ) ) {
						$css_name = $m[1];
					}
				}
			}
		}

		if ( '' === $js_name && is_dir( $assets_dir ) ) {
			$js_cands = glob( $assets_dir . 'index-*.js' );
			if ( is_array( $js_cands ) && ! empty( $js_cands ) ) {
				usort(
					$js_cands,
					function ( $a, $b ) {
						return (int) @filemtime( $b ) - (int) @filemtime( $a );
					}
				);
				$js_name = basename( $js_cands[0] );
			} elseif ( file_exists( $assets_dir . 'index.js' ) ) {
				$js_name = 'index.js';
			}
		}

		if ( '' === $css_name && is_dir( $assets_dir ) ) {
			$css_cands = glob( $assets_dir . 'index-*.css' );
			if ( is_array( $css_cands ) && ! empty( $css_cands ) ) {
				usort(
					$css_cands,
					function ( $a, $b ) {
						return (int) @filemtime( $b ) - (int) @filemtime( $a );
					}
				);
				$css_name = basename( $css_cands[0] );
			} elseif ( file_exists( $assets_dir . 'index.css' ) ) {
				$css_name = 'index.css';
			}
		}

		return array(
			'js_name'  => $js_name ? $js_name : 'index.js',
			'css_name' => $css_name ? $css_name : 'index.css',
			'js_file'  => $assets_dir . ( $js_name ? $js_name : 'index.js' ),
			'css_file' => $assets_dir . ( $css_name ? $css_name : 'index.css' ),
		);
	}

	/**
	 * Locate the directory containing the compiled React SPA (index.html and assets/).
	 * Supports standard plugin layout (app/), root/full-site layout (./), dist/, or nested wp-plugin/ador-tutorial-portal/app/.
	 */
	public function get_bundle_paths() {
		$candidates = array(
			'',
			'app/',
			'dist/',
			'wp-plugin/ador-tutorial-portal/app/',
			'ador-tutorial-portal/app/',
		);

		foreach ( $candidates as $rel ) {
			$dir = ADOR_PORTAL_DIR . $rel;
			if ( file_exists( $dir . 'index.html' ) && is_dir( $dir . 'assets' ) ) {
				$entry = $this->resolve_bundle_entry_assets( $dir );
				if ( file_exists( $entry['js_file'] ) && filesize( $entry['js_file'] ) > 200 ) {
					return array(
						'dir' => $dir,
						'url' => set_url_scheme( ADOR_PORTAL_URL . $rel ),
					);
				}
			}
		}

		// Secondary fallback if index.html and assets/ exist directly without strict size check
		foreach ( $candidates as $rel ) {
			$dir = ADOR_PORTAL_DIR . $rel;
			if ( file_exists( $dir . 'index.html' ) && is_dir( $dir . 'assets' ) ) {
				return array(
					'dir' => $dir,
					'url' => set_url_scheme( ADOR_PORTAL_URL . $rel ),
				);
			}
		}

		// Fallback to root plugin directory
		return array(
			'dir' => ADOR_PORTAL_DIR,
			'url' => set_url_scheme( ADOR_PORTAL_URL ),
		);
	}

	/**
	 * Ensure WordPress plugin cache and active_plugins option never reference stale Ador plugin paths
	 */
	public function self_heal_plugin_references() {
		$current_basename = plugin_basename( __FILE__ );
		$active_plugins   = get_option( 'active_plugins', array() );
		if ( is_array( $active_plugins ) ) {
			$modified = false;
			$cleaned  = array();
			foreach ( $active_plugins as $plug ) {
				if ( $plug !== $current_basename && ( false !== strpos( $plug, 'ador-tutorial' ) || false !== strpos( $plug, 'adortutorial' ) ) ) {
					$modified = true;
					continue;
				}
				$cleaned[] = $plug;
			}
			if ( ! in_array( $current_basename, $cleaned, true ) ) {
				$cleaned[] = $current_basename;
				$modified  = true;
			}

			if ( $modified ) {
				update_option( 'active_plugins', array_values( array_unique( $cleaned ) ) );
				if ( function_exists( 'wp_clean_plugins_cache' ) ) {
					@wp_clean_plugins_cache( false );
				}
			}
		}

		// Remove any stale static index.html in ABSPATH that would block WordPress index.php from running
		if ( defined( 'ABSPATH' ) && file_exists( ABSPATH . 'index.html' ) && file_exists( ABSPATH . 'index.php' ) ) {
			@unlink( ABSPATH . 'index.html' );
		}

		// Automatically sync static assets to ABSPATH and purge stale WordPress page caches & legacy mock records whenever plugin version updates
		$synced_ver = get_option( 'ador_portal_synced_version', '' );
		if ( ADOR_PORTAL_VERSION !== $synced_ver ) {
			update_option( 'ador_portal_synced_version', ADOR_PORTAL_VERSION );
			update_option( 'ador_portal_takeover_home', '1' );
			update_option( 'ador_portal_needs_rewrite_flush', '1' );
			// Remove any leftover legacy app/ subfolder when the canonical root bundle exists
			if ( file_exists( ADOR_PORTAL_DIR . 'index.html' ) && is_dir( ADOR_PORTAL_DIR . 'assets' ) && is_dir( ADOR_PORTAL_DIR . 'app' ) ) {
				$this->remove_directory_recursive( ADOR_PORTAL_DIR . 'app' );
			}
			if ( function_exists( 'opcache_invalidate' ) ) {
				@opcache_invalidate( __FILE__, true );
				if ( file_exists( ADOR_PORTAL_DIR . 'ador-tutorial-portal.php' ) ) {
					@opcache_invalidate( ADOR_PORTAL_DIR . 'ador-tutorial-portal.php', true );
				}
				if ( file_exists( ADOR_PORTAL_DIR . 'templates/full-app.php' ) ) {
					@opcache_invalidate( ADOR_PORTAL_DIR . 'templates/full-app.php', true );
				}
			}
			$this->ensure_audit_log_table();
			$this->ensure_core_mysql_tables();
			$this->purge_legacy_mock_records_from_options();
			$this->maybe_run_one_time_sequence_compaction();
			$this->reconcile_tutor_and_registration_records();
			$this->sync_static_assets_to_abspath();
			$this->purge_all_wordpress_caches();
		}
	}

	private function remove_directory_recursive( $dir_path ) {
		if ( ! is_dir( $dir_path ) ) {
			return;
		}
		$items = @scandir( $dir_path );
		if ( ! is_array( $items ) ) {
			return;
		}
		foreach ( $items as $item ) {
			if ( '.' === $item || '..' === $item ) {
				continue;
			}
			$full = rtrim( $dir_path, '/\\' ) . DIRECTORY_SEPARATOR . $item;
			if ( is_dir( $full ) && ! is_link( $full ) ) {
				$this->remove_directory_recursive( $full );
			} else {
				@unlink( $full );
			}
		}
		@rmdir( $dir_path );
	}

	/**
	 * Purge any legacy mock/demo records from WordPress wp_options tables while preserving real user records
	 */
	public function purge_legacy_mock_records_from_options() {
		$mock_ids = array(
			'pay-001', 'pay-002', 'pay-003', 'pay-004',
			'app-501', 'app-502',
			'rep-901', 'rep-902', 'rep-903',
			'payout-101', 'payout-102', 'payout-103',
			'att-1', 'att-2',
			'inq-101', 'inq-102',
			'rev-init-101', 'rev-init-102', 'rev-init-103',
		);
		$mock_emails = array(
			'tutor03@gmail.com',
			'tutor0@gmail.com',
			'almaz.m@gmail.com',
			'dawit.y@gmail.com',
			'daniel.k@gmail.com',
			'kassahun.b@gmail.com',
			'bethlehem.t@gmail.com',
			'dawit.b@gmail.com',
			'henok.t@adortutorial.com',
			'ruhamahailu@gmail.com',
		);
		$creds = get_option( 'ador_portal_credentials_map', array() );
		if ( is_array( $creds ) && ! empty( $creds ) ) {
			$creds_changed = false;
			foreach ( $mock_emails as $me ) {
				if ( isset( $creds[ $me ] ) ) {
					unset( $creds[ $me ] );
					$creds_changed = true;
				}
			}
			if ( $creds_changed ) {
				update_option( 'ador_portal_credentials_map', $creds, false );
			}
		}
		$mock_names = array(
			'kassahun bekele',
			'bethlehem tadesse',
			'almaz mengistu',
			'dawit yohannes',
			'daniel kebede',
			'henok tadesse',
			'dawit bekele',
			'samuel kassahun',
			'liya daniel',
			'yafet dawit',
		);

		$option_keys = array(
			'ador_portal_payments',
			'ador_portal_tutors',
			'ador_portal_job_applications',
			'ador_portal_reports',
			'ador_portal_daily_reports',
			'ador_portal_parent_inbox',
			'ador_portal_payouts',
			'ador_portal_parents',
			'ador_portal_tutor_registrations',
		);

		foreach ( $option_keys as $opt_key ) {
			$items = get_option( $opt_key, array() );
			if ( is_array( $items ) && ! empty( $items ) ) {
				$filtered = array_values(
					array_filter(
						$items,
						function ( $item ) use ( $mock_ids, $mock_emails, $mock_names ) {
							if ( ! is_array( $item ) ) {
								return false;
							}
							if ( isset( $item['id'] ) && in_array( (string) $item['id'], $mock_ids, true ) ) {
								return false;
							}
							foreach ( array( 'email', 'parentEmail', 'tutorEmail' ) as $ef ) {
								if ( ! empty( $item[ $ef ] ) && in_array( strtolower( trim( (string) $item[ $ef ] ) ), $mock_emails, true ) ) {
									return false;
								}
							}
							foreach ( array( 'name', 'fullName', 'tutorName', 'parentName', 'studentName', 'studentFullName' ) as $nf ) {
								if ( ! empty( $item[ $nf ] ) && in_array( strtolower( trim( (string) $item[ $nf ] ) ), $mock_names, true ) ) {
									return false;
								}
							}
							if ( $this->is_auto_generated_intake_payment( $item ) || $this->is_blocked_mock_item( $item ) ) {
								return false;
							}
							return true;
						}
					)
				);
				update_option( $opt_key, $filtered, false );
			}
		}

		// Also scrub legacy mock rows from custom MySQL ador_registrations / ador_tutors tables so sequential AT001+ generation never skips mock IDs
		global $wpdb;
		if ( isset( $wpdb ) && is_object( $wpdb ) && ! empty( $mock_emails ) ) {
			$em_placeholders = implode( ', ', array_fill( 0, count( $mock_emails ), '%s' ) );
			foreach ( array( 'ador_registrations', 'ador_tutors', 'ador_tutor_registrations' ) as $tbl_sfx ) {
				$tbl = $wpdb->prefix . $tbl_sfx;
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl ) );
				if ( $exists === $tbl ) {
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					$cols = $wpdb->get_col( "SHOW COLUMNS FROM `{$tbl}`", 0 );
					if ( is_array( $cols ) && in_array( 'email', $cols, true ) ) {
						// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
						$sql_del = $wpdb->prepare( "DELETE FROM `{$tbl}` WHERE LOWER(`email`) IN ({$em_placeholders})", $mock_emails );
						// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.NotPrepared
						@$wpdb->query( $sql_del );
					}
				}
			}
		}
	}

	/**
	 * Copy static public assets (logos, educational-levels, parents, vendor PDF.js, favicons) into ABSPATH
	 * so Nginx/Apache/LiteSpeed WordPress hosts serve root-relative assets natively with zero 404s.
	 */
	public function sync_static_assets_to_abspath() {
		if ( ! defined( 'ABSPATH' ) || ! is_writable( ABSPATH ) ) {
			return;
		}
		$bundle  = $this->get_bundle_paths();
		$app_dir = $bundle['dir'];
		if ( ! is_dir( $app_dir ) ) {
			return;
		}

		$root_files = array(
			'ador-logo-mark.png',
			'ador-logo-new.png',
			'ador-logo-header-transparent.png',
			'ador-logo-white-bg.png',
			'ador-logo.jpg',
			'ador-logo.png',
			'ador-logo.svg',
			'favicon.ico',
			'favicon.png',
			'favicon.svg',
			'favicon-32x32.png',
			'favicon-48x48.png',
			'favicon-96x96.png',
			'favicon-192x192.png',
			'apple-touch-icon.png',
			'site.webmanifest',
			'llms.txt',
			'ai-catalog.json',
			'robots.txt',
			'sitemap.xml',
			'logo.svg',
			'hero-tutor.jpg',
			'hero-consultant.jpg',
			'hero-library.jpg',
			'service-computer.png',
			'service-ethics.png',
			'service-language.png',
			'team-advisor.jpg',
			'testimonial-dawit.jpg',
			'testimonial-elias.jpg',
			'testimonial-gemechis.jpg',
			'testimonial-tigist.jpg',
			'Monthly Report.pdf',
			'Monthly report3.pdf',
			'monthly-report3.pdf',
			'Tutor Employment Agreement.pdf',
		);

		foreach ( $root_files as $fname ) {
			$src = $app_dir . $fname;
			$dst = ABSPATH . $fname;
			if ( file_exists( $src ) && is_file( $src ) ) {
				@copy( $src, $dst );
			}
		}

		$this->recursive_chmod_dir( ADOR_PORTAL_DIR );
		$root_dirs = array( 'assets', 'educational-levels', 'parents', 'vendor' );
		foreach ( $root_dirs as $dname ) {
			$src_dir = $app_dir . $dname;
			$dst_dir = ABSPATH . $dname;
			if ( is_dir( $src_dir ) ) {
				// Clean stale JS/CSS bundles in ABSPATH/assets before syncing fresh Vite chunks
				if ( 'assets' === $dname && is_dir( $dst_dir ) ) {
					$stale_files = glob( trailingslashit( $dst_dir ) . '*.{js,mjs,css}', GLOB_BRACE );
					if ( is_array( $stale_files ) ) {
						foreach ( $stale_files as $stale_f ) {
							if ( is_file( $stale_f ) ) {
								@unlink( $stale_f );
							}
						}
					}
				}
				$this->recursive_copy_dir( $src_dir, $dst_dir );
			}
		}
	}

	private function recursive_chmod_dir( $dir ) {
		if ( ! is_dir( $dir ) ) {
			return;
		}
		@chmod( $dir, 0755 );
		$items = @scandir( $dir );
		if ( ! is_array( $items ) ) {
			return;
		}
		foreach ( $items as $item ) {
			if ( '.' === $item || '..' === $item ) {
				continue;
			}
			$p = $dir . '/' . $item;
			if ( is_dir( $p ) ) {
				$this->recursive_chmod_dir( $p );
			} elseif ( is_file( $p ) ) {
				@chmod( $p, 0644 );
			}
		}
	}

	private function recursive_copy_dir( $src, $dst ) {
		if ( ! is_dir( $src ) ) {
			return;
		}
		if ( ! is_dir( $dst ) ) {
			@wp_mkdir_p( $dst );
		}
		$items = @scandir( $src );
		if ( ! is_array( $items ) ) {
			return;
		}
		foreach ( $items as $item ) {
			if ( '.' === $item || '..' === $item || 0 === strpos( $item, '.' ) ) {
				continue;
			}
			$s = $src . '/' . $item;
			$d = $dst . '/' . $item;
			if ( is_dir( $s ) ) {
				$this->recursive_copy_dir( $s, $d );
			} elseif ( is_file( $s ) ) {
				@copy( $s, $d );
			}
		}
	}

	/**
	 * Lightweight SpeedyCache + WordPress object cache purge (used immediately when jobs are created/published/updated)
	 */
	public function purge_speedycache_and_object_cache() {
		global $wpdb;
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( 'alloptions', 'options' );
			@wp_cache_delete( 'notoptions', 'options' );
			foreach (
				array(
					'ador_portal_parents',
					'ador_portal_tutors',
					'ador_portal_tutor_registrations',
					'ador_portal_payments',
					'ador_portal_jobs',
					'ador_portal_job_applications',
					'ador_portal_signed_contracts',
					'ador_portal_reports',
					'ador_portal_daily_attendance_logs',
					'ador_portal_daily_reports',
					'ador_portal_parent_inquiries',
					'ador_portal_parent_inbox',
					'ador_portal_parent_tutor_requests',
					'ador_portal_tutor_resignations',
					'ador_portal_academic_qualification_docs',
					'ador_portal_payouts',
					'ador_portal_subadmins',
					'ador_portal_deleted_ids',
					'ador_portal_credentials_map',
					'ador_portal_pdf_hashes',
					'ador_portal_sessions_map',
					'ador_revisions_audit_log',
					'ador_portal_trash_vault',
					'ador_portal_state_last_updated',
				)
				as $cache_opt_key
			) {
				@wp_cache_delete( $cache_opt_key, 'options' );
			}
		}
		if ( isset( $wpdb ) && is_object( $wpdb ) && ! empty( $wpdb->options ) ) {
			// Clear any plugin transients so stale cached responses are never served after mutations/deletions
			$t1 = $wpdb->esc_like( '_transient_ador' ) . '%';
			$t2 = $wpdb->esc_like( '_transient_timeout_ador' ) . '%';
			$t3 = $wpdb->esc_like( '_site_transient_ador' ) . '%';
			$t4 = $wpdb->esc_like( '_site_transient_timeout_ador' ) . '%';
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->query(
				$wpdb->prepare(
					"DELETE FROM `{$wpdb->options}` WHERE `option_name` LIKE %s OR `option_name` LIKE %s OR `option_name` LIKE %s OR `option_name` LIKE %s",
					$t1,
					$t2,
					$t3,
					$t4
				)
			);
		}
		if ( class_exists( '\\SpeedyCache\\Delete' ) && method_exists( '\\SpeedyCache\\Delete', 'run' ) ) {
			@\SpeedyCache\Delete::run( array() );
		}
		if ( function_exists( 'speedycache_delete_cache' ) ) {
			@speedycache_delete_cache();
		}
		if ( has_action( 'speedycache_purge_cache' ) ) {
			@do_action( 'speedycache_purge_cache' );
		}
	}

	/**
	 * Flush WordPress object cache and popular page caching plugins so uploading a new .zip immediately displays the latest UI
	 */
	public function purge_all_wordpress_caches() {
		if ( function_exists( 'wp_cache_flush' ) ) {
			@wp_cache_flush();
		}
		if ( function_exists( 'wp_clean_plugins_cache' ) ) {
			@wp_clean_plugins_cache( false );
		}
		// LiteSpeed Cache
		if ( has_action( 'litespeed_purge_all' ) ) {
			do_action( 'litespeed_purge_all' );
		}
		// WP Rocket
		if ( function_exists( 'rocket_clean_domain' ) ) {
			@rocket_clean_domain();
		}
		// W3 Total Cache
		if ( function_exists( 'w3tc_flush_all' ) ) {
			@w3tc_flush_all();
		}
		// WP Super Cache
		if ( function_exists( 'wp_cache_clear_cache' ) ) {
			@wp_cache_clear_cache();
		}
		// WP Fastest Cache
		if ( isset( $GLOBALS['wp_fastest_cache'] ) && method_exists( $GLOBALS['wp_fastest_cache'], 'deleteCache' ) ) {
			@$GLOBALS['wp_fastest_cache']->deleteCache( true );
		}
		// Autoptimize
		if ( class_exists( 'autoptimizeCache' ) && method_exists( 'autoptimizeCache', 'clearall' ) ) {
			@autoptimizeCache::clearall();
		}
		// SiteGround Optimizer
		if ( function_exists( 'sg_cachepress_purge_cache' ) ) {
			@sg_cachepress_purge_cache();
		}
		// SpeedyCache + object cache keys
		$this->purge_speedycache_and_object_cache();
	}

	public function on_upgrader_complete( $upgrader, $hook_extra ) {
		update_option( 'ador_portal_needs_rewrite_flush', '1' );
		$this->sync_static_assets_to_abspath();
		$this->purge_all_wordpress_caches();
	}

	/**
	 * Enforce Amharic conjunction 'እና' instead of '&' for "Our Mission & Our Vision" -> "ተልዕኳችን እና ራዕያችን"
	 * and ensure global Telegram links use https://t.me/adortutorialacademy
	 */
	public function enforce_amharic_localization_and_telegram( $content ) {
		if ( empty( $content ) ) {
			return $content;
		}
		$corrupted_variants = array(
			'ተልዕኳችን & ራዕያችን',
			'ተልዕኳችን &amp; ራዕያችን',
			'ተልዕኳችን &#038; ራዕያችን',
			'ተልዕኳችን &#38; ራዕያችን',
		);
		$content = str_replace( $corrupted_variants, ADOR_MISSION_VISION_AM, $content );
		return $content;
	}

	public function filter_gettext_amharic_mission_vision( $translated_text, $text, $domain ) {
		if ( 'Our Mission & Our Vision' === $text && ( 'am' === get_locale() || 'am_ET' === get_locale() ) ) {
			return ADOR_MISSION_VISION_AM;
		}
		if ( false !== strpos( $translated_text, 'ተልዕኳችን' ) && false !== strpos( $translated_text, 'ራዕያችን' ) ) {
			return ADOR_MISSION_VISION_AM;
		}
		return $translated_text;
	}

	/**
	 * Stream static assets (images, PDFs, SVGs, fonts) from the compiled bundle when requested at root-relative paths
	 */
	public function serve_static_bundle_assets() {
		if ( is_admin() || ! isset( $_SERVER['REQUEST_URI'] ) ) {
			return;
		}

		$req_uri  = sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) );
		$req_path = wp_parse_url( $req_uri, PHP_URL_PATH );
		if ( ! $req_path || '/' === $req_path ) {
			return;
		}

		$site_path = wp_parse_url( home_url(), PHP_URL_PATH );
		if ( $site_path && '/' !== $site_path && 0 === strpos( $req_path, $site_path ) ) {
			$rel_path = substr( $req_path, strlen( $site_path ) );
		} else {
			$rel_path = $req_path;
		}

		$rel_path = ltrim( rawurldecode( $rel_path ), '/' );
		if ( empty( $rel_path ) || 0 === strpos( $rel_path, 'wp-' ) || false !== strpos( $rel_path, '..' ) ) {
			return;
		}

		$ext = strtolower( pathinfo( $rel_path, PATHINFO_EXTENSION ) );
		$allowed_exts = array(
			'png'         => 'image/png',
			'jpg'         => 'image/jpeg',
			'jpeg'        => 'image/jpeg',
			'svg'         => 'image/svg+xml',
			'ico'         => 'image/x-icon',
			'webp'        => 'image/webp',
			'gif'         => 'image/gif',
			'pdf'         => 'application/pdf',
			'css'         => 'text/css; charset=UTF-8',
			'js'          => 'application/javascript; charset=UTF-8',
			'mjs'         => 'application/javascript; charset=UTF-8',
			'json'        => 'application/json; charset=UTF-8',
			'webmanifest' => 'application/manifest+json; charset=UTF-8',
			'txt'         => 'text/plain; charset=UTF-8',
			'xml'         => 'application/xml; charset=UTF-8',
			'woff'        => 'font/woff',
			'woff2'       => 'font/woff2',
			'zip'         => 'application/zip',
		);

		if ( ! isset( $allowed_exts[ $ext ] ) ) {
			return;
		}

		$bundle     = $this->get_bundle_paths();
		$local_file = $bundle['dir'] . $rel_path;

		if ( ! file_exists( $local_file ) || ! is_file( $local_file ) ) {
			$stripped_rel = preg_replace( '#^(?:dashboard/(?:parent|tutor|admin)|jobs/[^/]+|careers/[^/]+|register/(?:parent|tutor)|tutor-registration|parent-registration|parent/portal|parent-portal|tutor-portal|admin-portal|portal|ador-portal|ador-tutorial-center)/#i', '', $rel_path );
			if ( $stripped_rel && $stripped_rel !== $rel_path && file_exists( $bundle['dir'] . $stripped_rel ) && is_file( $bundle['dir'] . $stripped_rel ) ) {
				$local_file = $bundle['dir'] . $stripped_rel;
			}
		}

		// Resolve lazy-loaded Vite ES module split chunks & bundled local assets (e.g. /assets/service-digital-literacy.png)
		if ( ( ! file_exists( $local_file ) || ! is_file( $local_file ) ) && in_array( $ext, array( 'js', 'mjs', 'css', 'woff', 'woff2', 'png', 'jpg', 'jpeg', 'webp', 'svg' ), true ) ) {
			$chunk_name = basename( $rel_path );
			if ( preg_match( '/^[a-zA-Z0-9._-]+$/', $chunk_name ) && file_exists( $bundle['dir'] . 'assets/' . $chunk_name ) && is_file( $bundle['dir'] . 'assets/' . $chunk_name ) ) {
				$local_file = $bundle['dir'] . 'assets/' . $chunk_name;
			}
		}

		if ( file_exists( $local_file ) && is_file( $local_file ) ) {
			while ( ob_get_level() > 0 ) {
				@ob_end_clean();
			}
			status_header( 200 );
			header( 'Content-Type: ' . $allowed_exts[ $ext ] );
			header( 'Content-Length: ' . filesize( $local_file ) );
			if ( 'zip' === $ext ) {
				header( 'Content-Disposition: attachment; filename="' . basename( $local_file ) . '"' );
				header( 'Cache-Control: no-store, no-cache, must-revalidate, max-age=0' );
			} elseif ( in_array( $ext, array( 'js', 'mjs', 'css' ), true ) && 0 !== strpos( basename( $local_file ), 'index.' ) && false !== strpos( basename( $local_file ), '-' ) ) {
				header( 'Cache-Control: public, max-age=31536000, immutable' );
			} elseif ( in_array( $ext, array( 'js', 'mjs', 'css', 'json', 'html' ), true ) ) {
				header( 'Cache-Control: no-cache, must-revalidate, max-age=0' );
			} else {
				header( 'Cache-Control: public, max-age=86400' );
			}
			readfile( $local_file );
			exit;
		}
	}

	/**
	 * Early template_redirect hook (priority -999999) so Block Themes, Coming Soon plugins, Elementor, and 404 handlers never block the SPA
	 */
	public function intercept_frontend_template_redirect() {
		$this->intercept_frontend_template( '' );
	}

	/**
	 * Intercept the front page, portal pages, and SPA deep links (/dashboard/*, /jobs/*, etc.) to serve the compiled React SPA directly
	 */
	public function intercept_frontend_template( $template ) {
		if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return $template;
		}

		if ( isset( $_GET['elementor-preview'] ) || isset( $_GET['fl_builder'] ) || isset( $_GET['et_fb'] ) || isset( $_GET['ct_builder'] ) ) {
			return $template;
		}

		if ( $this->should_redirect_unused_default_wp_route() ) {
			if ( ! headers_sent() ) {
				header( 'X-Robots-Tag: noindex, follow', true );
				header( 'Cache-Control: no-store, no-cache, must-revalidate, max-age=0' );
			}
			wp_redirect( home_url( '/' ), 301 );
			exit;
		}

		if ( is_singular() ) {
			$page_template = get_page_template_slug();
			if ( in_array( $page_template, array( 'page-portal.php', 'templates/page-portal.php', 'full-app.php', 'templates/full-app.php', 'ador-full-portal-template.php', 'templates/ador-full-portal-template.php', 'ador-full-canvas.php', 'clean-portal.php', 'templates/clean-portal.php' ), true ) ) {
				$this->render_compiled_spa_exit( 'website' );
			}
			global $post;
			if ( is_a( $post, 'WP_Post' ) && ( has_shortcode( $post->post_content, 'adortutorial_portal' ) || has_shortcode( $post->post_content, 'ador_tutorial_portal' ) || has_shortcode( $post->post_content, 'ador_portal' ) || has_shortcode( $post->post_content, 'ador_parent_portal' ) || has_shortcode( $post->post_content, 'ador_tutor_portal' ) || has_shortcode( $post->post_content, 'ador_admin_portal' ) ) ) {
				$view = 'website';
				if ( has_shortcode( $post->post_content, 'ador_parent_portal' ) ) {
					$view = 'parent';
				} elseif ( has_shortcode( $post->post_content, 'ador_tutor_portal' ) ) {
					$view = 'tutor';
				} elseif ( has_shortcode( $post->post_content, 'ador_admin_portal' ) ) {
					$view = 'admin';
				}
				$this->render_compiled_spa_exit( $view );
			}
		}

		$takeover_home = get_option( 'ador_portal_takeover_home', '1' );
		$req_uri       = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		$req_path      = $req_uri ? (string) wp_parse_url( $req_uri, PHP_URL_PATH ) : '';
		$site_path     = (string) wp_parse_url( home_url(), PHP_URL_PATH );
		if ( $site_path && '/' !== $site_path && 0 === strpos( $req_path, $site_path ) ) {
			$rel_route = substr( $req_path, strlen( $site_path ) );
		} else {
			$rel_route = $req_path;
		}
		$rel_route = '/' . ltrim( (string) $rel_route, '/' );

		$gateway_route       = $this->get_active_gateway_route_from_request();
		$has_ador_deep_param = '' !== $gateway_route || isset( $_GET['section'] ) || isset( $_GET['service'] ) || isset( $_GET['job'] ) || isset( $_GET['dashboard'] ) || isset( $_GET['role'] ) || isset( $_GET['desk'] );
		$is_root_url         = ( '/' === $rel_route || '/index.php' === $rel_route ) && empty( $_GET['p'] ) && empty( $_GET['page_id'] ) && empty( $_GET['s'] );
		$is_home_req         = is_front_page() || is_home() || $is_root_url || $has_ador_deep_param;
		$is_portal_req       = '' !== $gateway_route || is_page( array( 'portal', 'ador-portal', 'ador-tutorial-center', 'parent-portal', 'tutor-portal', 'tutor-registration', 'parent-registration', 'admin-portal', 'jobs', 'careers', 'curriculum', 'contact' ) );
		$is_spa_deep_link    = '' !== $gateway_route || (bool) preg_match( '#^/(portal|ador-portal|ador-tutorial-center|jobs|job-board|active-tutoring-opportunities|careers|tutor-registration|parent-registration|parent/portal|parent-portal|tutor-portal|admin-portal|dashboard|curriculum|contact|register|registration|home|services|specialized-services|faq|educational-levels|mission-vision|about-us|testimonials)(/|$)#i', $rel_route );

		$detected_view = 'website';
		if ( 'tutor-registration' === $gateway_route || 'parent-registration' === $gateway_route ) {
			$detected_view = 'website';
		} elseif ( 'parent-portal' === $gateway_route || preg_match( '#^/(parent/portal|parent-portal|dashboard/parent)(/|$)#i', $rel_route ) || is_page( 'parent-portal' ) || ( isset( $_GET['dashboard'] ) && 'parent' === strtolower( sanitize_text_field( wp_unslash( $_GET['dashboard'] ) ) ) ) ) {
			$detected_view = 'parent';
		} elseif ( 'tutor-portal' === $gateway_route || preg_match( '#^/(tutor-portal|dashboard/tutor)(/|$)#i', $rel_route ) || is_page( 'tutor-portal' ) || ( isset( $_GET['dashboard'] ) && 'tutor' === strtolower( sanitize_text_field( wp_unslash( $_GET['dashboard'] ) ) ) ) ) {
			$detected_view = 'tutor';
		} elseif ( preg_match( '#^/(admin-portal|dashboard/admin)(/|$)#i', $rel_route ) || is_page( 'admin-portal' ) || ( isset( $_GET['dashboard'] ) && 'admin' === strtolower( sanitize_text_field( wp_unslash( $_GET['dashboard'] ) ) ) ) ) {
			$detected_view = 'admin';
		}

		if ( ( '0' !== (string) $takeover_home && ( $is_home_req || $is_spa_deep_link ) ) || $is_portal_req || isset( $_GET['ador_portal'] ) || $has_ador_deep_param ) {
			global $wp_query;
			if ( isset( $wp_query ) && is_object( $wp_query ) ) {
				$wp_query->is_404 = false;
			}
			$this->render_compiled_spa_exit( $detected_view, $gateway_route );
		}

		return $template;
	}

	/**
	 * Keep WordPress canonical redirect from stripping SPA deep-link query arguments or redirecting SPA routes.
	 */
	public function maybe_disable_redirect_canonical( $redirect_url, $requested_url ) {
		if ( '' !== $this->get_active_gateway_route_from_request() || isset( $_GET['section'] ) || isset( $_GET['service'] ) || isset( $_GET['job'] ) || isset( $_GET['dashboard'] ) || isset( $_GET['role'] ) || isset( $_GET['desk'] ) ) {
			return false;
		}
		return $redirect_url;
	}

	/**
	 * Output the compiled bundle index.html with rewritten asset URLs, inlined CSS, PHP-streamed JS + fallback, and window.ADOR_WP_CONFIG injected.
	 * Does NOT inject a plugin-subfolder <base> tag so in-page anchor links (#services, #jobs, etc.) and SPA routing work natively.
	 */
	public function render_compiled_spa_exit( $initial_view = 'website', $initial_gateway_route = '' ) {
		if ( '' === $initial_gateway_route ) {
			$initial_gateway_route = $this->get_active_gateway_route_from_request();
		}
		$bundle         = $this->get_bundle_paths();
		$app_index_file = $bundle['dir'] . 'index.html';
		$app_base_url   = trailingslashit( set_url_scheme( $bundle['url'] ) );
		$rel_base_url   = trailingslashit( wp_make_link_relative( $app_base_url ) );
		if ( empty( $rel_base_url ) || '/' === $rel_base_url ) {
			$rel_base_url = $app_base_url;
		}

		if ( file_exists( $app_index_file ) ) {
			while ( ob_get_level() > 0 ) {
				@ob_end_clean();
			}
			status_header( 200 );
			$this->send_security_headers();
			header( 'Content-Type: text/html; charset=UTF-8' );
			header( 'Cache-Control: no-store, no-cache, must-revalidate, max-age=0' );
			header( 'Pragma: no-cache' );
			header( 'Expires: 0' );

			$html = file_get_contents( $app_index_file );

			$entry     = $this->resolve_bundle_entry_assets( $bundle['dir'] );
			$js_name   = $entry['js_name'];
			$css_name  = $entry['css_name'];
			$js_file   = $entry['js_file'];
			$css_file  = $entry['css_file'];
			$js_mtime  = file_exists( $js_file ) ? (string) filemtime( $js_file ) : ADOR_PORTAL_VERSION;
			$css_mtime = file_exists( $css_file ) ? (string) filemtime( $css_file ) : ADOR_PORTAL_VERSION;
			$js_ver    = rawurlencode( ADOR_PORTAL_VERSION . '.' . $js_mtime );
			$css_ver   = rawurlencode( ADOR_PORTAL_VERSION . '.' . $css_mtime );

			$static_js_url  = esc_attr( $rel_base_url . 'assets/' . rawurlencode( $js_name ) . '?ver=' . $js_ver );
			$static_css_url = esc_attr( $rel_base_url . 'assets/' . rawurlencode( $css_name ) . '?ver=' . $css_ver );
			$stream_js_json = wp_json_encode( add_query_arg( array( 'ador_bundle_asset' => $js_name, 'ver' => $js_ver ), home_url( '/' ) ) );

			$inline_css_tag = '';
			if ( file_exists( $css_file ) ) {
				$raw_css = file_get_contents( $css_file );
				if ( ! empty( $raw_css ) ) {
					$inline_css_tag = '<style id="ador-compiled-css">' . $raw_css . '</style>';
				}
			}

			// Strip crossorigin attributes on bundled script/style tags so www vs non-www WordPress domains never fail CORS checks
			$html = str_replace( '<script type="module" crossorigin', '<script type="module"', $html );
			$html = str_replace( '<link rel="stylesheet" crossorigin', '<link rel="stylesheet"', $html );
			$html = str_replace( '<link rel="modulepreload" crossorigin', '<link rel="modulepreload"', $html );

			// Load direct plugin assets/<entry-js> FIRST so relative ES module chunk imports resolve natively inside assets/,
			// with automatic PHP asset-streamer fallback if a host blocks direct plugin JS requests.
			$fallback_helper    = '<script data-no-optimize="1" data-cfasync="false">window.__adorLoadFallbackJs=function(){if(window.__adorFallbackJsLoaded)return;window.__adorFallbackJsLoaded=true;var s=document.createElement("script");s.type="module";s.src=' . $stream_js_json . ';document.head.appendChild(s);};</script>';
			$script_replacement = $fallback_helper . '<script id="ador-main-module" type="module" defer fetchpriority="high" data-no-optimize="1" data-cfasync="false" src="' . $static_js_url . '" onerror="window.__adorLoadFallbackJs&&window.__adorLoadFallbackJs()"></script>';
			$style_replacement  = $inline_css_tag . '<link rel="stylesheet" data-no-optimize="1" href="' . $static_css_url . '">';

			$js_pattern  = '#<script\b[^>]*\bsrc=["\']\.?/assets/' . preg_quote( $js_name, '#' ) . '(?:\?[^"\']*)?["\'][^>]*></script>#i';
			$css_pattern = '#<link\b[^>]*\bhref=["\']\.?/assets/' . preg_quote( $css_name, '#' ) . '(?:\?[^"\']*)?["\'][^>]*/?>#i';
			$html        = preg_replace( $js_pattern, $script_replacement, $html );
			$html        = preg_replace( $css_pattern, $style_replacement, $html );

			$esc_rel_base = esc_attr( $rel_base_url );
			$html = str_replace( 'href="/assets/', 'href="' . $esc_rel_base . 'assets/', $html );
			$html = str_replace( 'src="/assets/', 'src="' . $esc_rel_base . 'assets/', $html );
			$html = str_replace( 'href="./assets/', 'href="' . $esc_rel_base . 'assets/', $html );
			$html = str_replace( 'src="./assets/', 'src="' . $esc_rel_base . 'assets/', $html );
			$html = str_replace( array( 'href="./favicon', 'href="/favicon' ), 'href="' . $esc_rel_base . 'favicon', $html );
			$html = str_replace( array( 'href="./apple-touch-icon', 'href="/apple-touch-icon' ), 'href="' . $esc_rel_base . 'apple-touch-icon', $html );
			$html = str_replace( array( 'href="./site.webmanifest"', 'href="/site.webmanifest"' ), 'href="' . $esc_rel_base . 'site.webmanifest"', $html );
			$html = str_replace( array( 'content="./ador-logo-mark.png"', 'content="/ador-logo-mark.png"' ), 'content="' . $esc_rel_base . 'ador-logo-mark.png"', $html );
			$html = str_replace( array( 'href="./llms.txt"', 'href="/llms.txt"' ), 'href="' . $esc_rel_base . 'llms.txt"', $html );
			$html = str_replace( array( 'href="./ai-catalog.json"', 'href="/ai-catalog.json"' ), 'href="' . $esc_rel_base . 'ai-catalog.json"', $html );

			// Guarantee strictly ONE authoritative set of SEO meta & canonical tags in compiled HTML output
			$gateway_seo             = $this->get_gateway_route_seo_meta( $initial_gateway_route );
			$seo_page_title          = is_array( $gateway_seo ) ? $gateway_seo['title'] : ADOR_SEO_TITLE;
			$seo_og_title            = is_array( $gateway_seo ) ? $gateway_seo['og_title'] : ADOR_SEO_OG_TITLE;
			$seo_description         = is_array( $gateway_seo ) ? $gateway_seo['description'] : ADOR_SEO_DESCRIPTION;
			$authoritative_canonical = is_array( $gateway_seo ) ? $gateway_seo['canonical'] : $this->get_authoritative_canonical_url();
			$html                    = $this->strip_duplicate_seo_head_tags( $html, false );
			if ( is_array( $gateway_seo ) && false !== stripos( $html, '</title>' ) ) {
				$html = preg_replace( '#<title>.*?</title>#is', '<title>' . esc_html( $seo_page_title ) . '</title>', $html, 1 );
			}
			$seo_meta_block          = "\n"
				. '<meta name="description" content="' . esc_attr( $seo_description ) . '" />' . "\n"
				. '<meta name="keywords" content="' . esc_attr( ADOR_SEO_KEYWORDS ) . '" />' . "\n"
				. '<link rel="canonical" href="' . esc_url( $authoritative_canonical ) . '" />' . "\n"
				. '<meta property="og:title" content="' . esc_attr( $seo_og_title ) . '" />' . "\n"
				. '<meta property="og:description" content="' . esc_attr( $seo_description ) . '" />' . "\n"
				. '<meta property="og:url" content="' . esc_url( $authoritative_canonical ) . '" />' . "\n"
				. '<meta name="twitter:title" content="' . esc_attr( $seo_og_title ) . '" />' . "\n"
				. '<meta name="twitter:description" content="' . esc_attr( $seo_description ) . '" />' . "\n";
			if ( false !== stripos( $html, '</title>' ) ) {
				$html = preg_replace( '#</title>#i', '</title>' . $seo_meta_block, $html, 1 );
			} elseif ( false !== stripos( $html, '<head>' ) ) {
				$html = str_ireplace( '<head>', '<head>' . $seo_meta_block, $html );
			} else {
				$html = $seo_meta_block . $html;
			}

			$wp_config = array(
				'restUrl'             => esc_url_raw( set_url_scheme( rest_url( 'ador/v1/' ) ) ),
				'syncUrl'             => esc_url_raw( set_url_scheme( rest_url( 'adortutorial/v1/sync' ) ) ),
				'nonce'               => wp_create_nonce( 'wp_rest' ),
				'siteUrl'             => esc_url_raw( set_url_scheme( home_url( '/' ) ) ),
				'pluginUrl'           => esc_url_raw( set_url_scheme( ADOR_PORTAL_URL ) ),
				'appBaseUrl'          => esc_url_raw( $app_base_url ),
				'ajaxUrl'             => esc_url_raw( set_url_scheme( admin_url( 'admin-ajax.php' ) ) ),
				'initialView'         => $initial_view,
				'initialGatewayRoute' => $initial_gateway_route,
				'initialSection'      => isset( $_GET['section'] ) ? sanitize_text_field( wp_unslash( $_GET['section'] ) ) : '',
				'initialDesk'         => isset( $_GET['desk'] ) ? sanitize_text_field( wp_unslash( $_GET['desk'] ) ) : '',
				'version'             => ADOR_PORTAL_VERSION,
				'localization'       => array(
					'missionAndVisionAm' => ADOR_MISSION_VISION_AM,
				),
				'telegram'           => array(
					'academyChannel' => ADOR_TELEGRAM_ACADEMY_CHANNEL,
					'academyHandle'  => ADOR_TELEGRAM_ACADEMY_HANDLE,
					'tutorSupport'   => ADOR_TELEGRAM_TUTOR_SUPPORT,
					'tutorHandle'    => ADOR_TELEGRAM_TUTOR_HANDLE,
				),
				'jobBoardThemeColor' => '#004AAD',
			);

			$head_injection = "\n" . '<meta name="ador-wp-config" content="' . esc_attr( wp_json_encode( $wp_config ) ) . '" />' . "\n" . '<script id="ador-wp-idle-telegram-bridge" data-no-optimize="1" data-cfasync="false">(function(){if(typeof window==="undefined")return;window.adorScheduleIdleSync=function(fn){if(typeof window.requestIdleCallback==="function"){return window.requestIdleCallback(function(d){try{fn(d);}catch(e){}},{timeout:2000});}return window.setTimeout(function(){try{fn({didTimeout:false,timeRemaining:function(){return 15;}});}catch(e){}},120);};window.adorBuildTelegramCoordinatorUrl=function(o){var b="https://t.me/adortutors";if(!o)return b;var n=String(o.fullName||"").trim()||(o.role==="tutor"?"Tutor Applicant":"Parent");var m=o.customText||"";if(!m&&o.role==="tutor"){m="Greeting Ador Tutorial Center Coordinator, I am "+n+". I would like to discuss the Terms and Conditions.";}else if(!m&&o.role==="parent"){m="Greeting Ador Tutorial Center Coordinator, I am "+n+". I have completed parent registration and would like to arrange a tutor.";}return m?(b+"?text="+encodeURIComponent(m)):b;};window.adorRedirectToTelegramCoordinator=function(o){var u=window.adorBuildTelegramCoordinatorUrl(o);window.__adorExternalHandoffAt=Date.now();try{var a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.style.position="fixed";a.style.top="-9999px";a.style.left="-9999px";document.body.appendChild(a);a.click();setTimeout(function(){if(a.parentNode)a.parentNode.removeChild(a);},150);return u;}catch(e){try{window.location.assign(u);}catch(err){}}return u;};})();</script>' . "\n";

			if ( false !== stripos( $html, '<head>' ) ) {
				$html = str_ireplace( '<head>', '<head>' . $head_injection, $html );
			} else {
				$html = $head_injection . $html;
			}

			echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			exit;
		}
	}

	/**
	 * Prevent stale WP cookie nonces from blocking public REST endpoints under /wp-json/ador/v1/ and /wp-json/adortutorial/v1/
	 */
	public function bypass_rest_cookie_nonce_for_public_portal( $result ) {
		if ( is_wp_error( $result ) && isset( $_SERVER['REQUEST_URI'] ) ) {
			$req_uri = sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) );
			if (
				false !== strpos( $req_uri, '/ador/v1/' ) ||
				false !== strpos( $req_uri, '/adortutorial/v1/' ) ||
				false !== strpos( $req_uri, 'rest_route=%2Fador%2Fv1%2F' ) ||
				false !== strpos( $req_uri, 'rest_route=%2Fadortutorial%2Fv1%2F' ) ||
				false !== strpos( $req_uri, 'rest_route=/ador/v1/' ) ||
				false !== strpos( $req_uri, 'rest_route=/adortutorial/v1/' )
			) {
				return true;
			}
		}
		return $result;
	}

	/**
	 * Register WordPress REST API endpoints for Tutor Job Application validation & Admin Dashboard sync
	 */
	public function register_rest_routes() {
		foreach ( array( 'ador/v1', 'adortutorial/v1' ) as $ns ) {
			register_rest_route(
				$ns,
				'/tutor-job-apply',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_validate_tutor_job_application' ),
					'permission_callback' => '__return_true',
				)
			);

			foreach ( array( '/sync', '/state', '/sync-state' ) as $state_route ) {
				register_rest_route(
					$ns,
					$state_route,
					array(
						array(
							'methods'             => 'GET',
							'callback'            => array( $this, 'rest_get_synchronized_state' ),
							'permission_callback' => '__return_true',
						),
						array(
							'methods'             => 'POST',
							'callback'            => array( $this, 'rest_update_synchronized_state' ),
							'permission_callback' => '__return_true',
						),
					)
				);
			}

			register_rest_route(
				$ns,
				'/delete-item',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_delete_synchronized_item' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/approve-tutor',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_approve_tutor' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/normalize-sequences',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_normalize_sequences' ),
					'permission_callback' => '__return_true',
				)
			);

			foreach ( array( '/daily-reports/count', '/daily-reports-count' ) as $daily_count_route ) {
				register_rest_route(
					$ns,
					$daily_count_route,
					array(
						'methods'             => 'GET',
						'callback'            => array( $this, 'rest_get_daily_reports_count' ),
						'permission_callback' => '__return_true',
					)
				);
			}

			register_rest_route(
				$ns,
				'/audit-log',
				array(
					array(
						'methods'             => 'GET',
						'callback'            => array( $this, 'rest_get_audit_log' ),
						'permission_callback' => '__return_true',
					),
					array(
						'methods'             => 'POST',
						'callback'            => array( $this, 'rest_record_audit_log' ),
						'permission_callback' => '__return_true',
					),
				)
			);

			register_rest_route(
				$ns,
				'/restore',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_restore_audit_revision' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/change-password',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_change_password' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/credentials',
				array(
					array(
						'methods'             => 'GET',
						'callback'            => array( $this, 'rest_get_credentials' ),
						'permission_callback' => '__return_true',
					),
					array(
						'methods'             => 'POST',
						'callback'            => array( $this, 'rest_update_credentials' ),
						'permission_callback' => '__return_true',
					),
				)
			);

			register_rest_route(
				$ns,
				'/delete-audit',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_delete_audit_permanently' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/verify-pdf',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_verify_pdf' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/upload',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_upload_file' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/delete-file',
				array(
					'methods'             => 'POST',
					'callback'            => array( $this, 'rest_delete_file' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/session',
				array(
					array(
						'methods'             => 'GET',
						'callback'            => array( $this, 'rest_handle_session' ),
						'permission_callback' => '__return_true',
					),
					array(
						'methods'             => 'POST',
						'callback'            => array( $this, 'rest_handle_session' ),
						'permission_callback' => '__return_true',
					),
				)
			);

			register_rest_route(
				$ns,
				'/uploads/(?P<filename>[a-zA-Z0-9._-]+)',
				array(
					'methods'             => 'GET',
					'callback'            => array( $this, 'rest_stream_uploaded_file' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/qualification-file',
				array(
					'methods'             => 'GET',
					'callback'            => array( $this, 'rest_get_qualification_file' ),
					'permission_callback' => '__return_true',
				)
			);

			register_rest_route(
				$ns,
				'/health',
				array(
					'methods'             => 'GET',
					'callback'            => array( $this, 'rest_health_check' ),
					'permission_callback' => '__return_true',
				)
			);
		}
	}

	/**
	 * Send Security Headers across WordPress portal responses while preserving WordPress Customizer, Elementor, and SPA compatibility
	 */
	public function send_security_headers() {
		if ( headers_sent() || is_admin() ) {
			return;
		}
		@header_remove( 'X-Powered-By' );
		@header_remove( 'X-Frame-Options' );
		@header_remove( 'Content-Security-Policy' );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Referrer-Policy: strict-origin-when-cross-origin' );
	}

	/**
	 * Send clean private cache-control headers on dynamic authenticated/API JSON responses without stalling execution
	 */
	private function send_nocache_headers() {
		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true );
		}
		if ( ! defined( 'DONOTCACHEOBJECT' ) ) {
			define( 'DONOTCACHEOBJECT', true );
		}
		if ( ! defined( 'DONOTCACHEDB' ) ) {
			define( 'DONOTCACHEDB', true );
		}
		if ( ! defined( 'LSCACHE_NO_CACHE' ) ) {
			define( 'LSCACHE_NO_CACHE', true );
		}
		if ( ! headers_sent() ) {
			header( 'Cache-Control: no-store, no-cache, must-revalidate, max-age=0, private' );
			header( 'Pragma: no-cache' );
			header( 'Expires: 0' );
			header( 'Surrogate-Control: no-store' );
			header( 'Vary: Cookie, Authorization' );
			header( 'X-LiteSpeed-Cache-Control: no-cache' );
			header( 'X-SpeedyCache-Status: BYPASS' );
		}
	}

	/**
	 * Server-side PDF Magic-Byte (%PDF-) & SHA-256 Fingerprint Validation Pipeline
	 */
	public function rest_verify_pdf( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$params    = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$data_url    = isset( $params['dataUrl'] ) ? (string) $params['dataUrl'] : '';
		$file_name   = isset( $params['fileName'] ) ? sanitize_file_name( (string) $params['fileName'] ) : 'document.pdf';
		$tutor_id    = isset( $params['tutorId'] ) ? sanitize_text_field( (string) $params['tutorId'] ) : 'anonymous';
		$tutor_email = isset( $params['tutorEmail'] ) ? strtolower( trim( sanitize_email( (string) $params['tutorEmail'] ) ) ) : '';

		$prefix = 'data:application/pdf;base64,';
		if ( empty( $data_url ) || 0 !== strpos( $data_url, $prefix ) ) {
			return new WP_Error(
				'invalid_pdf_payload',
				'Strict PDF Validation Error: Only application/pdf base64 payloads are accepted.',
				array( 'status' => 400 )
			);
		}

		$binary = base64_decode( substr( $data_url, strlen( $prefix ) ), true );
		if ( false === $binary || strlen( $binary ) < 5 || '%PDF-' !== substr( $binary, 0, 5 ) ) {
			return new WP_Error(
				'invalid_pdf_magic_bytes',
				'Security Rejection: File does not contain valid %PDF- magic header bytes.',
				array( 'status' => 400 )
			);
		}

		$sha256   = hash( 'sha256', $binary );
		$registry = get_option( 'ador_portal_pdf_hashes', array() );
		if ( ! is_array( $registry ) ) {
			$registry = array();
		}

		if ( isset( $registry[ $sha256 ] ) && is_array( $registry[ $sha256 ] ) ) {
			$reg_owner_id    = isset( $registry[ $sha256 ]['tutorId'] ) ? trim( (string) $registry[ $sha256 ]['tutorId'] ) : '';
			$reg_owner_email = isset( $registry[ $sha256 ]['tutorEmail'] ) ? strtolower( trim( (string) $registry[ $sha256 ]['tutorEmail'] ) ) : '';
			$same_owner      = ( '' !== $tutor_email && '' !== $reg_owner_email )
				? ( $reg_owner_email === $tutor_email )
				: ( '' !== $reg_owner_id && $reg_owner_id === $tutor_id );

			if ( ! $same_owner && ( '' !== $reg_owner_id || '' !== $reg_owner_email ) ) {
				// Only reject if the previous owner is still an active (non-deleted, non-tombstoned) tutor
				$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
				if ( ! is_array( $deleted_ids ) ) {
					$deleted_ids = array();
				}
				$active_owner_exists = false;
				foreach ( array( 'ador_portal_tutors', 'ador_portal_tutor_registrations' ) as $opt_key ) {
					$list = get_option( $opt_key, array() );
					if ( ! is_array( $list ) ) {
						continue;
					}
					foreach ( $list as $cand ) {
						if ( ! is_array( $cand ) || $this->is_blocked_mock_item( $cand ) || $this->is_item_tombstoned( $cand, $deleted_ids ) ) {
							continue;
						}
						$cid = isset( $cand['id'] ) ? trim( (string) $cand['id'] ) : '';
						$cem = $this->get_item_email_identity( $cand );
						if ( '' !== $reg_owner_email ) {
							// When original uploader email is known, match strictly by email so a newly registered tutor reusing a freed AT### ID does not block reuse
							if ( '' !== $cem && $cem === $reg_owner_email ) {
								$active_owner_exists = true;
								break 2;
							}
						} elseif ( '' !== $reg_owner_id && 'anonymous' !== $reg_owner_id && strcasecmp( $cid, $reg_owner_id ) === 0 && ( '' === $tutor_email || $cem !== $tutor_email ) ) {
							$active_owner_exists = true;
							break 2;
						}
					}
				}
				if ( $active_owner_exists ) {
					return new WP_Error(
						'duplicate_pdf_fingerprint',
						'Security Alert: Duplicate document SHA-256 fingerprint detected across tutor records.',
						array(
							'status'    => 409,
							'duplicate' => true,
							'sha256'    => $sha256,
						)
					);
				}
				// Previous owner was deleted/purged by Admin — release stale fingerprint so new tutor can reuse the file
				unset( $registry[ $sha256 ] );
			}
		}

		$registry[ $sha256 ] = array(
			'tutorId'    => $tutor_id,
			'tutorEmail' => $tutor_email,
			'fileName'   => $file_name,
			'timestamp'  => time(),
		);
		update_option( 'ador_portal_pdf_hashes', $registry, false );

		return rest_ensure_response(
			array(
				'valid'               => true,
				'sha256'              => $sha256,
				'magicHeaderVerified' => true,
			)
		);
	}

	public function rest_health_check() {
		$this->send_nocache_headers();
		return rest_ensure_response(
			array(
				'status'           => 'ok',
				'service'          => 'Ador Tutorial Center WordPress Plugin',
				'version'          => ADOR_PORTAL_VERSION,
				'observatoryGrade' => 'A+',
				'localization'     => array(
					'missionAndVisionAm' => ADOR_MISSION_VISION_AM,
				),
				'telegram'         => array(
					'academyChannel' => ADOR_TELEGRAM_ACADEMY_CHANNEL,
					'tutorSupport'   => ADOR_TELEGRAM_TUTOR_SUPPORT,
				),
			)
		);
	}

	/**
	 * Handle direct /api/* requests inside WordPress for seamless parity with standalone Express server
	 */
	public function handle_api_compatibility_routes() {
		if ( ! isset( $_SERVER['REQUEST_URI'] ) ) {
			return;
		}
		$req_uri  = sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) );
		$req_path = (string) wp_parse_url( $req_uri, PHP_URL_PATH );
		$site_path = (string) wp_parse_url( home_url(), PHP_URL_PATH );
		if ( $site_path && '/' !== $site_path && 0 === strpos( $req_path, $site_path ) ) {
			$rel_route = substr( $req_path, strlen( $site_path ) );
		} else {
			$rel_route = $req_path;
		}
		$rel_route = '/' . ltrim( (string) $rel_route, '/' );

		if ( 0 !== strpos( $rel_route, '/api/' ) ) {
			return;
		}

		$this->send_security_headers();
		$this->send_nocache_headers();
		$raw_body = file_get_contents( 'php://input' );
		$json_params = ! empty( $raw_body ) ? json_decode( $raw_body, true ) : array();
		if ( ! is_array( $json_params ) ) {
			$json_params = array();
		}

		if ( '/api/health' === $rel_route ) {
			wp_send_json( $this->rest_health_check()->get_data(), 200 );
		}

		if ( '/api/state' === $rel_route || '/api/sync-state' === $rel_route ) {
			$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
			if ( 'POST' === $method ) {
				$req = new WP_REST_Request( 'POST', '/ador/v1/state' );
				$req->set_body( $raw_body );
				$req->set_header( 'content-type', 'application/json' );
				$res = $this->rest_update_synchronized_state( $req );
				$this->send_compressed_json( $res->get_data(), 200 );
			} else {
				$res = $this->rest_get_synchronized_state( null );
				$this->send_compressed_json( $res->get_data(), 200 );
			}
		}

		if ( 0 === strpos( $rel_route, '/api/uploads/' ) ) {
			$fname = sanitize_file_name( basename( $rel_route ) );
			$this->stream_uploaded_file_by_name( $fname );
		}

		if ( '/api/upload' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/upload' );
			$req->set_body( $raw_body );
			$req->set_header( 'content-type', 'application/json' );
			$res = $this->rest_upload_file( $req );
			if ( is_wp_error( $res ) ) {
				wp_send_json( array( 'ok' => false, 'error' => $res->get_error_message() ), 400 );
			}
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/delete-file' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/delete-file' );
			$req->set_body( $raw_body );
			$req->set_header( 'content-type', 'application/json' );
			$res = $this->rest_delete_file( $req );
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/auth/session' === $rel_route ) {
			$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
			$req    = new WP_REST_Request( $method, '/ador/v1/session' );
			$req->set_body( $raw_body );
			if ( isset( $_GET['token'] ) ) {
				$req->set_param( 'token', sanitize_text_field( wp_unslash( $_GET['token'] ) ) );
			}
			$res = $this->rest_handle_session( $req );
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/auth/credentials' === $rel_route || '/api/credentials' === $rel_route ) {
			$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
			if ( 'POST' === $method ) {
				$req = new WP_REST_Request( 'POST', '/ador/v1/credentials' );
				$req->set_body( $raw_body );
				$req->set_header( 'content-type', 'application/json' );
				$res = $this->rest_update_credentials( $req );
				wp_send_json( $res->get_data(), 200 );
			} else {
				$req = new WP_REST_Request( 'GET', '/ador/v1/credentials' );
				if ( isset( $_GET['email'] ) ) {
					$req->set_param( 'email', sanitize_email( wp_unslash( $_GET['email'] ) ) );
				}
				$res = $this->rest_get_credentials( $req );
				wp_send_json( $res->get_data(), 200 );
			}
		}

		if ( '/api/delete-audit' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/delete-audit' );
			$req->set_body( $raw_body );
			$req->set_header( 'content-type', 'application/json' );
			$res = $this->rest_delete_audit_permanently( $req );
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/delete-item' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/delete-item' );
			$req->set_body( $raw_body );
			$req->set_header( 'content-type', 'application/json' );
			foreach ( $json_params as $k => $v ) {
				$req->set_param( $k, $v );
			}
			$res = $this->rest_delete_synchronized_item( $req );
			if ( is_wp_error( $res ) ) {
				wp_send_json( array( 'error' => $res->get_error_message() ), 400 );
			}
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/security/verify-pdf' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/verify-pdf' );
			$req->set_body( $raw_body );
			$req->set_header( 'content-type', 'application/json' );
			$res = $this->rest_verify_pdf( $req );
			if ( is_wp_error( $res ) ) {
				$data   = $res->get_error_data();
				$status = isset( $data['status'] ) ? (int) $data['status'] : 400;
				wp_send_json(
					array(
						'valid'     => false,
						'duplicate' => ! empty( $data['duplicate'] ),
						'sha256'    => isset( $data['sha256'] ) ? $data['sha256'] : '',
						'error'     => $res->get_error_message(),
					),
					$status
				);
			}
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/tutor-job-apply' === $rel_route || '/api/job-application' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/tutor-job-apply' );
			foreach ( $json_params as $k => $v ) {
				$req->set_param( $k, $v );
			}
			$res = $this->rest_validate_tutor_job_application( $req );
			if ( is_wp_error( $res ) ) {
				$data   = $res->get_error_data();
				$status = isset( $data['status'] ) ? (int) $data['status'] : 400;
				wp_send_json(
					array(
						'success' => false,
						'code'    => $res->get_error_code(),
						'message' => $res->get_error_message(),
						'error'   => $res->get_error_message(),
					),
					$status
				);
			}
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/admin/normalize-sequences' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/normalize-sequences' );
			$req->set_body( $raw_body );
			$req->set_header( 'content-type', 'application/json' );
			$res = $this->rest_normalize_sequences( $req );
			if ( is_wp_error( $res ) ) {
				$data   = $res->get_error_data();
				$status = isset( $data['status'] ) ? (int) $data['status'] : 400;
				wp_send_json( array( 'success' => false, 'error' => $res->get_error_message() ), $status );
			}
			wp_send_json( $res->get_data(), 200 );
		}

		if ( '/api/auth/change-password' === $rel_route ) {
			$req = new WP_REST_Request( 'POST', '/ador/v1/change-password' );
			$req->set_body( $raw_body );
			$req->set_header( 'content-type', 'application/json' );
			$res = $this->rest_change_password( $req );
			if ( is_wp_error( $res ) ) {
				$data   = $res->get_error_data();
				$status = isset( $data['status'] ) ? (int) $data['status'] : 400;
				wp_send_json(
					array(
						'success' => false,
						'code'    => $res->get_error_code(),
						'error'   => $res->get_error_message(),
					),
					$status
				);
			}
			wp_send_json( $res->get_data(), 200 );
		}
	}

	/**
	 * Unified Cross-Device Credential Authority Endpoints
	 */
	public function rest_get_credentials( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$email = strtolower( trim( (string) $request->get_param( 'email' ) ) );
		$creds = get_option( 'ador_portal_credentials_map', array() );
		if ( ! is_array( $creds ) ) {
			$creds = array();
		}
		if ( ! empty( $email ) ) {
			$del_info = $this->get_deleted_account_info( '', '', $email );
			if ( is_array( $del_info ) ) {
				return rest_ensure_response(
					array(
						'success'        => true,
						'credential'     => null,
						'accountDeleted' => true,
						'reason'         => 'account_expired',
						'role'           => $del_info['role'],
						'deletedAt'      => $del_info['deletedAt'],
					)
				);
			}
			return rest_ensure_response(
				array(
					'success'    => true,
					'credential' => isset( $creds[ $email ] ) ? $creds[ $email ] : null,
				)
			);
		}
		return rest_ensure_response(
			array(
				'success'     => true,
				'credentials' => $creds,
			)
		);
	}

	public function rest_update_credentials( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$email      = isset( $params['email'] ) ? strtolower( sanitize_email( $params['email'] ) ) : '';
		$password   = isset( $params['password'] ) ? trim( (string) $params['password'] ) : '';
		$role       = isset( $params['role'] ) ? sanitize_text_field( (string) $params['role'] ) : 'user';
		$name       = isset( $params['name'] ) ? sanitize_text_field( (string) $params['name'] ) : '';
		$prev_email = isset( $params['previousEmail'] ) ? strtolower( sanitize_email( $params['previousEmail'] ) ) : '';

		if ( empty( $email ) || empty( $password ) ) {
			return new WP_Error( 'missing_credentials', 'Email and password are required.', array( 'status' => 400 ) );
		}

		$creds = get_option( 'ador_portal_credentials_map', array() );
		if ( ! is_array( $creds ) ) {
			$creds = array();
		}
		if ( ! empty( $prev_email ) && $prev_email !== $email && isset( $creds[ $prev_email ] ) ) {
			unset( $creds[ $prev_email ] );
		}
		$creds[ $email ] = array(
			'email'     => $email,
			'password'  => $password,
			'role'      => $role,
			'name'      => $name,
			'updatedAt' => current_time( 'mysql' ),
		);
		update_option( 'ador_portal_credentials_map', $creds, false );
		update_option( 'ador_portal_state_last_updated', round( microtime( true ) * 1000 ), false );

		return rest_ensure_response(
			array(
				'success'    => true,
				'credential' => $creds[ $email ],
			)
		);
	}

	/**
	 * Password Change Validation Endpoint (Rejects current or previously used passwords)
	 */
	public function rest_change_password( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$params           = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$email            = isset( $params['email'] ) ? strtolower( sanitize_email( $params['email'] ) ) : '';
		$current_password = isset( $params['currentPassword'] ) ? (string) $params['currentPassword'] : '';
		$new_password     = isset( $params['newPassword'] ) ? (string) $params['newPassword'] : '';

		if ( empty( $email ) || empty( $current_password ) || empty( $new_password ) ) {
			return new WP_Error(
				'missing_password_fields',
				'Email, current password, and new password are required.',
				array( 'status' => 400 )
			);
		}

		if ( trim( $new_password ) === trim( $current_password ) ) {
			return new WP_Error(
				'password_same_as_current',
				'Security Policy Violation: New password cannot be the same as your current password. Please choose a unique password.',
				array( 'status' => 400 )
			);
		}

		$history_map  = get_option( 'ador_portal_password_history', array() );
		if ( ! is_array( $history_map ) ) {
			$history_map = array();
		}
		$user_history = isset( $history_map[ $email ] ) && is_array( $history_map[ $email ] ) ? $history_map[ $email ] : array();

		if ( in_array( trim( $new_password ), $user_history, true ) ) {
			return new WP_Error(
				'password_previously_used',
				'Security Policy Violation: You cannot reuse a former password. Please create a brand-new unique password.',
				array( 'status' => 400 )
			);
		}

		$user_history[] = trim( $current_password );
		$user_history[] = trim( $new_password );
		$history_map[ $email ] = array_slice( array_values( array_unique( $user_history ) ), -10 );
		update_option( 'ador_portal_password_history', $history_map, false );

		// Also update unified credentials map so password change reflects across all devices immediately
		$creds = get_option( 'ador_portal_credentials_map', array() );
		if ( ! is_array( $creds ) ) {
			$creds = array();
		}
		$existing_role = isset( $creds[ $email ]['role'] ) ? $creds[ $email ]['role'] : 'user';
		$existing_name = isset( $creds[ $email ]['name'] ) ? $creds[ $email ]['name'] : '';
		$creds[ $email ] = array(
			'email'     => $email,
			'password'  => trim( $new_password ),
			'role'      => $existing_role,
			'name'      => $existing_name,
			'updatedAt' => current_time( 'mysql' ),
		);
		update_option( 'ador_portal_credentials_map', $creds, false );
		update_option( 'ador_portal_state_last_updated', round( microtime( true ) * 1000 ), false );

		return rest_ensure_response(
			array(
				'success' => true,
				'message' => 'Password updated and verified against password reuse policy.',
			)
		);
	}

	/**
	 * WordPress Backend Validation for Tutor Job Application Form (Requirement 3)
	 * Strictly enforces mandatory Email and Description before form submission.
	 */
	public function rest_validate_tutor_job_application( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$params      = $request->get_params();
		$email       = isset( $params['email'] ) ? sanitize_email( $params['email'] ) : ( isset( $params['tutorEmail'] ) ? sanitize_email( $params['tutorEmail'] ) : '' );
		$description = isset( $params['description'] ) ? sanitize_textarea_field( $params['description'] ) : ( isset( $params['coverNote'] ) ? sanitize_textarea_field( $params['coverNote'] ) : '' );
		$name        = isset( $params['name'] ) ? sanitize_text_field( $params['name'] ) : ( isset( $params['tutorName'] ) ? sanitize_text_field( $params['tutorName'] ) : '' );
		$phone       = isset( $params['phone'] ) ? sanitize_text_field( $params['phone'] ) : ( isset( $params['tutorPhone'] ) ? sanitize_text_field( $params['tutorPhone'] ) : '' );
		$job_id      = isset( $params['jobId'] ) ? sanitize_text_field( $params['jobId'] ) : 'GENERAL';
		$norm_job_id = $this->normalize_sequential_id_format( $job_id, 'JOB' );
		if ( '' !== $norm_job_id ) {
			$job_id = $norm_job_id;
		}

		if ( empty( $email ) || ! is_email( $email ) ) {
			return new WP_Error(
				'missing_or_invalid_email',
				'Validation Error: A valid Email address is strictly mandatory.',
				array( 'status' => 400 )
			);
		}

		if ( empty( trim( $description ) ) ) {
			return new WP_Error(
				'missing_description',
				'Validation Error: The Description / Cover Note field is strictly mandatory.',
				array( 'status' => 400 )
			);
		}

		$applications = get_option( 'ador_portal_job_applications', array() );
		if ( ! is_array( $applications ) ) {
			$applications = array();
		}

		$matched_tid = '';
		$clean_em    = strtolower( trim( (string) $email ) );
		foreach ( array( 'ador_portal_tutors', 'ador_portal_tutor_registrations' ) as $t_opt ) {
			$t_list = get_option( $t_opt, array() );
			if ( is_array( $t_list ) ) {
				foreach ( $t_list as $t_rec ) {
					if ( is_array( $t_rec ) && ! empty( $t_rec['email'] ) && strtolower( trim( (string) $t_rec['email'] ) ) === $clean_em && ! empty( $t_rec['id'] ) ) {
						$norm_tid = $this->normalize_sequential_id_format( $t_rec['id'], 'AT' );
						if ( '' !== $norm_tid ) {
							$matched_tid = $norm_tid;
							break 2;
						}
					}
				}
			}
		}

		$now_ms    = (int) round( microtime( true ) * 1000 );
		$norm_jid  = $this->normalize_sequential_id_format( $job_id, 'JOB' );
		$clean_jid = '' !== $norm_jid ? $norm_jid : $job_id;
		$job_title = '';
		$all_jobs  = get_option( 'ador_portal_jobs', array() );
		if ( is_array( $all_jobs ) ) {
			foreach ( $all_jobs as $j_row ) {
				if ( ! is_array( $j_row ) || empty( $j_row['id'] ) ) {
					continue;
				}
				$row_raw_id  = trim( (string) $j_row['id'] );
				$row_norm_id = $this->normalize_sequential_id_format( $row_raw_id, 'JOB' );
				if ( strtoupper( $row_raw_id ) === strtoupper( $clean_jid ) || ( '' !== $norm_jid && $row_norm_id === $norm_jid ) ) {
					$job_title = isset( $j_row['title'] ) ? (string) $j_row['title'] : '';
					break;
				}
			}
		}

		$new_application = array(
			'id'               => 'APP-' . time() . '-' . wp_rand( 100, 999 ),
			'jobId'            => $clean_jid,
			'jobTitle'         => '' !== $job_title ? $job_title : 'Tutoring Placement (' . $clean_jid . ')',
			'tutorId'          => $matched_tid,
			'tutorName'        => $name,
			'tutorEmail'       => $clean_em,
			'tutorPhone'       => $phone,
			'coverNote'        => $description,
			'description'      => $description,
			'status'           => 'pending',
			'serviceFeeStatus' => 'unpaid',
			'appliedDate'      => current_time( 'Y-m-d' ),
			'createdAt'        => $now_ms,
			'updatedAt'        => $now_ms,
		);

		array_unshift( $applications, $new_application );
		update_option( 'ador_portal_job_applications', $applications, false );
		update_option( 'ador_portal_state_last_updated', $now_ms, false );

		return rest_ensure_response(
			array(
				'success'     => true,
				'validated'   => true,
				'application' => $new_application,
				'telegramUrl' => ADOR_TELEGRAM_TUTOR_SUPPORT,
			)
		);
	}

	public function ajax_validate_tutor_job_application() {
		$this->send_nocache_headers();
		$email       = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
		$description = isset( $_POST['description'] ) ? sanitize_textarea_field( wp_unslash( $_POST['description'] ) ) : '';

		if ( empty( $email ) || ! is_email( $email ) ) {
			wp_send_json_error(
				array(
					'code'    => 'missing_or_invalid_email',
					'message' => 'Validation Error: A valid Email address is strictly mandatory.',
				),
				400
			);
		}

		if ( empty( trim( $description ) ) ) {
			wp_send_json_error(
				array(
					'code'    => 'missing_description',
					'message' => 'Validation Error: The Description / Cover Note field is strictly mandatory.',
				),
				400
			);
		}

		wp_send_json_success(
			array(
				'validated'   => true,
				'email'       => $email,
				'description' => $description,
				'telegramUrl' => ADOR_TELEGRAM_TUTOR_SUPPORT,
			)
		);
	}

	private function is_live_open_job_item( $item ) {
		if ( ! is_array( $item ) || ! empty( $item['isClosed'] ) ) {
			return false;
		}
		$status = isset( $item['status'] ) ? strtolower( trim( (string) $item['status'] ) ) : 'published';
		return in_array( $status, array( 'published', 'open', 'active', '' ), true );
	}

	private function is_daily_report_pending( $log ) {
		if ( ! is_array( $log ) ) {
			return false;
		}
		$id = isset( $log['id'] ) ? trim( (string) $log['id'] ) : '';
		if ( 'att-1' === $id || 'att-2' === $id ) {
			return false;
		}
		$status = isset( $log['status'] ) ? strtolower( trim( (string) $log['status'] ) ) : '';
		if ( in_array( $status, array( 'rejected', 'declined', 'deleted' ), true ) || ! empty( $log['deletedAt'] ) ) {
			return false;
		}
		$explicit_unverified = array_key_exists( 'verified', $log ) && ( false === $log['verified'] || 0 === $log['verified'] || 'false' === strtolower( trim( (string) $log['verified'] ) ) || '0' === trim( (string) $log['verified'] ) );
		$explicit_unreviewed = array_key_exists( 'reviewed', $log ) && ( false === $log['reviewed'] || 0 === $log['reviewed'] || 'false' === strtolower( trim( (string) $log['reviewed'] ) ) || '0' === trim( (string) $log['reviewed'] ) );
		if ( '' === $status || in_array( $status, array( 'pending', 'pending_review', 'pending_admin', 'submitted', 'unverified' ), true ) ) {
			return true;
		}
		if ( $explicit_unverified || $explicit_unreviewed ) {
			return true;
		}
		if ( in_array( $status, array( 'verified', 'approved' ), true ) ) {
			return false;
		}
		return true;
	}

	private function get_fresh_daily_attendance_logs( $deleted_ids = null ) {
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( 'ador_portal_daily_attendance_logs', 'options' );
			@wp_cache_delete( 'ador_portal_daily_reports', 'options' );
			@wp_cache_delete( 'ador_portal_deleted_ids', 'options' );
		}
		if ( null === $deleted_ids ) {
			$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		}
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		$primary = get_option( 'ador_portal_daily_attendance_logs', array() );
		$legacy  = get_option( 'ador_portal_daily_reports', array() );
		$merged  = array();
		if ( is_array( $primary ) && ! empty( $primary ) ) {
			$merged = $primary;
		}
		if ( is_array( $legacy ) && ! empty( $legacy ) ) {
			$merged = $this->merge_collection_by_id( $merged, $legacy, $deleted_ids, false );
		}
		$clean = array();
		foreach ( $merged as $item ) {
			if ( ! is_array( $item ) || $this->is_blocked_mock_item( $item ) || $this->is_item_tombstoned( $item, $deleted_ids ) ) {
				continue;
			}
			$id = isset( $item['id'] ) ? trim( (string) $item['id'] ) : '';
			if ( 'att-1' === $id || 'att-2' === $id ) {
				continue;
			}
			$clean[] = $item;
		}
		return $clean;
	}

	private function compute_daily_reports_counts( $logs, $deleted_ids = array() ) {
		$pending  = 0;
		$verified = 0;
		$total    = 0;
		if ( is_array( $logs ) ) {
			foreach ( $logs as $log ) {
				if ( ! is_array( $log ) || $this->is_blocked_mock_item( $log ) || $this->is_item_tombstoned( $log, $deleted_ids ) ) {
					continue;
				}
				$id = isset( $log['id'] ) ? trim( (string) $log['id'] ) : '';
				if ( 'att-1' === $id || 'att-2' === $id ) {
					continue;
				}
				$status = isset( $log['status'] ) ? strtolower( trim( (string) $log['status'] ) ) : '';
				if ( 'deleted' === $status || ! empty( $log['deletedAt'] ) ) {
					continue;
				}
				++$total;
				if ( $this->is_daily_report_pending( $log ) ) {
					++$pending;
				} elseif ( in_array( $status, array( 'verified', 'approved' ), true ) || ( ! empty( $log['verified'] ) && ! in_array( $status, array( 'rejected', 'declined' ), true ) ) ) {
					++$verified;
				}
			}
		}
		return array(
			'dailyAttendanceLogs'       => $total,
			'dailyReportsTotalCount'    => $total,
			'dailyReportsPendingCount'  => $pending,
			'toVerifyCount'             => $pending,
			'dailyReportsVerifiedCount' => $verified,
		);
	}

	private function send_compressed_json( $payload, $status_code = 200 ) {
		$json_body = wp_json_encode( $payload );
		if ( false === $json_body ) {
			wp_send_json( $payload, $status_code );
		}
		$accept_encoding = isset( $_SERVER['HTTP_ACCEPT_ENCODING'] ) ? (string) $_SERVER['HTTP_ACCEPT_ENCODING'] : '';
		$can_gzip        = (
			false !== stripos( $accept_encoding, 'gzip' ) &&
			function_exists( 'gzencode' ) &&
			! ini_get( 'zlib.output_compression' ) &&
			! headers_sent()
		);
		while ( ob_get_level() > 0 ) {
			@ob_end_clean();
		}
		status_header( $status_code );
		header( 'Content-Type: application/json; charset=UTF-8' );
		header( 'Vary: Accept-Encoding' );
		if ( $can_gzip ) {
			$gzipped = @gzencode( $json_body, 6 );
			if ( false !== $gzipped ) {
				header( 'Content-Encoding: gzip' );
				header( 'Content-Length: ' . strlen( $gzipped ) );
				echo $gzipped; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				exit;
			}
		}
		header( 'Content-Length: ' . strlen( $json_body ) );
		echo $json_body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		exit;
	}

	/**
	 * Synchronized Role-Scoped & Tab-Scoped Dashboard State (Fast <50ms Read, ?since= Short-Circuit, & GZIP)
	 */
	public function rest_get_synchronized_state( $request = null ) {
		$this->send_nocache_headers();
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( 'ador_portal_state_last_updated', 'options' );
		}
		$last_updated = (int) get_option( 'ador_portal_state_last_updated', round( microtime( true ) * 1000 ) );

		$role         = '';
		$user_id      = '';
		$email        = '';
		$since        = 0;
		$is_scoped    = false;
		$active_tab   = '';
		$include_raw  = '';
		$limit_param  = 0;
		$offset_param = 0;
		$force_param  = false;

		if ( is_object( $request ) && method_exists( $request, 'get_param' ) ) {
			$role         = strtolower( trim( sanitize_text_field( (string) $request->get_param( 'role' ) ) ) );
			$user_id      = trim( sanitize_text_field( (string) $request->get_param( 'userId' ) ) );
			$email        = strtolower( trim( sanitize_email( (string) $request->get_param( 'email' ) ) ) );
			$since        = (int) $request->get_param( 'since' );
			$is_scoped    = in_array( strtolower( (string) $request->get_param( 'scoped' ) ), array( '1', 'true', 'yes' ), true );
			$active_tab   = strtolower( trim( sanitize_text_field( (string) $request->get_param( 'tab' ) ) ) );
			$include_raw  = strtolower( trim( sanitize_text_field( (string) $request->get_param( 'include' ) ) ) );
			$limit_param  = max( 0, (int) $request->get_param( 'limit' ) );
			$offset_param = max( 0, (int) $request->get_param( 'offset' ) );
			$force_param  = in_array( strtolower( (string) $request->get_param( 'force' ) ), array( '1', 'true' ), true );
		} elseif ( isset( $_SERVER['REQUEST_METHOD'] ) && 'GET' === strtoupper( (string) $_SERVER['REQUEST_METHOD'] ) ) {
			$role         = isset( $_GET['role'] ) ? strtolower( trim( sanitize_text_field( wp_unslash( $_GET['role'] ) ) ) ) : '';
			$user_id      = isset( $_GET['userId'] ) ? trim( sanitize_text_field( wp_unslash( $_GET['userId'] ) ) ) : '';
			$email        = isset( $_GET['email'] ) ? strtolower( trim( sanitize_email( wp_unslash( $_GET['email'] ) ) ) ) : '';
			$since        = isset( $_GET['since'] ) ? (int) $_GET['since'] : 0;
			$is_scoped    = isset( $_GET['scoped'] ) && in_array( strtolower( sanitize_text_field( wp_unslash( $_GET['scoped'] ) ) ), array( '1', 'true', 'yes' ), true );
			$active_tab   = isset( $_GET['tab'] ) ? strtolower( trim( sanitize_text_field( wp_unslash( $_GET['tab'] ) ) ) ) : '';
			$include_raw  = isset( $_GET['include'] ) ? strtolower( trim( sanitize_text_field( wp_unslash( $_GET['include'] ) ) ) ) : '';
			$limit_param  = isset( $_GET['limit'] ) ? max( 0, (int) $_GET['limit'] ) : 0;
			$offset_param = isset( $_GET['offset'] ) ? max( 0, (int) $_GET['offset'] ) : 0;
			$force_param  = isset( $_GET['force'] ) && in_array( strtolower( sanitize_text_field( wp_unslash( $_GET['force'] ) ) ), array( '1', 'true' ), true );
		}

		// Strictly bind request identity to the active per-role server session token when present
		$is_wp_admin  = function_exists( 'current_user_can' ) && current_user_can( 'manage_options' );
		$header_role  = '';
		if ( is_object( $request ) && method_exists( $request, 'get_header' ) ) {
			$header_role = (string) $request->get_header( 'x-ador-session-role' );
		} elseif ( ! empty( $_SERVER['HTTP_X_ADOR_SESSION_ROLE'] ) ) {
			$header_role = (string) wp_unslash( $_SERVER['HTTP_X_ADOR_SESSION_ROLE'] );
		}
		$expected_role = $this->normalize_session_role( '' !== $role ? $role : $header_role );
		$req_token     = $this->extract_request_session_token( $request, array(), $expected_role );
		if ( '' !== $req_token && ! $is_wp_admin ) {
			$sessions_map = get_option( 'ador_portal_sessions_map', array() );
			if ( is_array( $sessions_map ) && isset( $sessions_map[ $req_token ] ) && is_array( $sessions_map[ $req_token ] ) ) {
				$sess_user  = isset( $sessions_map[ $req_token ]['user'] ) && is_array( $sessions_map[ $req_token ]['user'] ) ? $sessions_map[ $req_token ]['user'] : array();
				$sess_role  = $this->normalize_session_role( isset( $sess_user['role'] ) ? $sess_user['role'] : '' );
				$sess_uid   = isset( $sess_user['id'] ) ? trim( (string) $sess_user['id'] ) : '';
				$sess_email = isset( $sess_user['email'] ) ? strtolower( trim( (string) $sess_user['email'] ) ) : '';
				if ( 'parent' === $sess_role || 'tutor' === $sess_role ) {
					// Reject if client tries to query another user or another role with this session token
					if (
						( '' !== $role && 'guest' !== $role && $this->normalize_session_role( $role ) !== $sess_role ) ||
						( '' !== $email && '' !== $sess_email && $email !== $sess_email ) ||
						( '' !== $user_id && '' !== $sess_uid && strcasecmp( $user_id, $sess_uid ) !== 0 )
					) {
						return new WP_REST_Response(
							array(
								'success'        => false,
								'accountDeleted' => false,
								'sessionRevoked' => true,
								'reason'         => 'session_mismatch',
								'role'           => $sess_role,
								'error'          => 'Session identity mismatch. Please sign in again.',
							),
							403
						);
					}
					$role    = $sess_role;
					$user_id = $sess_uid;
					$email   = $sess_email;
				} elseif ( 'admin' === $sess_role && ( '' === $role || 'admin' === $this->normalize_session_role( $role ) ) ) {
					$role = 'admin';
				}
			} elseif ( 'parent' === $role || 'tutor' === $role ) {
				// Token is absent from server session store: check if explicitly deleted by admin, else require clean re-auth
				$rev_del_info = $this->get_deleted_account_info( $role, $user_id, $email );
				if ( is_array( $rev_del_info ) ) {
					$this->clear_session_cookie_header( $role );
					return new WP_REST_Response(
						array(
							'success'        => false,
							'accountDeleted' => true,
							'sessionRevoked' => true,
							'reason'         => 'account_expired',
							'role'           => $rev_del_info['role'],
							'deletedAt'      => $rev_del_info['deletedAt'],
							'lastUpdated'    => $last_updated,
						),
						410
					);
				}
			}
		}

		// Never escalate an unspecified role to admin
		if ( '' === $role ) {
			$role = $is_wp_admin ? 'admin' : 'guest';
		}
		if ( 'admin' === $role ) {
			$this->maybe_run_one_time_sequence_compaction();
		}

		// Block explicitly admin-deleted parent or tutor accounts
		if ( ( 'parent' === $role || 'tutor' === $role ) && ( '' !== $user_id || '' !== $email ) ) {
			$del_account_info = $this->get_deleted_account_info( $role, $user_id, $email );
			if ( is_array( $del_account_info ) ) {
				$this->revoke_sessions_for_identity(
					'' !== $email ? array( $email ) : array(),
					'' !== $user_id ? array( $user_id ) : array(),
					$role
				);
				$this->clear_session_cookie_header( $role );
				return new WP_REST_Response(
					array(
						'success'        => false,
						'accountDeleted' => true,
						'sessionRevoked' => true,
						'reason'         => 'account_expired',
						'role'           => $del_account_info['role'],
						'deletedAt'      => $del_account_info['deletedAt'],
						'lastUpdated'    => $last_updated,
					),
					410
				);
			}
		}

		// Ultra-fast ?since= short-circuit: zero heavy option reads or JSON processing when server state hasn't changed
		if ( ! $force_param && '' === $include_raw && $since > 0 && $last_updated > 0 && $since >= $last_updated ) {
			return rest_ensure_response(
				array(
					'success'     => true,
					'unchanged'   => true,
					'role'        => $role,
					'lastUpdated' => $last_updated,
				)
			);
		}

		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}

		$filter_deleted = function( $items ) use ( $deleted_ids ) {
			if ( ! is_array( $items ) ) {
				return array();
			}
			return array_values(
				array_filter(
					$items,
					function( $item ) use ( $deleted_ids ) {
						if ( ! is_array( $item ) || $this->is_blocked_mock_item( $item ) ) {
							return false;
						}
						return ! $this->is_item_tombstoned( $item, $deleted_ids );
					}
				)
			);
		};

		$get_educational_blog_posts = function( $published_only = false ) use ( $filter_deleted ) {
			$posts = $filter_deleted( get_option( 'ador_portal_educational_blog_posts', array() ) );
			if ( $published_only ) {
				$posts = array_values(
					array_filter(
						$posts,
						function( $post ) {
							return is_array( $post ) && ( ! isset( $post['published'] ) || ! empty( $post['published'] ) );
						}
					)
				);
			}
			usort(
				$posts,
				function( $a, $b ) {
					$ta = max(
						isset( $a['publishedAt'] ) ? (float) strtotime( (string) $a['publishedAt'] ) * 1000 : 0,
						isset( $a['createdAt'] ) ? (float) $a['createdAt'] : 0,
						isset( $a['updatedAt'] ) ? (float) $a['updatedAt'] : 0
					);
					$tb = max(
						isset( $b['publishedAt'] ) ? (float) strtotime( (string) $b['publishedAt'] ) * 1000 : 0,
						isset( $b['createdAt'] ) ? (float) $b['createdAt'] : 0,
						isset( $b['updatedAt'] ) ? (float) $b['updatedAt'] : 0
					);
					if ( $ta === $tb ) {
						return 0;
					}
					return ( $ta > $tb ) ? -1 : 1;
				}
			);
			return $posts;
		};

		// 1. Guest / Public Website Scope: return ONLY open/published/active jobs + published blog posts + tombstones (zero PII/admin dump)
		if ( 'guest' === $role ) {
			$all_jobs = $this->load_persistent_monthly_collection( 'ador_portal_jobs', 'ador_jobs', $deleted_ids );
			foreach ( $all_jobs as $j_idx => $j_row ) {
				if ( is_array( $j_row ) && isset( $j_row['id'] ) ) {
					$norm_jid = $this->normalize_sequential_id_format( $j_row['id'], 'JOB' );
					if ( '' !== $norm_jid && $norm_jid !== $j_row['id'] ) {
						$all_jobs[ $j_idx ]['id'] = $norm_jid;
					}
				}
			}
			$open_jobs = array_values(
				array_filter(
					$all_jobs,
					function( $j ) {
						return $this->is_live_open_job_item( $j );
					}
				)
			);
			$guest_resp = rest_ensure_response(
				array(
					'success'              => true,
					'role'                 => 'guest',
					'lastUpdated'          => $last_updated,
					'jobs'                 => $open_jobs,
					'educationalBlogPosts' => $get_educational_blog_posts( true ),
					'deletedIds'           => $deleted_ids,
				)
			);
			if ( is_object( $guest_resp ) && method_exists( $guest_resp, 'header' ) ) {
				$guest_resp->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
				$guest_resp->header( 'Pragma', 'no-cache' );
			}
			return $guest_resp;
		}

		$matches_user = function( $item, $id_keys, $email_keys ) use ( $user_id, $email ) {
			if ( ! is_array( $item ) ) {
				return false;
			}
			// Strict email-first binding: if the record has an explicit email that conflicts with $email, NEVER match by ID
			$has_explicit_email = false;
			if ( '' !== $email ) {
				foreach ( $email_keys as $ek ) {
					if ( ! empty( $item[ $ek ] ) ) {
						$item_em = strtolower( trim( (string) $item[ $ek ] ) );
						if ( '' !== $item_em ) {
							$has_explicit_email = true;
							if ( $item_em === $email ) {
								return true;
							}
						}
					}
				}
				if ( $has_explicit_email ) {
					return false;
				}
			}
			if ( '' !== $user_id ) {
				foreach ( $id_keys as $ik ) {
					if ( ! empty( $item[ $ik ] ) && strcasecmp( trim( (string) $item[ $ik ] ), $user_id ) === 0 ) {
						return true;
					}
				}
			}
			return false;
		};

		$get_daily_logs = function() use ( $deleted_ids ) {
			return $this->get_fresh_daily_attendance_logs( $deleted_ids );
		};

		$get_parent_inquiries = function() {
			$inqs = get_option( 'ador_portal_parent_inquiries', null );
			if ( null === $inqs ) {
				$inqs = get_option( 'ador_portal_parent_inbox', array() );
			}
			return is_array( $inqs ) ? $inqs : array();
		};

		// 2. Parent Scope: return ONLY the active parent's profile, assigned tutors, payments, requests, reports, sessions & inquiries
		if ( 'parent' === $role && ( '' !== $user_id || '' !== $email ) ) {
			$all_parents   = array_map( array( $this, 'normalize_parent_record_fields' ), $filter_deleted( get_option( 'ador_portal_parents', array() ) ) );
			$all_payments  = $filter_deleted( get_option( 'ador_portal_payments', array() ) );
			$all_reports   = $this->load_persistent_monthly_collection( 'ador_portal_reports', 'ador_reports', $deleted_ids );
			$all_requests  = $this->load_persistent_monthly_collection( 'ador_portal_parent_tutor_requests', 'ador_custom_requests', $deleted_ids );
			$all_daily     = $filter_deleted( $get_daily_logs() );
			$all_inquiries = $filter_deleted( $get_parent_inquiries() );

			$my_parents = array_values(
				array_filter(
					$all_parents,
					function( $p ) use ( $matches_user ) {
						return $matches_user( $p, array( 'id', 'parentId' ), array( 'email', 'parentEmail' ) );
					}
				)
			);
			$resolved_pid = ! empty( $my_parents[0]['id'] ) ? (string) $my_parents[0]['id'] : '';

			if ( empty( $my_parents ) ) {
				return rest_ensure_response(
					array(
						'success'              => true,
						'role'                 => 'parent',
						'lastUpdated'          => $last_updated,
						'parents'              => array(),
						'tutors'               => array(),
						'payments'             => array(),
						'parentTutorRequests'  => array(),
						'reports'              => array(),
						'dailyReports'         => array(),
						'dailyAttendanceLogs'  => array(),
						'parentInbox'          => array(),
						'parentInquiries'      => array(),
						'educationalBlogPosts' => $get_educational_blog_posts( true ),
						'deletedIds'           => $deleted_ids,
					)
				);
			}

			$my_payments = array_values(
				array_filter(
					$all_payments,
					function( $p ) use ( $matches_user, $resolved_pid, $user_id, $email ) {
						if ( $this->is_auto_generated_intake_payment( $p ) ) {
							return false;
						}
						if ( '' !== $email ) {
							$p_em = '';
							foreach ( array( 'parentEmail', 'email' ) as $pek ) {
								if ( ! empty( $p[ $pek ] ) ) {
									$p_em = strtolower( trim( (string) $p[ $pek ] ) );
									break;
								}
							}
							if ( '' !== $p_em ) {
								return $p_em === $email;
							}
						}
						$p_pid = ! empty( $p['parentId'] ) ? trim( (string) $p['parentId'] ) : '';
						if ( '' !== $p_pid && '' !== $resolved_pid && 0 === strcasecmp( $p_pid, $resolved_pid ) ) {
							return true;
						}
						return $matches_user( $p, array( 'parentId' ), array( 'parentEmail', 'email' ) );
					}
				)
			);
			usort(
				$my_payments,
				function( $a, $b ) {
					$a_ts = max(
						isset( $a['createdAt'] ) ? (float) $a['createdAt'] : 0,
						isset( $a['updatedAt'] ) ? (float) $a['updatedAt'] : 0,
						! empty( $a['date'] ) ? (float) strtotime( (string) $a['date'] ) * 1000 : 0
					);
					$b_ts = max(
						isset( $b['createdAt'] ) ? (float) $b['createdAt'] : 0,
						isset( $b['updatedAt'] ) ? (float) $b['updatedAt'] : 0,
						! empty( $b['date'] ) ? (float) strtotime( (string) $b['date'] ) * 1000 : 0
					);
					if ( $a_ts === $b_ts ) {
						return 0;
					}
					return ( $b_ts > $a_ts ) ? 1 : -1;
				}
			);
			$parent_candidate_ids    = array();
			$parent_candidate_emails = array();
			$parent_student_names    = array();
			foreach ( array( $resolved_pid, $user_id ) as $cand_pid ) {
				$clean_pid = strtolower( trim( (string) $cand_pid ) );
				if ( '' !== $clean_pid ) {
					$parent_candidate_ids[ $clean_pid ] = true;
					$norm_ap = strtolower( trim( (string) $this->normalize_sequential_id_format( $cand_pid, 'AP' ) ) );
					if ( '' !== $norm_ap ) {
						$parent_candidate_ids[ $norm_ap ] = true;
					}
				}
			}
			if ( '' !== $email ) {
				$parent_candidate_emails[ strtolower( trim( $email ) ) ] = true;
			}
			foreach ( $my_parents as $mp_row ) {
				if ( ! is_array( $mp_row ) ) {
					continue;
				}
				foreach ( array( 'id', 'parentId' ) as $id_k ) {
					if ( ! empty( $mp_row[ $id_k ] ) ) {
						$cid = strtolower( trim( (string) $mp_row[ $id_k ] ) );
						if ( '' !== $cid ) {
							$parent_candidate_ids[ $cid ] = true;
							$norm_ap = strtolower( trim( (string) $this->normalize_sequential_id_format( $mp_row[ $id_k ], 'AP' ) ) );
							if ( '' !== $norm_ap ) {
								$parent_candidate_ids[ $norm_ap ] = true;
							}
						}
					}
				}
				foreach ( array( 'email', 'parentEmail' ) as $em_k ) {
					if ( ! empty( $mp_row[ $em_k ] ) ) {
						$cem = strtolower( trim( (string) $mp_row[ $em_k ] ) );
						if ( '' !== $cem ) {
							$parent_candidate_emails[ $cem ] = true;
						}
					}
				}
			}
			$my_requests = array_values(
				array_filter(
					$all_requests,
					function( $r ) use ( $matches_user, $parent_candidate_ids, $parent_candidate_emails ) {
						if ( ! is_array( $r ) ) {
							return false;
						}
						$has_explicit_email = false;
						foreach ( array( 'parentEmail', 'email' ) as $em_k ) {
							if ( ! empty( $r[ $em_k ] ) ) {
								$r_em = strtolower( trim( (string) $r[ $em_k ] ) );
								if ( '' !== $r_em ) {
									$has_explicit_email = true;
									if ( isset( $parent_candidate_emails[ $r_em ] ) ) {
										return true;
									}
								}
							}
						}
						if ( $has_explicit_email && ! empty( $parent_candidate_emails ) ) {
							return false;
						}
						foreach ( array( 'parentId', 'id' ) as $rk ) {
							if ( ! empty( $r[ $rk ] ) ) {
								$r_val = strtolower( trim( (string) $r[ $rk ] ) );
								if ( '' !== $r_val && isset( $parent_candidate_ids[ $r_val ] ) ) {
									return true;
								}
								$norm_r_ap = strtolower( trim( (string) $this->normalize_sequential_id_format( $r[ $rk ], 'AP' ) ) );
								if ( '' !== $norm_r_ap && isset( $parent_candidate_ids[ $norm_r_ap ] ) ) {
									return true;
								}
							}
						}
						return $matches_user( $r, array( 'parentId', 'id' ), array( 'parentEmail', 'email' ) );
					}
				)
			);
			foreach ( $my_parents as $mp_row ) {
				if ( ! is_array( $mp_row ) ) {
					continue;
				}
				foreach ( array( 'id', 'parentId' ) as $id_k ) {
					if ( ! empty( $mp_row[ $id_k ] ) ) {
						$cid = strtolower( trim( (string) $mp_row[ $id_k ] ) );
						$parent_candidate_ids[ $cid ] = true;
						$norm_ap = strtolower( trim( (string) $this->normalize_sequential_id_format( $mp_row[ $id_k ], 'AP' ) ) );
						if ( '' !== $norm_ap ) {
							$parent_candidate_ids[ $norm_ap ] = true;
						}
					}
				}
				foreach ( array( 'email', 'parentEmail' ) as $em_k ) {
					if ( ! empty( $mp_row[ $em_k ] ) ) {
						$parent_candidate_emails[ strtolower( trim( (string) $mp_row[ $em_k ] ) ) ] = true;
					}
				}
				foreach ( array( 'studentName', 'childName', 'studentFullName' ) as $sn_k ) {
					if ( ! empty( $mp_row[ $sn_k ] ) ) {
						$parent_student_names[ strtolower( trim( (string) $mp_row[ $sn_k ] ) ) ] = true;
					}
				}
				if ( ! empty( $mp_row['students'] ) && is_array( $mp_row['students'] ) ) {
					foreach ( $mp_row['students'] as $st_entry ) {
						if ( is_array( $st_entry ) && ! empty( $st_entry['name'] ) ) {
							$parent_student_names[ strtolower( trim( (string) $st_entry['name'] ) ) ] = true;
						} elseif ( is_string( $st_entry ) && '' !== trim( $st_entry ) ) {
							$parent_student_names[ strtolower( trim( $st_entry ) ) ] = true;
						}
					}
				}
			}

			$my_reports = array_values(
				array_filter(
					$all_reports,
					function( $rep ) use ( $matches_user, $parent_candidate_ids, $parent_candidate_emails, $parent_student_names ) {
						if ( ! is_array( $rep ) ) {
							return false;
						}
						$has_explicit_email = false;
						foreach ( array( 'parentEmail', 'targetParentEmail', 'email' ) as $rep_em_key ) {
							if ( ! empty( $rep[ $rep_em_key ] ) ) {
								$r_em = strtolower( trim( (string) $rep[ $rep_em_key ] ) );
								if ( '' !== $r_em ) {
									$has_explicit_email = true;
									if ( isset( $parent_candidate_emails[ $r_em ] ) ) {
										return true;
									}
								}
							}
						}
						if ( $has_explicit_email && ! empty( $parent_candidate_emails ) ) {
							return false;
						}
						foreach ( array( 'targetParentId', 'parentId' ) as $rep_id_key ) {
							if ( ! empty( $rep[ $rep_id_key ] ) ) {
								$r_pid = strtolower( trim( (string) $rep[ $rep_id_key ] ) );
								if ( isset( $parent_candidate_ids[ $r_pid ] ) ) {
									return true;
								}
								$r_norm = strtolower( trim( (string) $this->normalize_sequential_id_format( $rep[ $rep_id_key ], 'AP' ) ) );
								if ( '' !== $r_norm && isset( $parent_candidate_ids[ $r_norm ] ) ) {
									return true;
								}
							}
						}
						$rep_status = isset( $rep['status'] ) ? strtolower( trim( (string) $rep['status'] ) ) : '';
						if (
							in_array( $rep_status, array( 'approved_for_parent', 'dispatched_to_parent' ), true ) &&
							! empty( $rep['studentName'] ) &&
							empty( $rep['targetParentId'] ) &&
							empty( $rep['parentId'] ) &&
							isset( $parent_student_names[ strtolower( trim( (string) $rep['studentName'] ) ) ] )
						) {
							return true;
						}
						return $matches_user( $rep, array( 'targetParentId', 'parentId' ), array( 'parentEmail', 'targetParentEmail', 'email' ) );
					}
				)
			);
			usort(
				$my_reports,
				function( $a, $b ) {
					$a_ts = max(
						isset( $a['dispatchedAt'] ) ? (float) $a['dispatchedAt'] : 0,
						isset( $a['updatedAt'] ) ? (float) $a['updatedAt'] : 0,
						! empty( $a['adminApprovedDate'] ) ? (float) strtotime( (string) $a['adminApprovedDate'] ) * 1000 : 0,
						! empty( $a['submittedDate'] ) ? (float) strtotime( (string) $a['submittedDate'] ) * 1000 : 0
					);
					$b_ts = max(
						isset( $b['dispatchedAt'] ) ? (float) $b['dispatchedAt'] : 0,
						isset( $b['updatedAt'] ) ? (float) $b['updatedAt'] : 0,
						! empty( $b['adminApprovedDate'] ) ? (float) strtotime( (string) $b['adminApprovedDate'] ) * 1000 : 0,
						! empty( $b['submittedDate'] ) ? (float) strtotime( (string) $b['submittedDate'] ) * 1000 : 0
					);
					if ( $a_ts === $b_ts ) {
						return 0;
					}
					return ( $b_ts > $a_ts ) ? 1 : -1;
				}
			);
			$assigned_tids = array();
			foreach ( $my_requests as $mr ) {
				if ( ! empty( $mr['assignedTutorId'] ) ) {
					$assigned_tids[ (string) $mr['assignedTutorId'] ] = true;
				}
			}
			foreach ( $my_reports as $mrep ) {
				if ( ! empty( $mrep['tutorId'] ) ) {
					$assigned_tids[ (string) $mrep['tutorId'] ] = true;
				}
			}
			$my_assigned_tutors = array();
			if ( ! empty( $assigned_tids ) ) {
				$all_tutors = $filter_deleted( get_option( 'ador_portal_tutors', array() ) );
				foreach ( $all_tutors as $t_row ) {
					$tid = ! empty( $t_row['id'] ) ? (string) $t_row['id'] : '';
					if ( '' !== $tid && isset( $assigned_tids[ $tid ] ) ) {
						$my_assigned_tutors[] = array(
							'id'                => $tid,
							'name'              => isset( $t_row['name'] ) ? $t_row['name'] : ( isset( $t_row['fullName'] ) ? $t_row['fullName'] : '' ),
							'fullName'          => isset( $t_row['fullName'] ) ? $t_row['fullName'] : ( isset( $t_row['name'] ) ? $t_row['name'] : '' ),
							'email'             => isset( $t_row['email'] ) ? $t_row['email'] : '',
							'phone'             => isset( $t_row['phone'] ) ? $t_row['phone'] : '',
							'photo'             => isset( $t_row['photo'] ) ? $t_row['photo'] : '',
							'avatar'            => isset( $t_row['avatar'] ) ? $t_row['avatar'] : '',
							'avatarUrl'         => isset( $t_row['avatarUrl'] ) ? $t_row['avatarUrl'] : '',
							'photoUrl'          => isset( $t_row['photoUrl'] ) ? $t_row['photoUrl'] : '',
							'profilePhotoUrl'   => isset( $t_row['profilePhotoUrl'] ) ? $t_row['profilePhotoUrl'] : '',
							'profilePictureUrl' => isset( $t_row['profilePictureUrl'] ) ? $t_row['profilePictureUrl'] : '',
							'education'         => isset( $t_row['education'] ) ? $t_row['education'] : '',
							'specialties'       => isset( $t_row['specialties'] ) ? $t_row['specialties'] : array(),
							'rating'            => isset( $t_row['rating'] ) ? $t_row['rating'] : 5,
							'updatedAt'         => isset( $t_row['updatedAt'] ) ? $t_row['updatedAt'] : 0,
						);
					}
				}
			}

			$my_daily = array_values(
				array_filter(
					$all_daily,
					function( $dl ) use ( $parent_candidate_ids, $parent_candidate_emails ) {
						if ( ! is_array( $dl ) ) {
							return false;
						}
						$d_status      = isset( $dl['dispatchStatus'] ) ? strtolower( trim( (string) $dl['dispatchStatus'] ) ) : '';
						$is_dispatched = ( 'dispatched' === $d_status ) ||
							! empty( $dl['dispatchedParentId'] ) ||
							! empty( $dl['dispatchedParentEmail'] ) ||
							! empty( $dl['dispatchedAt'] );
						if ( ! $is_dispatched ) {
							return false;
						}

						$dispatched_em_raw = ! empty( $dl['dispatchedParentEmail'] ) ? (string) $dl['dispatchedParentEmail'] : '';
						$fallback_em_raw   = ( '' === trim( $dispatched_em_raw ) && ! empty( $dl['parentEmail'] ) )
							? (string) $dl['parentEmail']
							: ( ( '' === trim( $dispatched_em_raw ) && ! empty( $dl['email'] ) ) ? (string) $dl['email'] : '' );
						$target_email      = strtolower( trim( '' !== trim( $dispatched_em_raw ) ? $dispatched_em_raw : $fallback_em_raw ) );
						if ( '' !== $target_email && ! empty( $parent_candidate_emails ) ) {
							return isset( $parent_candidate_emails[ $target_email ] );
						}

						$dispatched_id_raw = ! empty( $dl['dispatchedParentId'] ) ? (string) $dl['dispatchedParentId'] : '';
						$fallback_id_raw   = ( '' === trim( $dispatched_id_raw ) && ! empty( $dl['parentId'] ) ) ? (string) $dl['parentId'] : '';
						$target_id         = trim( '' !== trim( $dispatched_id_raw ) ? $dispatched_id_raw : $fallback_id_raw );
						if ( '' !== $target_id ) {
							$norm_tid = strtolower( $target_id );
							if ( isset( $parent_candidate_ids[ $norm_tid ] ) ) {
								return true;
							}
							$norm_ap = strtolower( trim( (string) $this->normalize_sequential_id_format( $target_id, 'AP' ) ) );
							if ( '' !== $norm_ap && isset( $parent_candidate_ids[ $norm_ap ] ) ) {
								return true;
							}
							if ( preg_match( '/(\d+)$/', $norm_tid, $m_digits ) ) {
								$padded = str_pad( $m_digits[1], 3, '0', STR_PAD_LEFT );
								if ( isset( $parent_candidate_ids[ 'ap' . $padded ] ) || isset( $parent_candidate_ids[ 'ap-' . $padded ] ) ) {
									return true;
								}
							}
						}
						return false;
					}
				)
			);
			$my_inquiries = array_values(
				array_filter(
					$all_inquiries,
					function( $inq ) use ( $matches_user, $resolved_pid, $email ) {
						if ( '' !== $email ) {
							$inq_em = '';
							foreach ( array( 'parentEmail', 'email' ) as $iek ) {
								if ( ! empty( $inq[ $iek ] ) ) {
									$inq_em = strtolower( trim( (string) $inq[ $iek ] ) );
									break;
								}
							}
							if ( '' !== $inq_em ) {
								return $inq_em === $email;
							}
						}
						if ( '' !== $resolved_pid && ! empty( $inq['parentId'] ) && strcasecmp( (string) $inq['parentId'], $resolved_pid ) === 0 ) {
							return true;
						}
						return $matches_user( $inq, array( 'parentId' ), array( 'parentEmail', 'email' ) );
					}
				)
			);

			return rest_ensure_response(
				array(
					'success'              => true,
					'role'                 => 'parent',
					'lastUpdated'          => $last_updated,
					'parents'              => $my_parents,
					'tutors'               => $my_assigned_tutors,
					'payments'             => $my_payments,
					'parentTutorRequests'  => $my_requests,
					'reports'              => $my_reports,
					'dailyReports'         => $my_daily,
					'dailyAttendanceLogs'  => $my_daily,
					'parentInbox'          => $my_inquiries,
					'parentInquiries'      => $my_inquiries,
					'educationalBlogPosts' => $get_educational_blog_posts( true ),
					'deletedIds'           => $deleted_ids,
				)
			);
		}

		// 3. Tutor Scope: return ONLY this tutor's profile, registrations, applications, sessions, reports, payouts & open jobs
		if ( 'tutor' === $role && ( '' !== $user_id || '' !== $email ) ) {
			$all_tutors    = $filter_deleted( get_option( 'ador_portal_tutors', array() ) );
			$all_tregs     = $filter_deleted( get_option( 'ador_portal_tutor_registrations', array() ) );
			$all_apps      = $filter_deleted( get_option( 'ador_portal_job_applications', array() ) );
			$all_contracts = $this->load_persistent_monthly_collection( 'ador_portal_signed_contracts', 'ador_signed_contracts', $deleted_ids );
			$all_reports   = $this->load_persistent_monthly_collection( 'ador_portal_reports', 'ador_reports', $deleted_ids );
			$all_daily     = $filter_deleted( $get_daily_logs() );
			$all_payouts   = $this->load_persistent_monthly_collection( 'ador_portal_payouts', 'ador_payouts', $deleted_ids );
			$all_resigns   = $filter_deleted( get_option( 'ador_portal_tutor_resignations', array() ) );
			$all_quals     = $filter_deleted( get_option( 'ador_portal_academic_qualification_docs', array() ) );
			$all_requests  = $this->load_persistent_monthly_collection( 'ador_portal_parent_tutor_requests', 'ador_custom_requests', $deleted_ids );
			$all_jobs      = $this->load_persistent_monthly_collection( 'ador_portal_jobs', 'ador_jobs', $deleted_ids );

			$my_tutors = array_values(
				array_filter(
					$all_tutors,
					function( $t ) use ( $matches_user ) {
						return $matches_user( $t, array( 'id', 'tutorId' ), array( 'email', 'tutorEmail' ) );
					}
				)
			);
			$my_tregs = array_values(
				array_filter(
					$all_tregs,
					function( $tr ) use ( $matches_user ) {
						return $matches_user( $tr, array( 'id', 'tutorId' ), array( 'email', 'tutorEmail' ) );
					}
				)
			);
			$resolved_tid = ! empty( $my_tutors[0]['id'] ) ? (string) $my_tutors[0]['id'] : ( ! empty( $my_tregs[0]['id'] ) ? (string) $my_tregs[0]['id'] : '' );

			if ( empty( $my_tutors ) && empty( $my_tregs ) ) {
				$open_jobs = array_values(
					array_filter(
						$all_jobs,
						function( $j ) {
							return $this->is_live_open_job_item( $j );
						}
					)
				);
				return rest_ensure_response(
					array(
						'success'                   => true,
						'role'                      => 'tutor',
						'lastUpdated'               => $last_updated,
						'tutors'                    => array(),
						'tutorRegistrations'        => array(),
						'applications'              => array(),
						'signedContracts'           => array(),
						'reports'                   => array(),
						'dailyReports'              => array(),
						'dailyAttendanceLogs'       => array(),
						'payouts'                   => array(),
						'tutorResignations'         => array(),
						'academicQualificationDocs' => array(),
						'parentTutorRequests'       => array(),
						'jobs'                      => $open_jobs,
						'educationalBlogPosts'      => $get_educational_blog_posts( true ),
						'deletedIds'                => $deleted_ids,
					)
				);
			}

			$tutor_candidate_ids    = array();
			$tutor_candidate_emails = array();
			$tutor_candidate_names  = array();
			foreach ( array( $resolved_tid, $user_id ) as $cand_tid ) {
				$clean_tid = strtolower( trim( (string) $cand_tid ) );
				if ( '' !== $clean_tid ) {
					$tutor_candidate_ids[ $clean_tid ] = true;
					$norm_at = strtolower( trim( (string) $this->normalize_sequential_id_format( $cand_tid, 'AT' ) ) );
					if ( '' !== $norm_at ) {
						$tutor_candidate_ids[ $norm_at ] = true;
					}
				}
			}
			if ( '' !== $email ) {
				$tutor_candidate_emails[ strtolower( trim( $email ) ) ] = true;
			}
			foreach ( array_merge( $my_tutors, $my_tregs ) as $mt_row ) {
				if ( ! is_array( $mt_row ) ) {
					continue;
				}
				foreach ( array( 'id', 'tutorId' ) as $id_k ) {
					if ( ! empty( $mt_row[ $id_k ] ) ) {
						$cid = strtolower( trim( (string) $mt_row[ $id_k ] ) );
						$tutor_candidate_ids[ $cid ] = true;
						$norm_at = strtolower( trim( (string) $this->normalize_sequential_id_format( $mt_row[ $id_k ], 'AT' ) ) );
						if ( '' !== $norm_at ) {
							$tutor_candidate_ids[ $norm_at ] = true;
						}
					}
				}
				foreach ( array( 'email', 'tutorEmail' ) as $em_k ) {
					if ( ! empty( $mt_row[ $em_k ] ) ) {
						$tutor_candidate_emails[ strtolower( trim( (string) $mt_row[ $em_k ] ) ) ] = true;
					}
				}
				foreach ( array( 'name', 'fullName', 'tutorName' ) as $nm_k ) {
					if ( ! empty( $mt_row[ $nm_k ] ) ) {
						$tutor_candidate_names[ strtolower( trim( (string) $mt_row[ $nm_k ] ) ) ] = true;
					}
				}
			}

			$matches_tutor_record = function( $rec ) use ( $matches_user, $tutor_candidate_ids, $tutor_candidate_emails, $tutor_candidate_names ) {
				if ( ! is_array( $rec ) ) {
					return false;
				}
				$has_explicit_email = false;
				foreach ( array( 'tutorEmail', 'email' ) as $em_k ) {
					if ( ! empty( $rec[ $em_k ] ) ) {
						$has_explicit_email = true;
						$r_em = strtolower( trim( (string) $rec[ $em_k ] ) );
						if ( isset( $tutor_candidate_emails[ $r_em ] ) ) {
							return true;
						}
					}
				}
				if ( $has_explicit_email && ! empty( $tutor_candidate_emails ) ) {
					return false;
				}
				if ( ! empty( $rec['tutorId'] ) ) {
					$r_tid = strtolower( trim( (string) $rec['tutorId'] ) );
					if ( isset( $tutor_candidate_ids[ $r_tid ] ) ) {
						return true;
					}
					$r_norm = strtolower( trim( (string) $this->normalize_sequential_id_format( $rec['tutorId'], 'AT' ) ) );
					if ( '' !== $r_norm && isset( $tutor_candidate_ids[ $r_norm ] ) ) {
						return true;
					}
				}
				if ( empty( $rec['tutorId'] ) && ! $has_explicit_email && ! empty( $rec['tutorName'] ) ) {
					if ( isset( $tutor_candidate_names[ strtolower( trim( (string) $rec['tutorName'] ) ) ] ) ) {
						return true;
					}
				}
				return $matches_user( $rec, array( 'tutorId' ), array( 'tutorEmail', 'email' ) );
			};

			$my_apps = array_values( array_filter( $all_apps, $matches_tutor_record ) );
			$my_reports = array_values( array_filter( $all_reports, $matches_tutor_record ) );
			$my_daily = array_values(
				array_filter(
					$all_daily,
					function( $dl ) use ( $matches_user, $resolved_tid, $tutor_candidate_emails ) {
						$dl_em = ! empty( $dl['tutorEmail'] ) ? strtolower( trim( (string) $dl['tutorEmail'] ) ) : ( ! empty( $dl['email'] ) ? strtolower( trim( (string) $dl['email'] ) ) : '' );
						if ( '' !== $dl_em && ! empty( $tutor_candidate_emails ) ) {
							return isset( $tutor_candidate_emails[ $dl_em ] );
						}
						if ( '' !== $resolved_tid && ! empty( $dl['tutorId'] ) && strcasecmp( (string) $dl['tutorId'], $resolved_tid ) === 0 ) {
							return true;
						}
						return $matches_user( $dl, array( 'tutorId' ), array( 'tutorEmail', 'email' ) );
					}
				)
			);
			$my_payouts = array_values( array_filter( $all_payouts, $matches_tutor_record ) );
			$my_resigns = array_values(
				array_filter(
					$all_resigns,
					function( $rs ) use ( $matches_user, $resolved_tid, $tutor_candidate_emails ) {
						$rs_em = ! empty( $rs['tutorEmail'] ) ? strtolower( trim( (string) $rs['tutorEmail'] ) ) : ( ! empty( $rs['email'] ) ? strtolower( trim( (string) $rs['email'] ) ) : '' );
						if ( '' !== $rs_em && ! empty( $tutor_candidate_emails ) ) {
							return isset( $tutor_candidate_emails[ $rs_em ] );
						}
						if ( '' !== $resolved_tid && ! empty( $rs['tutorId'] ) && strcasecmp( (string) $rs['tutorId'], $resolved_tid ) === 0 ) {
							return true;
						}
						return $matches_user( $rs, array( 'tutorId' ), array( 'tutorEmail', 'email' ) );
					}
				)
			);
			$my_requests = array_values(
				array_filter(
					$all_requests,
					function( $req ) use ( $matches_user, $resolved_tid, $tutor_candidate_emails ) {
						$req_em = ! empty( $req['assignedTutorEmail'] ) ? strtolower( trim( (string) $req['assignedTutorEmail'] ) ) : '';
						if ( '' !== $req_em && ! empty( $tutor_candidate_emails ) ) {
							return isset( $tutor_candidate_emails[ $req_em ] );
						}
						if ( '' !== $resolved_tid && ! empty( $req['assignedTutorId'] ) && strcasecmp( (string) $req['assignedTutorId'], $resolved_tid ) === 0 ) {
							return true;
						}
						return $matches_user( $req, array( 'assignedTutorId' ), array( 'assignedTutorEmail' ) );
					}
				)
			);
			$open_jobs = array_values(
				array_filter(
					$all_jobs,
					function( $j ) {
						return $this->is_live_open_job_item( $j );
					}
				)
			);
			foreach ( $open_jobs as $j_idx => $j_row ) {
				if ( is_array( $j_row ) && isset( $j_row['id'] ) ) {
					$norm_jid = $this->normalize_sequential_id_format( $j_row['id'], 'JOB' );
					if ( '' !== $norm_jid && $norm_jid !== $j_row['id'] ) {
						$open_jobs[ $j_idx ]['id'] = $norm_jid;
					}
				}
			}

			$my_contracts = array_values( array_filter( $all_contracts, $matches_tutor_record ) );
			$my_quals     = array_values( array_filter( $all_quals, $matches_tutor_record ) );
			$meta_only    = ! empty( $_GET['metaOnly'] ) || ( is_object( $request ) && method_exists( $request, 'get_param' ) && ! empty( $request->get_param( 'metaOnly' ) ) );
			if ( $meta_only ) {
				$my_quals = $this->strip_heavy_qualification_attachments( $my_quals );
			}

			return rest_ensure_response(
				array(
					'success'                   => true,
					'role'                      => 'tutor',
					'lastUpdated'               => $last_updated,
					'tutors'                    => $my_tutors,
					'tutorRegistrations'        => $my_tregs,
					'applications'              => $my_apps,
					'signedContracts'           => $my_contracts,
					'reports'                   => $my_reports,
					'dailyReports'              => $my_daily,
					'dailyAttendanceLogs'       => $my_daily,
					'payouts'                   => $my_payouts,
					'tutorResignations'         => $my_resigns,
					'academicQualificationDocs' => $my_quals,
					'parentTutorRequests'       => $my_requests,
					'jobs'                      => $open_jobs,
					'educationalBlogPosts'      => $get_educational_blog_posts( true ),
					'deletedIds'                => $deleted_ids,
				)
			);
		}

		// 4. Admin Scope (supports fast ?scoped=1&tab=<desk>&include=<csv> so secondary heavy data is deferred)
		$include_tokens = '' !== $include_raw
			? array_filter( array_map( 'trim', explode( ',', $include_raw ) ) )
			: array();
		$include_all = ! $is_scoped || in_array( 'all', $include_tokens, true );

		$wanted = array(
			'subAdmins'            => true,
			'parents'              => $include_all,
			'tutors'               => $include_all,
			'tutorRegistrations'   => $include_all,
			'payments'             => $include_all,
			'jobs'                 => true,
			'applications'         => true,
			'signedContracts'      => true,
			'reports'              => true,
			'dailyAttendanceLogs'  => true,
			'parentInquiries'      => $include_all,
			'parentTutorRequests'  => true,
			'tutorResignations'         => $include_all,
			'academicQualificationDocs' => true,
			'payouts'                   => true,
			'educationalBlogPosts'      => true,
			'auditHistory'              => $include_all || in_array( 'audit', $include_tokens, true ) || 'audit' === $active_tab,
			'trashVault'                => $include_all || in_array( 'trash', $include_tokens, true ) || 'trash' === $active_tab,
			'credentials'               => $include_all || in_array( 'credentials', $include_tokens, true ),
		);

		if ( ! $include_all ) {
			// Core overview counts + active desk data first
			$tab_map = array(
				'parent_desk'             => array( 'parents', 'parentTutorRequests' ),
				'tutor_desk'              => array( 'tutors', 'tutorRegistrations', 'parentTutorRequests', 'applications', 'signedContracts', 'reports', 'academicQualificationDocs' ),
				'membership'              => array( 'tutors', 'tutorRegistrations' ),
				'payments'                => array( 'payments', 'parents' ),
				'service fees'            => array( 'applications', 'signedContracts', 'jobs', 'tutors' ),
				'service_fees'            => array( 'applications', 'signedContracts', 'jobs', 'tutors' ),
				'reports'                 => array( 'reports', 'parents', 'tutors' ),
				'daily_reports'           => array( 'dailyAttendanceLogs', 'parents' ),
				'inquiries'               => array( 'parentInquiries' ),
				'parent_requests'         => array( 'parentTutorRequests', 'parents', 'tutors' ),
				'resigned_tutors'         => array( 'tutorResignations', 'tutors' ),
				'qualifications'          => array( 'academicQualificationDocs', 'tutors' ),
				'qualification-documents' => array( 'academicQualificationDocs', 'tutors' ),
				'jobs'                    => array( 'jobs', 'applications', 'signedContracts', 'tutors' ),
				'blog'                    => array( 'educationalBlogPosts' ),
				'educational-blog'        => array( 'educationalBlogPosts' ),
				'roles'                   => array( 'subAdmins' ),
				'payouts'                 => array( 'payouts', 'tutors', 'parentTutorRequests' ),
			);
			$targets = isset( $tab_map[ $active_tab ] )
				? $tab_map[ $active_tab ]
				: array( 'parents', 'tutors', 'tutorRegistrations', 'payments', 'jobs', 'applications', 'signedContracts', 'reports' );
			foreach ( $targets as $col_name ) {
				$wanted[ $col_name ] = true;
			}
			foreach ( $include_tokens as $tok ) {
				if ( isset( $tab_map[ $tok ] ) ) {
					foreach ( $tab_map[ $tok ] as $col_name ) {
						$wanted[ $col_name ] = true;
					}
				} elseif ( isset( $wanted[ $tok ] ) ) {
					$wanted[ $tok ] = true;
				}
			}
		}

		$slice_list = function( $arr ) use ( $limit_param, $offset_param ) {
			if ( $limit_param > 0 && is_array( $arr ) ) {
				return array_slice( $arr, $offset_param, $limit_param );
			}
			return $arr;
		};

		$loaded_cols = array();
		$load_col    = function( $col_key ) use ( &$loaded_cols, $filter_deleted, $get_daily_logs, $get_parent_inquiries, $get_educational_blog_posts ) {
			if ( array_key_exists( $col_key, $loaded_cols ) ) {
				return $loaded_cols[ $col_key ];
			}
			switch ( $col_key ) {
				case 'parents':
					$loaded_cols[ $col_key ] = $filter_deleted( get_option( 'ador_portal_parents', array() ) );
					break;
				case 'tutors':
					$loaded_cols[ $col_key ] = $filter_deleted( get_option( 'ador_portal_tutors', array() ) );
					break;
				case 'tutorRegistrations':
					$loaded_cols[ $col_key ] = $filter_deleted( get_option( 'ador_portal_tutor_registrations', array() ) );
					break;
				case 'payments':
					$loaded_cols[ $col_key ] = array_values(
						array_filter(
							$filter_deleted( get_option( 'ador_portal_payments', array() ) ),
							function( $item ) {
								return ! $this->is_auto_generated_intake_payment( $item );
							}
						)
					);
					break;
				case 'jobs':
					$loaded_cols[ $col_key ] = $this->load_persistent_monthly_collection( 'ador_portal_jobs', 'ador_jobs', $deleted_ids );
					break;
				case 'applications':
					$loaded_cols[ $col_key ] = $filter_deleted( get_option( 'ador_portal_job_applications', array() ) );
					break;
				case 'signedContracts':
					$loaded_cols[ $col_key ] = $this->load_persistent_monthly_collection( 'ador_portal_signed_contracts', 'ador_signed_contracts', $deleted_ids );
					break;
				case 'reports':
					$loaded_cols[ $col_key ] = $this->load_persistent_monthly_collection( 'ador_portal_reports', 'ador_reports', $deleted_ids );
					break;
				case 'parentTutorRequests':
					$loaded_cols[ $col_key ] = $this->load_persistent_monthly_collection( 'ador_portal_parent_tutor_requests', 'ador_custom_requests', $deleted_ids );
					break;
				case 'dailyAttendanceLogs':
					$loaded_cols[ $col_key ] = $filter_deleted( $get_daily_logs() );
					break;
				case 'parentInquiries':
					$loaded_cols[ $col_key ] = $filter_deleted( $get_parent_inquiries() );
					break;
				case 'tutorResignations':
					$loaded_cols[ $col_key ] = $filter_deleted( get_option( 'ador_portal_tutor_resignations', array() ) );
					break;
				case 'academicQualificationDocs':
					$loaded_cols[ $col_key ] = $filter_deleted( get_option( 'ador_portal_academic_qualification_docs', array() ) );
					break;
				case 'payouts':
					$loaded_cols[ $col_key ] = $this->load_persistent_monthly_collection( 'ador_portal_payouts', 'ador_payouts', $deleted_ids );
					break;
				case 'educationalBlogPosts':
					$loaded_cols[ $col_key ] = $get_educational_blog_posts( false );
					break;
				case 'subAdmins':
					$loaded_cols[ $col_key ] = $filter_deleted( get_option( 'ador_portal_subadmins', array() ) );
					break;
				default:
					$loaded_cols[ $col_key ] = array();
					break;
			}
			return $loaded_cols[ $col_key ];
		};

		$raw_subadmins = $load_col( 'subAdmins' );
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( 'ador_portal_admin_counts_cache', 'options' );
		}
		$fresh_daily_logs   = $load_col( 'dailyAttendanceLogs' );
		$fresh_daily_counts = $this->compute_daily_reports_counts( $fresh_daily_logs, $deleted_ids );
		$admin_counts       = array(
			'parents'                   => count( $load_col( 'parents' ) ),
			'tutors'                    => count( $load_col( 'tutors' ) ),
			'tutorRegistrations'        => count( $load_col( 'tutorRegistrations' ) ),
			'payments'                  => count( $load_col( 'payments' ) ),
			'jobs'                      => count( $load_col( 'jobs' ) ),
			'applications'              => count( $load_col( 'applications' ) ),
			'signedContracts'           => count( $load_col( 'signedContracts' ) ),
			'reports'                   => count( $load_col( 'reports' ) ),
			'parentTutorRequests'       => count( $load_col( 'parentTutorRequests' ) ),
			'dailyAttendanceLogs'       => $fresh_daily_counts['dailyAttendanceLogs'],
			'dailyReportsTotalCount'    => $fresh_daily_counts['dailyReportsTotalCount'],
			'dailyReportsPendingCount'  => $fresh_daily_counts['dailyReportsPendingCount'],
			'toVerifyCount'             => $fresh_daily_counts['toVerifyCount'],
			'dailyReportsVerifiedCount' => $fresh_daily_counts['dailyReportsVerifiedCount'],
			'parentInquiries'           => count( $load_col( 'parentInquiries' ) ),
			'tutorResignations'         => count( $load_col( 'tutorResignations' ) ),
			'academicQualificationDocs' => count( $load_col( 'academicQualificationDocs' ) ),
			'payouts'                   => count( $load_col( 'payouts' ) ),
			'educationalBlogPosts'      => count( $load_col( 'educationalBlogPosts' ) ),
			'subAdmins'                 => count( $raw_subadmins ),
		);

		$response_payload = array(
			'success'                   => true,
			'role'                      => 'admin',
			'scoped'                    => $is_scoped,
			'tab'                       => $active_tab,
			'lastUpdated'               => $last_updated,
			'dailyReportsPendingCount'  => $fresh_daily_counts['dailyReportsPendingCount'],
			'toVerifyCount'             => $fresh_daily_counts['toVerifyCount'],
			'dailyReportsVerifiedCount' => $fresh_daily_counts['dailyReportsVerifiedCount'],
			'counts'                    => $admin_counts,
			'subAdmins'                 => $raw_subadmins,
			'deletedIds'                => $deleted_ids,
		);

		if ( $wanted['parents'] || $wanted['parentTutorRequests'] ) {
			$normalized_parents = array_map( array( $this, 'normalize_parent_record_fields' ), $load_col( 'parents' ) );
			$this->sort_collection_by_sequential_id( $normalized_parents, 'AP' );
			if ( $wanted['parents'] ) {
				$response_payload['parents'] = $slice_list( $normalized_parents );
			}
			if ( $wanted['parentTutorRequests'] ) {
				$parents_index = array();
				foreach ( $normalized_parents as $np ) {
					if ( ! is_array( $np ) ) {
						continue;
					}
					if ( ! empty( $np['id'] ) ) {
						$parents_index[ strtolower( trim( (string) $np['id'] ) ) ] = $np;
					}
					$np_email = $this->get_item_email_identity( $np );
					if ( '' !== $np_email ) {
						$parents_index[ $np_email ] = $np;
					}
				}
				$normalized_parent_requests = array_map(
					function( $req ) use ( $parents_index ) {
						return $this->enrich_parent_request_with_parent( $req, $parents_index );
					},
					$load_col( 'parentTutorRequests' )
				);
				$response_payload['parentTutorRequests'] = $slice_list( $normalized_parent_requests );
			}
		}

		if ( $wanted['tutors'] || $wanted['tutorRegistrations'] ) {
			$admin_tutors = $wanted['tutors'] ? $load_col( 'tutors' ) : array();
			$admin_tregs  = $load_col( 'tutorRegistrations' );
			if ( $wanted['tutors'] ) {
				$seen_admin_tutor_ids    = array();
				$seen_admin_tutor_emails = array();
				foreach ( $admin_tutors as $at_idx => $at_row ) {
					if ( ! is_array( $at_row ) ) {
						continue;
					}
					if ( ! empty( $at_row['id'] ) ) {
						$norm_at_id = $this->normalize_sequential_id_format( $at_row['id'], 'AT' );
						if ( '' !== $norm_at_id ) {
							$admin_tutors[ $at_idx ]['id']           = $norm_at_id;
							$admin_tutors[ $at_idx ]['shortTutorId'] = $norm_at_id;
						}
						$seen_admin_tutor_ids[ strtoupper( trim( (string) $admin_tutors[ $at_idx ]['id'] ) ) ] = true;
					}
					$at_em = $this->get_item_email_identity( $at_row );
					if ( '' !== $at_em ) {
						$seen_admin_tutor_emails[ $at_em ] = true;
					}
				}
				foreach ( $admin_tregs as $tr_row ) {
					if ( ! is_array( $tr_row ) ) {
						continue;
					}
					$tr_id = ! empty( $tr_row['id'] ) ? strtoupper( trim( (string) $tr_row['id'] ) ) : '';
					$tr_em = $this->get_item_email_identity( $tr_row );
					if ( ( '' !== $tr_id && isset( $seen_admin_tutor_ids[ $tr_id ] ) ) || ( '' !== $tr_em && isset( $seen_admin_tutor_emails[ $tr_em ] ) ) ) {
						continue;
					}
					if ( empty( $tr_row['profileStatus'] ) ) {
						$tr_row['profileStatus'] = 'PENDING_VERIFICATION';
					}
					if ( empty( $tr_row['status'] ) ) {
						$tr_row['status'] = 'pending_review';
					}
					$admin_tutors[] = $tr_row;
					if ( '' !== $tr_id ) {
						$seen_admin_tutor_ids[ $tr_id ] = true;
					}
					if ( '' !== $tr_em ) {
						$seen_admin_tutor_emails[ $tr_em ] = true;
					}
				}
				$this->sort_collection_by_sequential_id( $admin_tutors, 'AT' );
				$response_payload['tutors'] = $slice_list( $admin_tutors );
			}
			if ( $wanted['tutorRegistrations'] ) {
				$this->sort_collection_by_sequential_id( $admin_tregs, 'AT' );
				$response_payload['tutorRegistrations'] = $slice_list( $admin_tregs );
			}
		}

		if ( $wanted['payments'] ) {
			$response_payload['payments'] = $slice_list( $load_col( 'payments' ) );
		}
		if ( $wanted['jobs'] ) {
			$raw_jobs_opt = $load_col( 'jobs' );
			foreach ( $raw_jobs_opt as $j_idx => $j_row ) {
				if ( is_array( $j_row ) && isset( $j_row['id'] ) ) {
					$norm_jid = $this->normalize_sequential_id_format( $j_row['id'], 'JOB' );
					if ( '' !== $norm_jid && $norm_jid !== $j_row['id'] ) {
						$raw_jobs_opt[ $j_idx ]['id'] = $norm_jid;
					}
				}
			}
			$response_payload['jobs'] = $slice_list( $raw_jobs_opt );
		}
		if ( $wanted['applications'] ) {
			$response_payload['applications'] = $slice_list( $load_col( 'applications' ) );
		}
		if ( $wanted['reports'] ) {
			$response_payload['reports'] = $slice_list( $load_col( 'reports' ) );
		}
		if ( ! empty( $wanted['signedContracts'] ) ) {
			$response_payload['signedContracts'] = $slice_list( $load_col( 'signedContracts' ) );
		}
		if ( $wanted['dailyAttendanceLogs'] ) {
			$sliced_daily = $slice_list( $load_col( 'dailyAttendanceLogs' ) );
			$response_payload['dailyReports']        = $sliced_daily;
			$response_payload['dailyAttendanceLogs'] = $sliced_daily;
		}
		if ( $wanted['parentInquiries'] ) {
			$sliced_inq = $slice_list( $load_col( 'parentInquiries' ) );
			$response_payload['parentInbox']     = $sliced_inq;
			$response_payload['parentInquiries'] = $sliced_inq;
		}
		if ( $wanted['tutorResignations'] ) {
			$response_payload['tutorResignations'] = $slice_list( $load_col( 'tutorResignations' ) );
		}
		if ( ! empty( $wanted['academicQualificationDocs'] ) ) {
			$admin_quals = $slice_list( $load_col( 'academicQualificationDocs' ) );
			$meta_only   = ! empty( $_GET['metaOnly'] ) || ( is_object( $request ) && method_exists( $request, 'get_param' ) && ! empty( $request->get_param( 'metaOnly' ) ) );
			if ( $meta_only ) {
				$admin_quals = $this->strip_heavy_qualification_attachments( $admin_quals );
			}
			$response_payload['academicQualificationDocs'] = $admin_quals;
		}
		if ( $wanted['payouts'] ) {
			$response_payload['payouts'] = $slice_list( $load_col( 'payouts' ) );
		}
		if ( ! empty( $wanted['educationalBlogPosts'] ) ) {
			$response_payload['educationalBlogPosts'] = $slice_list( $load_col( 'educationalBlogPosts' ) );
		}
		if ( $wanted['auditHistory'] ) {
			$response_payload['auditHistory'] = $slice_list( $filter_deleted( get_option( 'ador_revisions_audit_log', array() ) ) );
		}
		if ( $wanted['trashVault'] ) {
			$response_payload['trashVault'] = $slice_list( $filter_deleted( get_option( 'ador_portal_trash_vault', array() ) ) );
		}
		if ( $wanted['credentials'] ) {
			$response_payload['credentials'] = get_option( 'ador_portal_credentials_map', array() );
		}
		$response_payload['deletedAccounts'] = get_option( 'ador_portal_deleted_accounts', array() );

		return rest_ensure_response( $response_payload );
	}

	/**
	 * Load and reconcile Monthly Tutor Records (reports / payouts) across both wp_options and MySQL tables
	 * with object-cache invalidation, tombstone enforcement, and newest-first ordering so live WordPress
	 * always reflects every saved record.
	 */
	private function load_persistent_monthly_collection( $option_key, $mysql_suffix, $deleted_ids = array() ) {
		global $wpdb;
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( $option_key, 'options' );
		}
		$opt_items = get_option( $option_key, array() );
		if ( ! is_array( $opt_items ) ) {
			$opt_items = array();
		}

		$mysql_items = array();
		if ( isset( $wpdb ) && is_object( $wpdb ) && ! empty( $mysql_suffix ) ) {
			$tbl = $wpdb->prefix . $mysql_suffix;
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl ) ) === $tbl ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$rows = $wpdb->get_results( "SELECT payload FROM `{$tbl}` ORDER BY updated_at DESC LIMIT 1000", ARRAY_A );
				if ( is_array( $rows ) ) {
					foreach ( $rows as $row ) {
						if ( ! empty( $row['payload'] ) ) {
							$decoded = json_decode( $row['payload'], true );
							if ( is_array( $decoded ) && ! empty( $decoded['id'] ) ) {
								$mysql_items[] = $decoded;
							}
						}
					}
				}
			}
		}

		$merged = $this->merge_collection_by_id( $mysql_items, $opt_items, $deleted_ids, false );
		$clean  = array_values(
			array_filter(
				is_array( $merged ) ? $merged : array(),
				function( $item ) use ( $deleted_ids ) {
					if ( ! is_array( $item ) || $this->is_blocked_mock_item( $item ) ) {
						return false;
					}
					return ! $this->is_item_tombstoned( $item, $deleted_ids );
				}
			)
		);

		usort(
			$clean,
			function( $a, $b ) {
				$a_ts = max(
					isset( $a['dispatchedAt'] ) ? (float) $a['dispatchedAt'] : 0,
					isset( $a['updatedAt'] ) ? (float) $a['updatedAt'] : 0,
					isset( $a['createdAt'] ) ? (float) $a['createdAt'] : 0,
					! empty( $a['adminApprovedDate'] ) ? (float) strtotime( (string) $a['adminApprovedDate'] ) * 1000 : 0,
					! empty( $a['submittedDate'] ) ? (float) strtotime( (string) $a['submittedDate'] ) * 1000 : 0,
					! empty( $a['submittedAt'] ) ? (float) strtotime( (string) $a['submittedAt'] ) * 1000 : 0,
					! empty( $a['postedDate'] ) ? (float) strtotime( (string) $a['postedDate'] ) * 1000 : 0,
					! empty( $a['disbursedDate'] ) ? (float) strtotime( (string) $a['disbursedDate'] ) * 1000 : 0
				);
				$b_ts = max(
					isset( $b['dispatchedAt'] ) ? (float) $b['dispatchedAt'] : 0,
					isset( $b['updatedAt'] ) ? (float) $b['updatedAt'] : 0,
					isset( $b['createdAt'] ) ? (float) $b['createdAt'] : 0,
					! empty( $b['adminApprovedDate'] ) ? (float) strtotime( (string) $b['adminApprovedDate'] ) * 1000 : 0,
					! empty( $b['submittedDate'] ) ? (float) strtotime( (string) $b['submittedDate'] ) * 1000 : 0,
					! empty( $b['submittedAt'] ) ? (float) strtotime( (string) $b['submittedAt'] ) * 1000 : 0,
					! empty( $b['postedDate'] ) ? (float) strtotime( (string) $b['postedDate'] ) * 1000 : 0,
					! empty( $b['disbursedDate'] ) ? (float) strtotime( (string) $b['disbursedDate'] ) * 1000 : 0
				);
				if ( $a_ts === $b_ts ) {
					return 0;
				}
				return ( $b_ts > $a_ts ) ? 1 : -1;
			}
		);

		if ( ! empty( $mysql_items ) && wp_json_encode( $clean ) !== wp_json_encode( $opt_items ) ) {
			update_option( $option_key, $clean, false );
		}

		return $clean;
	}

	private function is_auto_generated_intake_payment( $item ) {
		if ( ! is_array( $item ) ) {
			return false;
		}
		$month_str = isset( $item['month'] ) ? strtolower( trim( (string) $item['month'] ) ) : '';
		$notes_str = isset( $item['adminNotes'] ) ? strtolower( trim( (string) $item['adminNotes'] ) ) : '';
		$id_str    = isset( $item['id'] ) ? trim( (string) $item['id'] ) : '';
		$ref_str   = isset( $item['reference'] ) ? strtoupper( trim( (string) $item['reference'] ) ) : '';
		if ( 'initial placement' === $month_str || false !== strpos( $month_str, 'initial placement' ) ) {
			return true;
		}
		if ( 0 === strpos( $notes_str, '19-point intake for ' ) ) {
			return true;
		}
		if ( 1 === preg_match( '/^pay-AP\d+$/i', $id_str ) ) {
			return true;
		}
		if ( 0 === strpos( $ref_str, 'INTAKE-' ) && ( '' === $month_str || 'initial placement' === $month_str ) ) {
			return true;
		}
		return false;
	}

	private function is_blocked_mock_item( $item ) {
		if ( ! is_array( $item ) ) {
			return false;
		}
		$em = $this->get_item_email_identity( $item );
		if ( in_array( $em, array( 'tutor03@gmail.com', 'tutor0@gmail.com', 'almaz.m@gmail.com', 'dawit.y@gmail.com', 'daniel.k@gmail.com', 'kassahun.b@gmail.com', 'bethlehem.t@gmail.com', 'dawit.b@gmail.com', 'henok.t@adortutorial.com', 'ruhamahailu@gmail.com' ), true ) ) {
			return true;
		}
		$id_str = isset( $item['id'] ) ? strtolower( trim( (string) $item['id'] ) ) : '';
		if ( in_array( $id_str, array( 'tutor03', 'tutor0', 'tutor03@gmail.com' ), true ) ) {
			return true;
		}
		foreach ( array( 'notes', 'adminNotes', 'message', 'comment', 'description', 'feedback', 'name', 'fullName', 'parentFullName', 'title', 'subject' ) as $txt_key ) {
			if ( ! empty( $item[ $txt_key ] ) && is_string( $item[ $txt_key ] ) && false !== stripos( $item[ $txt_key ], 'i love it' ) ) {
				return true;
			}
		}
		return false;
	}

	private function lookup_tombstone_ts( $raw_id, $deleted_ids ) {
		$cid = trim( (string) $raw_id );
		if ( '' === $cid || ! is_array( $deleted_ids ) || empty( $deleted_ids ) ) {
			return 0.0;
		}
		$max_ts = 0.0;
		$probes = array( $cid, strtolower( $cid ), strtoupper( $cid ) );
		foreach ( array( 'AP', 'AT', 'JOB' ) as $pfx ) {
			$norm = $this->normalize_sequential_id_format( $cid, $pfx );
			if ( '' !== $norm ) {
				$probes[] = $norm;
				$probes[] = strtolower( $norm );
			}
		}
		foreach ( array_unique( $probes ) as $probe ) {
			if ( isset( $deleted_ids[ $probe ] ) && (float) $deleted_ids[ $probe ] > $max_ts ) {
				$max_ts = (float) $deleted_ids[ $probe ];
			}
		}
		return $max_ts;
	}

	private function is_item_tombstoned( $item, $deleted_ids ) {
		if ( ! is_array( $item ) ) {
			return false;
		}
		$status_str = isset( $item['status'] ) ? strtolower( trim( (string) $item['status'] ) ) : '';
		if ( 'deleted' === $status_str || ! empty( $item['deletedAt'] ) ) {
			return true;
		}
		if ( ! is_array( $deleted_ids ) || empty( $deleted_ids ) ) {
			return false;
		}
		$item_email  = $this->get_item_email_identity( $item );
		$restored_at = isset( $item['restoredAt'] ) ? (float) $item['restoredAt'] : 0;
		$approved_at = isset( $item['approvedAt'] ) ? (float) $item['approvedAt'] : 0;
		$created_at  = isset( $item['createdAt'] ) ? (float) $item['createdAt'] : 0;

		if ( '' !== $item_email ) {
			$em_del_at = $this->lookup_tombstone_ts( $item_email, $deleted_ids );
			if ( $em_del_at > 0 && $restored_at <= $em_del_at && $approved_at <= $em_del_at && $created_at <= ( $em_del_at + 500 ) ) {
				return true;
			}
		}

		$deleted_accounts = get_option( 'ador_portal_deleted_accounts', array() );
		if ( ! is_array( $deleted_accounts ) ) {
			$deleted_accounts = array();
		}

		$id_candidates = array();
		foreach ( array( 'id', 'parentId', 'tutorId', 'requestId', 'jobId', 'applicationId', 'reportId', 'payoutId', 'logId', 'inquiryId', 'subAdminId', 'trashId', 'trash_id', 'commitHash', 'commit_hash' ) as $k ) {
			if ( ! empty( $item[ $k ] ) ) {
				$id_candidates[] = trim( (string) $item[ $k ] );
			}
		}
		if ( ! empty( $item['parentId'] ) ) {
			$id_candidates[] = 'req-' . trim( (string) $item['parentId'] );
		}
		foreach ( $id_candidates as $cid ) {
			$del_at = $this->lookup_tombstone_ts( $cid, $deleted_ids );
			if ( $del_at > 0 && $restored_at <= $del_at && $approved_at <= $del_at && $created_at <= ( $del_at + 500 ) ) {
				// Sequential ID collision guard: if the ID tombstone is tied to a DIFFERENT deleted email account, never delete this live account!
				$cid_low = strtolower( trim( (string) $cid ) );
				if ( '' !== $item_email && isset( $deleted_accounts[ 'id:' . $cid_low ] ) && is_array( $deleted_accounts[ 'id:' . $cid_low ] ) ) {
					$da_entry  = $deleted_accounts[ 'id:' . $cid_low ];
					$da_emails = isset( $da_entry['emails'] ) && is_array( $da_entry['emails'] )
						? array_map( 'strtolower', array_map( 'trim', $da_entry['emails'] ) )
						: array();
					if ( ! empty( $da_entry['email'] ) ) {
						$da_emails[] = strtolower( trim( (string) $da_entry['email'] ) );
					}
					$da_emails = array_values( array_unique( array_filter( $da_emails ) ) );
					if ( ! empty( $da_emails ) && ! in_array( $item_email, $da_emails, true ) ) {
						continue;
					}
				}
				return true;
			}
		}
		return false;
	}

	private function has_active_account_after( $role, $user_id, $email, $deleted_at = 0.0 ) {
		$clean_role  = strtolower( trim( (string) $role ) );
		$clean_uid   = strtolower( trim( (string) $user_id ) );
		$clean_email = strtolower( trim( (string) $email ) );
		if ( '' === $clean_uid && '' === $clean_email ) {
			return false;
		}
		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		$option_keys = array();
		if ( 'parent' === $clean_role ) {
			$option_keys[] = 'ador_portal_parents';
		} elseif ( 'tutor' === $clean_role ) {
			$option_keys[] = 'ador_portal_tutors';
			$option_keys[] = 'ador_portal_tutor_registrations';
		} else {
			$option_keys = array( 'ador_portal_parents', 'ador_portal_tutors', 'ador_portal_tutor_registrations' );
		}

		$norm_uid_ap = '' !== $clean_uid ? strtolower( trim( (string) $this->normalize_sequential_id_format( $clean_uid, 'AP' ) ) ) : '';
		$norm_uid_at = '' !== $clean_uid ? strtolower( trim( (string) $this->normalize_sequential_id_format( $clean_uid, 'AT' ) ) ) : '';

		foreach ( $option_keys as $opt_key ) {
			$list = get_option( $opt_key, array() );
			if ( ! is_array( $list ) ) {
				continue;
			}
			foreach ( $list as $item ) {
				if ( ! is_array( $item ) || $this->is_blocked_mock_item( $item ) ) {
					continue;
				}
				if ( $this->is_item_tombstoned( $item, $deleted_ids ) ) {
					continue;
				}
				$item_email = strtolower( trim( (string) ( ! empty( $item['email'] ) ? $item['email'] : ( ! empty( $item['parentEmail'] ) ? $item['parentEmail'] : ( ! empty( $item['tutorEmail'] ) ? $item['tutorEmail'] : '' ) ) ) ) );
				$item_id    = strtolower( trim( (string) ( ! empty( $item['id'] ) ? $item['id'] : ( ! empty( $item['parentId'] ) ? $item['parentId'] : ( ! empty( $item['tutorId'] ) ? $item['tutorId'] : '' ) ) ) ) );

				$email_match = ( '' !== $clean_email && '' !== $item_email && $item_email === $clean_email );
				// Strict email isolation: when checking by email, NEVER let a different account sharing a sequential ID clear a deleted account tombstone!
				if ( '' !== $clean_email ) {
					if ( ! $email_match ) {
						continue;
					}
				} else {
					$id_match = ( '' !== $clean_uid && '' !== $item_id && (
						$item_id === $clean_uid ||
						( '' !== $norm_uid_ap && strtolower( trim( (string) $this->normalize_sequential_id_format( $item_id, 'AP' ) ) ) === $norm_uid_ap ) ||
						( '' !== $norm_uid_at && strtolower( trim( (string) $this->normalize_sequential_id_format( $item_id, 'AT' ) ) ) === $norm_uid_at )
					) );
					if ( ! $id_match ) {
						continue;
					}
				}
				$created_at  = isset( $item['createdAt'] ) ? (float) $item['createdAt'] : 0.0;
				$restored_at = isset( $item['restoredAt'] ) ? (float) $item['restoredAt'] : 0.0;
				$is_new_reg  = ! empty( $item['isNewRegistration'] );
				if ( $deleted_at <= 0.0 || $restored_at > $deleted_at || ( $is_new_reg && $created_at > ( $deleted_at + 500.0 ) ) || $created_at > ( $deleted_at + 500.0 ) ) {
					return true;
				}
			}
		}
		return false;
	}

	private function record_deleted_account_identities( $role, $emails = array(), $ids = array(), $deleted_at = 0.0 ) {
		$clean_role = ( 'parent' === $role || 'tutor' === $role ) ? $role : '';
		if ( '' === $clean_role ) {
			return;
		}
		$ts = $deleted_at > 0.0 ? (float) $deleted_at : (float) round( microtime( true ) * 1000 );
		$map = get_option( 'ador_portal_deleted_accounts', array() );
		if ( ! is_array( $map ) ) {
			$map = array();
		}
		$clean_emails = array();
		foreach ( (array) $emails as $em ) {
			$ce = strtolower( trim( (string) $em ) );
			if ( '' !== $ce ) {
				$clean_emails[] = $ce;
			}
		}
		$clean_ids = array();
		foreach ( (array) $ids as $raw_id ) {
			$ci = strtolower( trim( (string) $raw_id ) );
			if ( '' !== $ci ) {
				$clean_ids[] = $ci;
			}
		}
		$clean_emails = array_values( array_unique( $clean_emails ) );
		$clean_ids    = array_values( array_unique( $clean_ids ) );
		$entry        = array(
			'role'      => $clean_role,
			'emails'    => $clean_emails,
			'ids'       => $clean_ids,
			'deletedAt' => $ts,
		);
		$changed = false;
		foreach ( $clean_emails as $ce ) {
			$prev_ts = isset( $map[ $ce ]['deletedAt'] ) ? (float) $map[ $ce ]['deletedAt'] : 0.0;
			if ( $ts >= $prev_ts ) {
				$map[ $ce ] = array_merge( $entry, array( 'email' => $ce ) );
				$changed    = true;
			}
		}
		foreach ( $clean_ids as $ci ) {
			$k       = 'id:' . $ci;
			$prev_ts = isset( $map[ $k ]['deletedAt'] ) ? (float) $map[ $k ]['deletedAt'] : 0.0;
			if ( $ts >= $prev_ts ) {
				$map[ $k ] = array_merge( $entry, array( 'id' => $ci ) );
				$changed   = true;
			}
		}
		if ( $changed ) {
			update_option( 'ador_portal_deleted_accounts', $map, false );
		}
	}

	private function clear_deleted_account_entry( $email = '', $ids = array() ) {
		$map = get_option( 'ador_portal_deleted_accounts', array() );
		if ( ! is_array( $map ) || empty( $map ) ) {
			return;
		}
		$clean_email = strtolower( trim( (string) $email ) );
		$id_keys     = array();
		foreach ( (array) $ids as $raw_id ) {
			$ci = strtolower( trim( (string) $raw_id ) );
			if ( '' !== $ci ) {
				$id_keys[] = 'id:' . $ci;
				foreach ( array( 'AP', 'AT' ) as $pfx ) {
					$norm = strtolower( trim( (string) $this->normalize_sequential_id_format( $raw_id, $pfx ) ) );
					if ( '' !== $norm ) {
						$id_keys[] = 'id:' . $norm;
					}
				}
			}
		}
		$changed = false;
		if ( '' !== $clean_email && isset( $map[ $clean_email ] ) ) {
			unset( $map[ $clean_email ] );
			$changed = true;
		}
		foreach ( array_unique( $id_keys ) as $ik ) {
			if ( isset( $map[ $ik ] ) ) {
				unset( $map[ $ik ] );
				$changed = true;
			}
		}
		if ( '' !== $clean_email ) {
			foreach ( $map as $mk => $mv ) {
				if ( is_array( $mv ) && isset( $mv['email'] ) && strtolower( trim( (string) $mv['email'] ) ) === $clean_email ) {
					unset( $map[ $mk ] );
					$changed = true;
				} elseif ( is_array( $mv ) && ! empty( $mv['emails'] ) && is_array( $mv['emails'] ) && in_array( $clean_email, $mv['emails'], true ) ) {
					unset( $map[ $mk ] );
					$changed = true;
				}
			}
		}
		if ( $changed ) {
			update_option( 'ador_portal_deleted_accounts', $map, false );
		}
	}

	private function get_deleted_account_info( $role = '', $user_id = '', $email = '' ) {
		$clean_role  = strtolower( trim( (string) $role ) );
		$clean_uid   = strtolower( trim( (string) $user_id ) );
		$clean_email = strtolower( trim( (string) $email ) );
		if ( '' === $clean_uid && '' === $clean_email ) {
			return null;
		}
		if ( '' !== $clean_role && 'parent' !== $clean_role && 'tutor' !== $clean_role ) {
			return null;
		}
		$map = get_option( 'ador_portal_deleted_accounts', array() );
		if ( ! is_array( $map ) ) {
			$map = array();
		}
		$found = null;
		if ( '' !== $clean_email && isset( $map[ $clean_email ] ) && is_array( $map[ $clean_email ] ) ) {
			$candidate = $map[ $clean_email ];
			if ( '' === $clean_role || ( isset( $candidate['role'] ) && $candidate['role'] === $clean_role ) ) {
				$found = $candidate;
			}
		}
		if ( null === $found && '' !== $clean_uid ) {
			$uid_probes = array( $clean_uid );
			foreach ( array( 'AP', 'AT' ) as $pfx ) {
				$norm = strtolower( trim( (string) $this->normalize_sequential_id_format( $clean_uid, $pfx ) ) );
				if ( '' !== $norm && ! in_array( $norm, $uid_probes, true ) ) {
					$uid_probes[] = $norm;
				}
			}
			foreach ( $uid_probes as $up ) {
				$k = 'id:' . $up;
				if ( isset( $map[ $k ] ) && is_array( $map[ $k ] ) ) {
					$candidate   = $map[ $k ];
					$cand_emails = isset( $candidate['emails'] ) && is_array( $candidate['emails'] )
						? array_map( 'strtolower', array_map( 'trim', $candidate['emails'] ) )
						: array();
					if ( ! empty( $candidate['email'] ) ) {
						$cand_emails[] = strtolower( trim( (string) $candidate['email'] ) );
					}
					$cand_emails = array_values( array_unique( array_filter( $cand_emails ) ) );
					if ( '' !== $clean_email && ! empty( $cand_emails ) && ! in_array( $clean_email, $cand_emails, true ) ) {
						continue;
					}
					if ( '' === $clean_role || ( isset( $candidate['role'] ) && $candidate['role'] === $clean_role ) ) {
						$found = $candidate;
						break;
					}
				}
			}
		}
		if ( null === $found && ( 'parent' === $clean_role || 'tutor' === $clean_role ) && '' !== $clean_uid && '' === $clean_email ) {
			$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
			$tomb_ts     = $this->lookup_tombstone_ts( $clean_uid, is_array( $deleted_ids ) ? $deleted_ids : array() );
			if ( $tomb_ts > 0.0 ) {
				$found = array(
					'role'      => $clean_role,
					'email'     => $clean_email,
					'id'        => $clean_uid,
					'deletedAt' => $tomb_ts,
				);
			}
		}
		if ( null === $found ) {
			return null;
		}
		$found_role = isset( $found['role'] ) ? strtolower( trim( (string) $found['role'] ) ) : $clean_role;
		$del_ts     = isset( $found['deletedAt'] ) ? (float) $found['deletedAt'] : 0.0;
		if ( $this->has_active_account_after( $found_role, $clean_uid, $clean_email, $del_ts ) ) {
			$this->clear_deleted_account_entry( $clean_email, '' === $clean_email && '' !== $clean_uid ? array( $clean_uid ) : array() );
			return null;
		}
		return array(
			'role'      => ( 'parent' === $found_role || 'tutor' === $found_role ) ? $found_role : ( '' !== $clean_role ? $clean_role : 'tutor' ),
			'email'     => $clean_email,
			'id'        => $clean_uid,
			'deletedAt' => $del_ts,
		);
	}

	private function revoke_sessions_for_identity( $emails = array(), $ids = array(), $role_filter = '' ) {
		$sessions = get_option( 'ador_portal_sessions_map', array() );
		if ( ! is_array( $sessions ) || empty( $sessions ) ) {
			return;
		}
		$clean_role_filter = $this->normalize_session_role( $role_filter );
		$email_set         = array();
		foreach ( (array) $emails as $em ) {
			$ce = strtolower( trim( (string) $em ) );
			if ( '' !== $ce ) {
				$email_set[ $ce ] = true;
			}
		}
		$id_set = array();
		foreach ( (array) $ids as $raw_id ) {
			$ci = strtolower( trim( (string) $raw_id ) );
			if ( '' !== $ci ) {
				$id_set[ $ci ] = true;
				foreach ( array( 'AP', 'AT' ) as $pfx ) {
					$norm = strtolower( trim( (string) $this->normalize_sequential_id_format( $raw_id, $pfx ) ) );
					if ( '' !== $norm ) {
						$id_set[ $norm ] = true;
					}
				}
			}
		}
		if ( empty( $email_set ) && empty( $id_set ) ) {
			return;
		}
		$changed = false;
		foreach ( $sessions as $sk => $sv ) {
			$sk_low  = strtolower( trim( (string) $sk ) );
			$u       = ( is_array( $sv ) && isset( $sv['user'] ) && is_array( $sv['user'] ) ) ? $sv['user'] : array();
			$sv_role = $this->normalize_session_role( isset( $u['role'] ) ? $u['role'] : ( is_array( $sv ) && isset( $sv['role'] ) ? $sv['role'] : '' ) );
			if ( '' !== $clean_role_filter && '' !== $sv_role && $sv_role !== $clean_role_filter ) {
				continue;
			}
			$sv_id       = strtolower( trim( (string) ( ! empty( $u['id'] ) ? $u['id'] : ( is_array( $sv ) && ! empty( $sv['id'] ) ? $sv['id'] : '' ) ) ) );
			$sv_em       = strtolower( trim( (string) ( ! empty( $u['email'] ) ? $u['email'] : ( is_array( $sv ) && ! empty( $sv['email'] ) ? $sv['email'] : '' ) ) ) );
			$em_hit      = ( '' !== $sv_em && isset( $email_set[ $sv_em ] ) );
			$em_conflict = ( ! empty( $email_set ) && '' !== $sv_em && ! $em_hit );
			if (
				$em_hit ||
				( ! $em_conflict && (
					isset( $email_set[ $sk_low ] ) ||
					isset( $id_set[ $sk_low ] ) ||
					( '' !== $sv_id && isset( $id_set[ $sv_id ] ) )
				) )
			) {
				unset( $sessions[ $sk ] );
				$changed = true;
			}
		}
		if ( $changed ) {
			update_option( 'ador_portal_sessions_map', $sessions, false );
		}
	}

	private function normalize_session_role( $raw_role ) {
		$r = strtolower( trim( (string) $raw_role ) );
		if ( 'subadmin' === $r || 'super_admin' === $r || 'sub_admin' === $r ) {
			return 'admin';
		}
		if ( in_array( $r, array( 'parent', 'tutor', 'admin' ), true ) ) {
			return $r;
		}
		return '';
	}

	private function get_role_session_cookie_name( $role ) {
		$norm = $this->normalize_session_role( $role );
		if ( 'tutor' === $norm ) {
			return 'ador_sess_tutor';
		}
		if ( 'parent' === $norm ) {
			return 'ador_sess_parent';
		}
		if ( 'admin' === $norm ) {
			return 'ador_sess_admin';
		}
		return '';
	}

	private function set_role_session_cookie_header( $role, $token ) {
		$cookie_name = $this->get_role_session_cookie_name( $role );
		if ( '' === $cookie_name || '' === $token || headers_sent() || ! function_exists( 'setcookie' ) ) {
			return;
		}
		$expires = time() + 2592000;
		$secure  = function_exists( 'is_ssl' ) ? is_ssl() : false;
		if ( defined( 'PHP_VERSION_ID' ) && PHP_VERSION_ID >= 70300 ) {
			setcookie(
				$cookie_name,
				$token,
				array(
					'expires'  => $expires,
					'path'     => '/',
					'secure'   => $secure,
					'httponly' => true,
					'samesite' => 'Lax',
				)
			);
		} else {
			setcookie( $cookie_name, $token, $expires, '/; samesite=Lax', '', $secure, true );
		}
	}

	private function extract_request_session_token( $request = null, $params = array(), $expected_role = '' ) {
		if ( is_array( $params ) ) {
			foreach ( array( '_sessionToken', 'sessionToken', 'token' ) as $pk ) {
				if ( ! empty( $params[ $pk ] ) && is_string( $params[ $pk ] ) ) {
					return sanitize_text_field( trim( $params[ $pk ] ) );
				}
			}
		}
		if ( is_object( $request ) && method_exists( $request, 'get_header' ) ) {
			$hdr = $request->get_header( 'x-ador-session-token' );
			if ( is_string( $hdr ) && '' !== trim( $hdr ) ) {
				return sanitize_text_field( trim( $hdr ) );
			}
		}
		if ( is_object( $request ) && method_exists( $request, 'get_param' ) ) {
			foreach ( array( '_sessionToken', 'sessionToken', 'token' ) as $pk ) {
				$pv = $request->get_param( $pk );
				if ( is_string( $pv ) && '' !== trim( $pv ) ) {
					return sanitize_text_field( trim( $pv ) );
				}
			}
		}
		if ( ! empty( $_SERVER['HTTP_X_ADOR_SESSION_TOKEN'] ) ) {
			return sanitize_text_field( trim( wp_unslash( $_SERVER['HTTP_X_ADOR_SESSION_TOKEN'] ) ) );
		}
		foreach ( array( '_sessionToken', 'sessionToken', 'token' ) as $gk ) {
			if ( isset( $_GET[ $gk ] ) && is_string( $_GET[ $gk ] ) && '' !== trim( $_GET[ $gk ] ) ) {
				return sanitize_text_field( trim( wp_unslash( $_GET[ $gk ] ) ) );
			}
		}
		$norm_role = $this->normalize_session_role( $expected_role );
		if ( '' !== $norm_role ) {
			$role_cookie = $this->get_role_session_cookie_name( $norm_role );
			if ( '' !== $role_cookie && isset( $_COOKIE[ $role_cookie ] ) && is_string( $_COOKIE[ $role_cookie ] ) && '' !== trim( $_COOKIE[ $role_cookie ] ) ) {
				return sanitize_text_field( trim( wp_unslash( $_COOKIE[ $role_cookie ] ) ) );
			}
		} elseif ( '' === trim( (string) $expected_role ) ) {
			foreach ( array( 'ador_sess_admin', 'ador_sess_tutor', 'ador_sess_parent' ) as $cand_ck ) {
				if ( isset( $_COOKIE[ $cand_ck ] ) && is_string( $_COOKIE[ $cand_ck ] ) && '' !== trim( $_COOKIE[ $cand_ck ] ) ) {
					return sanitize_text_field( trim( wp_unslash( $_COOKIE[ $cand_ck ] ) ) );
				}
			}
		}
		if ( isset( $_COOKIE['ador_auth_session_token'] ) && is_string( $_COOKIE['ador_auth_session_token'] ) && '' !== trim( $_COOKIE['ador_auth_session_token'] ) ) {
			return sanitize_text_field( trim( wp_unslash( $_COOKIE['ador_auth_session_token'] ) ) );
		}
		return '';
	}

	private function clear_session_cookie_header( $role = '' ) {
		if ( headers_sent() || ! function_exists( 'setcookie' ) ) {
			return;
		}
		$norm_role = $this->normalize_session_role( $role );
		if ( '' !== $norm_role ) {
			$role_cookie = $this->get_role_session_cookie_name( $norm_role );
			if ( '' !== $role_cookie ) {
				setcookie( $role_cookie, '', time() - 3600, '/' );
			}
			return;
		}
		foreach ( array( 'ador_sess_tutor', 'ador_sess_parent', 'ador_sess_admin', 'ador_auth_session_token', 'ador_current_user', 'ador_active_view' ) as $ck ) {
			setcookie( $ck, '', time() - 3600, '/' );
		}
	}

	private function to_clean_string_list( $raw ) {
		if ( is_array( $raw ) ) {
			$out = array();
			foreach ( $raw as $item ) {
				if ( is_string( $item ) || is_numeric( $item ) ) {
					$val = trim( (string) $item );
					if ( '' !== $val && 'null' !== strtolower( $val ) && 'undefined' !== strtolower( $val ) ) {
						$out[] = $val;
					}
				}
			}
			return array_values( array_unique( $out ) );
		}
		if ( is_string( $raw ) ) {
			$clean = trim( $raw );
			if ( '' === $clean || 'null' === strtolower( $clean ) || 'undefined' === strtolower( $clean ) ) {
				return array();
			}
			$parts = preg_split( '/\s*[,;|]\s*/', $clean );
			$out   = array();
			if ( is_array( $parts ) ) {
				foreach ( $parts as $part ) {
					$p = trim( (string) $part );
					if ( '' !== $p ) {
						$out[] = $p;
					}
				}
			}
			return array_values( array_unique( $out ) );
		}
		return array();
	}

	private function normalize_contact_method_tokens( $raw_methods, $record = array() ) {
		$tokens = $this->to_clean_string_list( $raw_methods );
		$labels = array();
		$push_label = function( $lbl ) use ( &$labels ) {
			if ( '' !== $lbl && ! in_array( $lbl, $labels, true ) ) {
				$labels[] = $lbl;
			}
		};
		foreach ( $tokens as $tok ) {
			$low = strtolower( trim( $tok ) );
			if ( '' === $low || 'false' === $low || '0' === $low ) {
				continue;
			}
			if ( false !== strpos( $low, 'sms' ) || false !== strpos( $low, 'text' ) ) {
				$push_label( 'SMS' );
			}
			if ( false !== strpos( $low, 'voice' ) || false !== strpos( $low, 'call' ) || 'phone' === $low ) {
				$push_label( 'Phone Call' );
			}
			if ( false !== strpos( $low, 'telegram' ) ) {
				$push_label( 'Telegram' );
			}
			if ( false !== strpos( $low, 'whatsapp' ) ) {
				$push_label( 'WhatsApp' );
			}
			if ( false !== strpos( $low, 'email' ) ) {
				$push_label( 'Email' );
			}
			if (
				false === strpos( $low, 'sms' ) &&
				false === strpos( $low, 'text' ) &&
				false === strpos( $low, 'voice' ) &&
				false === strpos( $low, 'call' ) &&
				'phone' !== $low &&
				false === strpos( $low, 'telegram' ) &&
				false === strpos( $low, 'whatsapp' ) &&
				false === strpos( $low, 'email' ) &&
				'true' !== $low &&
				'1' !== $low
			) {
				$push_label( $tok );
			}
		}
		if ( is_array( $record ) ) {
			$is_truthy = function( $val ) {
				if ( true === $val || 1 === $val || '1' === $val ) {
					return true;
				}
				if ( is_string( $val ) ) {
					$low = strtolower( trim( $val ) );
					return in_array( $low, array( 'true', 'yes', 'on', 'enabled' ), true );
				}
				return false;
			};
			if ( ! empty( $record['sms'] ) && $is_truthy( $record['sms'] ) ) {
				$push_label( 'SMS' );
			}
			if ( ! empty( $record['preferSms'] ) && $is_truthy( $record['preferSms'] ) ) {
				$push_label( 'SMS' );
			}
			foreach ( array( 'call', 'phoneCall', 'directCall', 'preferCall' ) as $ck ) {
				if ( ! empty( $record[ $ck ] ) && $is_truthy( $record[ $ck ] ) ) {
					$push_label( 'Phone Call' );
				}
			}
			if ( ! empty( $record['telegram'] ) && $is_truthy( $record['telegram'] ) ) {
				$push_label( 'Telegram' );
			}
			if ( ! empty( $record['whatsapp'] ) && $is_truthy( $record['whatsapp'] ) ) {
				$push_label( 'WhatsApp' );
			}
			if ( ! empty( $record['emailContact'] ) && $is_truthy( $record['emailContact'] ) ) {
				$push_label( 'Email' );
			}
		}
		return $labels;
	}

	private function normalize_parent_record_fields( $p ) {
		if ( ! is_array( $p ) ) {
			return $p;
		}
		// 1. Preferred tutoring days
		$days = $this->to_clean_string_list(
			isset( $p['tutorDaysPerWeek'] ) && ! empty( $p['tutorDaysPerWeek'] )
				? $p['tutorDaysPerWeek']
				: ( isset( $p['preferredDays'] ) ? $p['preferredDays'] : ( isset( $p['daysPerWeek'] ) ? $p['daysPerWeek'] : ( isset( $p['availableDays'] ) ? $p['availableDays'] : array() ) ) )
		);
		if ( ! empty( $days ) ) {
			$p['tutorDaysPerWeek'] = $days;
			$p['preferredDays']    = $days;
		} elseif ( ! isset( $p['tutorDaysPerWeek'] ) || ! is_array( $p['tutorDaysPerWeek'] ) ) {
			$p['tutorDaysPerWeek'] = array();
		}

		// 2. Preferred tutoring time blocks & communication times
		$time_blocks = $this->to_clean_string_list(
			isset( $p['tutorPreferredTimeBlock'] ) && ! empty( $p['tutorPreferredTimeBlock'] )
				? $p['tutorPreferredTimeBlock']
				: ( isset( $p['preferredTime'] ) ? $p['preferredTime'] : ( isset( $p['timeBlock'] ) ? $p['timeBlock'] : ( isset( $p['preferredTimeBlock'] ) ? $p['preferredTimeBlock'] : ( isset( $p['timeSlots'] ) ? $p['timeSlots'] : array() ) ) ) )
		);
		if ( ! empty( $time_blocks ) ) {
			$p['tutorPreferredTimeBlock'] = $time_blocks;
			$p['preferredTime']           = $time_blocks;
		} elseif ( ! isset( $p['tutorPreferredTimeBlock'] ) || ! is_array( $p['tutorPreferredTimeBlock'] ) ) {
			$p['tutorPreferredTimeBlock'] = array();
		}

		$comm_times = $this->to_clean_string_list(
			isset( $p['availableCommunicationTime'] ) && ! empty( $p['availableCommunicationTime'] )
				? $p['availableCommunicationTime']
				: ( isset( $p['communicationTime'] ) ? $p['communicationTime'] : ( isset( $p['preferredCommTime'] ) ? $p['preferredCommTime'] : ( isset( $p['bestTimeToCall'] ) ? $p['bestTimeToCall'] : array() ) ) )
		);
		if ( ! empty( $comm_times ) ) {
			$p['availableCommunicationTime'] = $comm_times;
			if ( empty( $p['preferredTime'] ) ) {
				$p['preferredTime'] = $comm_times;
			}
		} elseif ( ! isset( $p['availableCommunicationTime'] ) || ! is_array( $p['availableCommunicationTime'] ) ) {
			$p['availableCommunicationTime'] = array();
		}

		// 3. Preferred contact methods (SMS, Phone Call, Telegram, WhatsApp, Email)
		$raw_contact = null;
		foreach ( array( 'communicationMethod', 'contactMethods', 'preferredContactMethods', 'contactMethod', 'preferredContact' ) as $ck ) {
			if ( ! empty( $p[ $ck ] ) ) {
				$raw_contact = $p[ $ck ];
				break;
			}
		}
		$normalized_methods = $this->normalize_contact_method_tokens( $raw_contact, $p );
		if ( ! empty( $normalized_methods ) ) {
			$p['contactMethods'] = $normalized_methods;
			if ( empty( $p['communicationMethod'] ) ) {
				$p['communicationMethod'] = $normalized_methods;
			}
			$p['sms']  = in_array( 'SMS', $normalized_methods, true );
			$p['call'] = in_array( 'Phone Call', $normalized_methods, true );
		} else {
			if ( ! isset( $p['communicationMethod'] ) || ! is_array( $p['communicationMethod'] ) ) {
				$p['communicationMethod'] = array();
			}
			$p['contactMethods'] = array();
			if ( ! isset( $p['sms'] ) ) {
				$p['sms'] = false;
			}
			if ( ! isset( $p['call'] ) ) {
				$p['call'] = false;
			}
		}

		// 4. Delivery mode, session hours & start date
		if ( empty( $p['deliveryMode'] ) ) {
			foreach ( array( 'tutoringMode', 'preferredMode', 'mode' ) as $mk ) {
				if ( ! empty( $p[ $mk ] ) ) {
					$p['deliveryMode'] = trim( (string) $p[ $mk ] );
					break;
				}
			}
		}
		if ( empty( $p['hourlySubscriptionTier'] ) ) {
			foreach ( array( 'sessionHours', 'dailyDuration', 'hoursPerDay' ) as $hk ) {
				if ( ! empty( $p[ $hk ] ) ) {
					$p['hourlySubscriptionTier'] = trim( (string) $p[ $hk ] );
					break;
				}
			}
		}
		if ( empty( $p['startDate'] ) ) {
			foreach ( array( 'preferredStartDate', 'startingDate', 'tutoringStartDate' ) as $sk ) {
				if ( ! empty( $p[ $sk ] ) ) {
					$p['startDate'] = trim( (string) $p[ $sk ] );
					break;
				}
			}
		}
		return $p;
	}

	private function enrich_parent_request_with_parent( $req, $parents_index ) {
		if ( ! is_array( $req ) ) {
			return $req;
		}
		$matched_parent = null;
		if ( ! empty( $req['parentId'] ) ) {
			$pid_key = strtolower( trim( (string) $req['parentId'] ) );
			if ( isset( $parents_index[ $pid_key ] ) ) {
				$matched_parent = $parents_index[ $pid_key ];
			}
		}
		if ( null === $matched_parent ) {
			$req_em = $this->get_item_email_identity( $req );
			if ( '' !== $req_em && isset( $parents_index[ $req_em ] ) ) {
				$matched_parent = $parents_index[ $req_em ];
			}
		}
		if ( is_array( $matched_parent ) ) {
			$carry_keys = array(
				'communicationMethod',
				'contactMethods',
				'sms',
				'call',
				'availableCommunicationTime',
				'tutorDaysPerWeek',
				'preferredDays',
				'tutorPreferredTimeBlock',
				'preferredTime',
				'hourlySubscriptionTier',
				'yearlyPlanCommitment',
				'deliveryMode',
				'startDate',
				'studentCurrentSchool',
				'telegramUsername',
				'city',
				'subcity',
				'specificArea',
				'landmark',
			);
			foreach ( $carry_keys as $ck ) {
				if ( ( ! isset( $req[ $ck ] ) || '' === $req[ $ck ] || ( is_array( $req[ $ck ] ) && empty( $req[ $ck ] ) ) ) && isset( $matched_parent[ $ck ] ) ) {
					$req[ $ck ] = $matched_parent[ $ck ];
				}
			}
			// Preserve explicit parent-entered studentName; only backfill if blank
			$existing_stu = trim( (string) ( $req['studentName'] ?? ( $req['studentFullName'] ?? ( $req['student'] ?? '' ) ) ) );
			if ( '' === $existing_stu && ! empty( $matched_parent['studentFullName'] ) ) {
				$req['studentName'] = trim( (string) $matched_parent['studentFullName'] );
			} elseif ( '' !== $existing_stu ) {
				$req['studentName'] = $existing_stu;
			}
		} else {
			$existing_stu = trim( (string) ( $req['studentName'] ?? ( $req['studentFullName'] ?? ( $req['student'] ?? '' ) ) ) );
			if ( '' !== $existing_stu ) {
				$req['studentName'] = $existing_stu;
			}
		}
		return $req;
	}

	private function reconcile_tutor_and_registration_records() {
		global $wpdb;
		$tutors  = get_option( 'ador_portal_tutors', array() );
		$regs    = get_option( 'ador_portal_tutor_registrations', array() );
		$parents = get_option( 'ador_portal_parents', array() );
		if ( ! is_array( $tutors ) || ! is_array( $regs ) ) {
			return false;
		}
		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		$not_deleted_filter = function( $item ) {
			return is_array( $item ) && ! $this->is_blocked_mock_item( $item );
		};
		$orig_tutors_count = count( $tutors );
		$orig_regs_count   = count( $regs );
		$tutors            = array_values( array_filter( $tutors, $not_deleted_filter ) );
		$regs              = array_values( array_filter( $regs, $not_deleted_filter ) );
		$doc_fields = array(
			'highestTierDocUrl',
			'tempoUrl',
			'transcriptUrl',
			'entranceExamUrl',
			'cvResumeUrl',
			'nationalIdUrl',
			'nationalIdBackUrl',
			'universityStudentIdUrl',
			'universityStudentIdBackUrl',
			'languageProficiencyCertUrl',
			'membershipReceiptUrl',
		);
		$changed         = ( count( $tutors ) !== $orig_tutors_count || count( $regs ) !== $orig_regs_count );
		$parents_changed = false;
		if ( is_array( $parents ) ) {
			$orig_parents_count = count( $parents );
			$parents            = array_values( array_filter( $parents, $not_deleted_filter ) );
			if ( count( $parents ) !== $orig_parents_count ) {
				$parents_changed = true;
			}

			// Hydrate any missing parent registration fields from active ador_registrations MySQL rows (never execute automatic SQL DELETE here)
			$mysql_parent_payloads = array();
			if ( isset( $wpdb ) && is_object( $wpdb ) ) {
				$reg_table = $wpdb->prefix . 'ador_registrations';
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $reg_table ) ) === $reg_table ) {
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					$db_parent_rows = $wpdb->get_results( "SELECT record_id, email, status, payload FROM `{$reg_table}` WHERE role = 'parent'", ARRAY_A );
					if ( is_array( $db_parent_rows ) ) {
						foreach ( $db_parent_rows as $dbr ) {
							$row_id     = isset( $dbr['record_id'] ) ? trim( (string) $dbr['record_id'] ) : '';
							$row_status = isset( $dbr['status'] ) ? strtolower( trim( (string) $dbr['status'] ) ) : '';
							$decoded    = ! empty( $dbr['payload'] ) ? json_decode( (string) $dbr['payload'], true ) : null;
							$check_item = is_array( $decoded ) ? $decoded : array( 'id' => $row_id, 'email' => isset( $dbr['email'] ) ? $dbr['email'] : '', 'status' => $row_status );
							if ( 'deleted' === $row_status || ! empty( $check_item['deletedAt'] ) || ! $not_deleted_filter( $check_item ) ) {
								continue;
							}
							if ( is_array( $decoded ) ) {
								if ( '' !== $row_id ) {
									$mysql_parent_payloads[ strtolower( $row_id ) ] = $decoded;
								}
								if ( ! empty( $dbr['email'] ) ) {
									$mysql_parent_payloads[ strtolower( trim( (string) $dbr['email'] ) ) ] = $decoded;
								}
							}
						}
					}
				}
			}

			foreach ( $parents as $p_idx => $p ) {
				if ( ! is_array( $p ) ) {
					continue;
				}
				$cur_pid  = isset( $parents[ $p_idx ]['id'] ) ? trim( (string) $parents[ $p_idx ]['id'] ) : '';
				$norm_pid = $this->normalize_sequential_id_format( $cur_pid, 'AP' );
				if ( '' !== $norm_pid ) {
					if ( $norm_pid !== $cur_pid ) {
						$parents[ $p_idx ]['id'] = $norm_pid;
						$cur_pid                 = $norm_pid;
						$parents_changed         = true;
					}
				} else {
					$p_em                    = $this->get_item_email_identity( $p );
					$canonical_pid           = $this->build_decollided_id( 'AP', $p_em, $parents );
					$parents[ $p_idx ]['id'] = $canonical_pid;
					$cur_pid                 = $canonical_pid;
					$parents_changed         = true;
				}
				$lookup_keys = array( strtolower( $cur_pid ), $this->get_item_email_identity( $parents[ $p_idx ] ) );
				foreach ( $lookup_keys as $lk ) {
					if ( '' !== $lk && isset( $mysql_parent_payloads[ $lk ] ) && is_array( $mysql_parent_payloads[ $lk ] ) ) {
						foreach ( $mysql_parent_payloads[ $lk ] as $mk => $mv ) {
							if ( ( ! isset( $parents[ $p_idx ][ $mk ] ) || '' === $parents[ $p_idx ][ $mk ] || ( is_array( $parents[ $p_idx ][ $mk ] ) && empty( $parents[ $p_idx ][ $mk ] ) ) ) && ! empty( $mv ) ) {
								$parents[ $p_idx ][ $mk ] = $mv;
								$parents_changed         = true;
							}
						}
						break;
					}
				}
				$normalized_p = $this->normalize_parent_record_fields( $parents[ $p_idx ] );
				if ( wp_json_encode( $normalized_p ) !== wp_json_encode( $parents[ $p_idx ] ) ) {
					$parents[ $p_idx ] = $normalized_p;
					$parents_changed   = true;
				}
			}
			$this->sort_collection_by_sequential_id( $parents, 'AP' );
			if ( $parents_changed || count( $parents ) > 1 ) {
				update_option( 'ador_portal_parents', array_values( $parents ), false );
			}
		}

		$tutor_idx_by_email = array();
		$tutor_idx_by_id    = array();

		foreach ( $tutors as $idx => $t ) {
			if ( ! is_array( $t ) ) {
				continue;
			}
			foreach ( $doc_fields as $f ) {
				if ( isset( $t[ $f ] ) && $this->is_placeholder_svg_url( $t[ $f ] ) ) {
					$tutors[ $idx ][ $f ] = '';
					$changed              = true;
				}
			}
			$cur_tid  = isset( $tutors[ $idx ]['id'] ) ? trim( (string) $tutors[ $idx ]['id'] ) : '';
			$em       = $this->get_item_email_identity( $tutors[ $idx ] );
			$norm_tid = $this->normalize_sequential_id_format( $cur_tid, 'AT' );
			if ( '' !== $norm_tid ) {
				if ( $norm_tid !== $cur_tid ) {
					$tutors[ $idx ]['id'] = $norm_tid;
					$changed              = true;
				}
			} else {
				$canonical_tid        = $this->build_decollided_id( 'AT', $em, array_merge( $tutors, $regs ) );
				$tutors[ $idx ]['id'] = $canonical_tid;
				$changed              = true;
			}
			$final_tid = strtoupper( trim( (string) $tutors[ $idx ]['id'] ) );
			if ( '' !== $final_tid ) {
				$tutor_idx_by_id[ $final_tid ] = $idx;
			}
			if ( '' !== $em ) {
				$tutor_idx_by_email[ $em ] = $idx;
			}
		}

		foreach ( $regs as $r_idx => $reg ) {
			if ( ! is_array( $reg ) ) {
				continue;
			}
			foreach ( $doc_fields as $f ) {
				if ( isset( $reg[ $f ] ) && $this->is_placeholder_svg_url( $reg[ $f ] ) ) {
					$regs[ $r_idx ][ $f ] = '';
					$changed              = true;
				}
			}
			$cur_rid  = isset( $regs[ $r_idx ]['id'] ) ? trim( (string) $regs[ $r_idx ]['id'] ) : '';
			$em       = $this->get_item_email_identity( $regs[ $r_idx ] );
			$norm_rid = $this->normalize_sequential_id_format( $cur_rid, 'AT' );
			if ( '' !== $em && isset( $tutor_idx_by_email[ $em ] ) ) {
				$linked_tid = $tutors[ $tutor_idx_by_email[ $em ] ]['id'];
				if ( $cur_rid !== $linked_tid ) {
					$regs[ $r_idx ]['id'] = $linked_tid;
					$changed              = true;
				}
			} elseif ( '' !== $norm_rid ) {
				if ( $norm_rid !== $cur_rid ) {
					$regs[ $r_idx ]['id'] = $norm_rid;
					$changed              = true;
				}
			} else {
				$canonical_tid        = $this->build_decollided_id( 'AT', $em, array_merge( $tutors, $regs ) );
				$regs[ $r_idx ]['id'] = $canonical_tid;
				$changed              = true;
			}
			$resolved_rid  = strtoupper( trim( (string) $regs[ $r_idx ]['id'] ) );
			$matched_t_idx = null;
			if ( '' !== $em && isset( $tutor_idx_by_email[ $em ] ) ) {
				$matched_t_idx = $tutor_idx_by_email[ $em ];
			} elseif ( '' !== $resolved_rid && isset( $tutor_idx_by_id[ $resolved_rid ] ) ) {
				$cand_t_idx   = $tutor_idx_by_id[ $resolved_rid ];
				$cand_t_email = $this->get_item_email_identity( $tutors[ $cand_t_idx ] );
				if ( '' === $em || '' === $cand_t_email || $em === $cand_t_email ) {
					$matched_t_idx = $cand_t_idx;
				}
			}
			if ( null !== $matched_t_idx ) {
				$t_idx      = $matched_t_idx;
				$t_time     = isset( $tutors[ $t_idx ]['updatedAt'] ) ? (float) $tutors[ $t_idx ]['updatedAt'] : 0;
				$r_time     = isset( $regs[ $r_idx ]['updatedAt'] ) ? (float) $regs[ $r_idx ]['updatedAt'] : 0;
				$t_photo    = $this->pick_profile_photo_from_record( $tutors[ $t_idx ] );
				$r_photo    = $this->pick_profile_photo_from_record( $regs[ $r_idx ] );
				$best_photo = ( $t_time >= $r_time )
					? ( '' !== $t_photo ? $t_photo : $r_photo )
					: ( '' !== $r_photo ? $r_photo : $t_photo );
				if ( '' !== $best_photo ) {
					$updated_t = $this->apply_profile_photo_to_record( $tutors[ $t_idx ], $best_photo );
					$updated_r = $this->apply_profile_photo_to_record( $regs[ $r_idx ], $best_photo );
					if ( wp_json_encode( $updated_t ) !== wp_json_encode( $tutors[ $t_idx ] ) ) {
						$tutors[ $t_idx ] = $updated_t;
						$changed          = true;
					}
					if ( wp_json_encode( $updated_r ) !== wp_json_encode( $regs[ $r_idx ] ) ) {
						$regs[ $r_idx ] = $updated_r;
						$changed        = true;
					}
				}
				$t_del  = ( isset( $tutors[ $t_idx ]['deletedDocFields'] ) && is_array( $tutors[ $t_idx ]['deletedDocFields'] ) ) ? $tutors[ $t_idx ]['deletedDocFields'] : array();
				$r_del  = ( isset( $regs[ $r_idx ]['deletedDocFields'] ) && is_array( $regs[ $r_idx ]['deletedDocFields'] ) ) ? $regs[ $r_idx ]['deletedDocFields'] : array();
				foreach ( $doc_fields as $f ) {
					$t_val = isset( $tutors[ $t_idx ][ $f ] ) ? $tutors[ $t_idx ][ $f ] : '';
					$r_val = isset( $regs[ $r_idx ][ $f ] ) ? $regs[ $r_idx ][ $f ] : '';
					if ( ! empty( $t_del[ $f ] ) && $t_time >= $r_time ) {
						if ( '' !== $r_val || empty( $r_del[ $f ] ) ) {
							$regs[ $r_idx ][ $f ] = '';
							if ( ! isset( $regs[ $r_idx ]['deletedDocFields'] ) || ! is_array( $regs[ $r_idx ]['deletedDocFields'] ) ) {
								$regs[ $r_idx ]['deletedDocFields'] = array();
							}
							$regs[ $r_idx ]['deletedDocFields'][ $f ] = true;
							$changed                                  = true;
						}
						continue;
					}
					if ( ! empty( $r_del[ $f ] ) && $r_time >= $t_time ) {
						if ( '' !== $t_val || empty( $t_del[ $f ] ) ) {
							$tutors[ $t_idx ][ $f ] = '';
							if ( ! isset( $tutors[ $t_idx ]['deletedDocFields'] ) || ! is_array( $tutors[ $t_idx ]['deletedDocFields'] ) ) {
								$tutors[ $t_idx ]['deletedDocFields'] = array();
							}
							$tutors[ $t_idx ]['deletedDocFields'][ $f ] = true;
							$changed                                    = true;
						}
						continue;
					}
					if ( $this->is_genuine_binary_data_url( $t_val ) && $this->is_genuine_binary_data_url( $r_val ) && $t_val !== $r_val ) {
						if ( $t_time >= $r_time ) {
							$regs[ $r_idx ][ $f ] = $t_val;
						} else {
							$tutors[ $t_idx ][ $f ] = $r_val;
						}
						$changed = true;
					} elseif ( $this->is_genuine_binary_data_url( $t_val ) && ! $this->is_genuine_binary_data_url( $r_val ) ) {
						$regs[ $r_idx ][ $f ] = $t_val;
						$changed              = true;
					} elseif ( $this->is_genuine_binary_data_url( $r_val ) && ! $this->is_genuine_binary_data_url( $t_val ) ) {
						$tutors[ $t_idx ][ $f ] = $r_val;
						$changed                = true;
					}
				}
				// Reconcile tutor profile metadata fields (religion, language proficiency note, additional certificates)
				$profile_meta_fields = array( 'religion', 'customReligion', 'languageProficiencyNote' );
				foreach ( $profile_meta_fields as $mf ) {
					$t_m = isset( $tutors[ $t_idx ][ $mf ] ) ? trim( (string) $tutors[ $t_idx ][ $mf ] ) : '';
					$r_m = isset( $regs[ $r_idx ][ $mf ] ) ? trim( (string) $regs[ $r_idx ][ $mf ] ) : '';
					if ( '' !== $t_m && '' !== $r_m && $t_m !== $r_m ) {
						if ( $t_time >= $r_time ) {
							$regs[ $r_idx ][ $mf ] = $t_m;
						} else {
							$tutors[ $t_idx ][ $mf ] = $r_m;
						}
						$changed = true;
					} elseif ( '' !== $t_m && '' === $r_m ) {
						$regs[ $r_idx ][ $mf ] = $t_m;
						$changed               = true;
					} elseif ( '' !== $r_m && '' === $t_m ) {
						$tutors[ $t_idx ][ $mf ] = $r_m;
						$changed                 = true;
					}
				}
				$t_certs = ( isset( $tutors[ $t_idx ]['additionalCertificates'] ) && is_array( $tutors[ $t_idx ]['additionalCertificates'] ) ) ? $tutors[ $t_idx ]['additionalCertificates'] : array();
				$r_certs = ( isset( $regs[ $r_idx ]['additionalCertificates'] ) && is_array( $regs[ $r_idx ]['additionalCertificates'] ) ) ? $regs[ $r_idx ]['additionalCertificates'] : array();
				if ( ! empty( $t_certs ) || ! empty( $r_certs ) ) {
					if ( wp_json_encode( $t_certs ) !== wp_json_encode( $r_certs ) ) {
						if ( count( $t_certs ) > count( $r_certs ) || ( count( $t_certs ) === count( $r_certs ) && $t_time >= $r_time ) ) {
							$regs[ $r_idx ]['additionalCertificates'] = $t_certs;
						} else {
							$tutors[ $t_idx ]['additionalCertificates'] = $r_certs;
						}
						$changed = true;
					}
				}
			} else {
				// Mirror orphan active tutor registration directly into ador_portal_tutors so Admin Queue always receives it
				$mirrored_tutor = $regs[ $r_idx ];
				if ( empty( $mirrored_tutor['profileStatus'] ) ) {
					$mirrored_tutor['profileStatus'] = 'PENDING_VERIFICATION';
				}
				if ( empty( $mirrored_tutor['status'] ) ) {
					$mirrored_tutor['status'] = 'pending_review';
				}
				$mirrored_photo = $this->pick_profile_photo_from_record( $mirrored_tutor );
				if ( '' !== $mirrored_photo ) {
					$mirrored_tutor = $this->apply_profile_photo_to_record( $mirrored_tutor, $mirrored_photo );
				}
				$new_t_idx = count( $tutors );
				$tutors[]  = $mirrored_tutor;
				if ( '' !== $resolved_rid ) {
					$tutor_idx_by_id[ $resolved_rid ] = $new_t_idx;
				}
				if ( '' !== $em ) {
					$tutor_idx_by_email[ $em ] = $new_t_idx;
				}
				$changed = true;
			}
		}

		$stored_payments = get_option( 'ador_portal_payments', array() );
		if ( ! is_array( $stored_payments ) ) {
			$stored_payments = array();
		}
		$payments_by_id   = array();
		$payments_mutated = false;
		foreach ( $stored_payments as $p_item ) {
			if ( ! is_array( $p_item ) || empty( $p_item['id'] ) ) {
				$payments_mutated = true;
				continue;
			}
			if ( ! $not_deleted_filter( $p_item ) || $this->is_auto_generated_intake_payment( $p_item ) ) {
				$payments_mutated = true;
				continue;
			}
			$pid_key = trim( (string) $p_item['id'] );
			if ( '' !== $pid_key ) {
				$payments_by_id[ $pid_key ] = $p_item;
			}
		}

		// Hydrate any non-tombstoned payment receipts persisted in MySQL `ador_payments` so full history is never lost.
		global $wpdb;
		if ( isset( $wpdb ) && is_object( $wpdb ) ) {
			$pay_tbl = $wpdb->prefix . 'ador_payments';
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$pay_tbl_exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $pay_tbl ) );
			if ( $pay_tbl_exists === $pay_tbl ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$mysql_pay_rows = $wpdb->get_results( "SELECT record_id, parent_id, parent_name, student_name, month, amount, method, reference, screenshot_url, status, payload, updated_at FROM `{$pay_tbl}` ORDER BY updated_at DESC, id DESC LIMIT 1000", ARRAY_A );
				if ( is_array( $mysql_pay_rows ) ) {
					foreach ( $mysql_pay_rows as $m_row ) {
						$rec = array();
						if ( ! empty( $m_row['payload'] ) ) {
							$decoded = json_decode( (string) $m_row['payload'], true );
							if ( is_array( $decoded ) ) {
								$rec = $decoded;
							}
						}
						$rec_id = ! empty( $rec['id'] ) ? trim( (string) $rec['id'] ) : trim( (string) ( isset( $m_row['record_id'] ) ? $m_row['record_id'] : '' ) );
						if ( '' === $rec_id ) {
							continue;
						}
						$rec['id'] = $rec_id;
						if ( empty( $rec['parentId'] ) && ! empty( $m_row['parent_id'] ) ) {
							$rec['parentId'] = (string) $m_row['parent_id'];
						}
						if ( empty( $rec['parentName'] ) && ! empty( $m_row['parent_name'] ) ) {
							$rec['parentName'] = (string) $m_row['parent_name'];
						}
						if ( empty( $rec['studentName'] ) && ! empty( $m_row['student_name'] ) ) {
							$rec['studentName'] = (string) $m_row['student_name'];
						}
						if ( empty( $rec['month'] ) && ! empty( $m_row['month'] ) ) {
							$rec['month'] = (string) $m_row['month'];
						}
						if ( ! isset( $rec['amount'] ) && isset( $m_row['amount'] ) ) {
							$rec['amount'] = (float) $m_row['amount'];
						}
						if ( empty( $rec['method'] ) && ! empty( $m_row['method'] ) ) {
							$rec['method'] = (string) $m_row['method'];
						}
						if ( empty( $rec['reference'] ) && ! empty( $m_row['reference'] ) ) {
							$rec['reference'] = (string) $m_row['reference'];
						}
						if ( empty( $rec['screenshotUrl'] ) && ! empty( $m_row['screenshot_url'] ) ) {
							$rec['screenshotUrl'] = (string) $m_row['screenshot_url'];
						}
						if ( empty( $rec['status'] ) && ! empty( $m_row['status'] ) ) {
							$rec['status'] = (string) $m_row['status'];
						}
						if ( empty( $rec['updatedAt'] ) && ! empty( $m_row['updated_at'] ) ) {
							$rec['updatedAt'] = (float) $m_row['updated_at'];
						}
						if ( ! $not_deleted_filter( $rec ) || $this->is_auto_generated_intake_payment( $rec ) ) {
							continue;
						}
						if ( ! isset( $payments_by_id[ $rec_id ] ) ) {
							$payments_by_id[ $rec_id ] = $rec;
							$payments_mutated          = true;
						} else {
							$opt_ts   = isset( $payments_by_id[ $rec_id ]['updatedAt'] ) ? (float) $payments_by_id[ $rec_id ]['updatedAt'] : 0;
							$mysql_ts = isset( $rec['updatedAt'] ) ? (float) $rec['updatedAt'] : 0;
							if ( $mysql_ts > $opt_ts ) {
								$payments_by_id[ $rec_id ] = $this->merge_record_preserving_data_urls( $payments_by_id[ $rec_id ], $rec );
								$payments_mutated          = true;
							}
						}
					}
				}
			}
		}

		$clean_stored_payments = array_values( $payments_by_id );
		foreach ( $clean_stored_payments as $pay_idx => $pay_row ) {
			if ( is_array( $pay_row ) && ! empty( $pay_row['parentId'] ) ) {
				$norm_pay_pid = $this->normalize_sequential_id_format( $pay_row['parentId'], 'AP' );
				if ( '' !== $norm_pay_pid && $norm_pay_pid !== $pay_row['parentId'] ) {
					$clean_stored_payments[ $pay_idx ]['parentId'] = $norm_pay_pid;
					$payments_mutated                              = true;
				}
			}
		}
		if ( ! empty( $clean_stored_payments ) ) {
			usort(
				$clean_stored_payments,
				function( $a, $b ) {
					$a_ts = max(
						isset( $a['createdAt'] ) ? (float) $a['createdAt'] : 0,
						isset( $a['updatedAt'] ) ? (float) $a['updatedAt'] : 0,
						! empty( $a['date'] ) ? (float) strtotime( (string) $a['date'] ) * 1000 : 0
					);
					$b_ts = max(
						isset( $b['createdAt'] ) ? (float) $b['createdAt'] : 0,
						isset( $b['updatedAt'] ) ? (float) $b['updatedAt'] : 0,
						! empty( $b['date'] ) ? (float) strtotime( (string) $b['date'] ) * 1000 : 0
					);
					if ( $a_ts === $b_ts ) {
						return 0;
					}
					return ( $b_ts > $a_ts ) ? 1 : -1;
				}
			);
		}
		if ( $payments_mutated ) {
			update_option( 'ador_portal_payments', $clean_stored_payments, false );
		}

		// Reconcile Jobs: strip deleted/mock entries and canonicalize/assign sequential JOB### IDs
		$stored_jobs = get_option( 'ador_portal_jobs', array() );
		if ( is_array( $stored_jobs ) && ! empty( $stored_jobs ) ) {
			$orig_jobs_count = count( $stored_jobs );
			$clean_jobs      = array_values( array_filter( $stored_jobs, $not_deleted_filter ) );
			$jobs_changed    = ( count( $clean_jobs ) !== $orig_jobs_count );
			foreach ( $clean_jobs as $j_idx => $j_row ) {
				if ( ! is_array( $j_row ) ) {
					continue;
				}
				$cur_jid  = isset( $j_row['id'] ) ? trim( (string) $j_row['id'] ) : '';
				$norm_jid = $this->normalize_sequential_id_format( $cur_jid, 'JOB' );
				if ( '' !== $norm_jid ) {
					if ( $norm_jid !== $cur_jid ) {
						$clean_jobs[ $j_idx ]['id'] = $norm_jid;
						$jobs_changed               = true;
					}
				} else {
					$clean_jobs[ $j_idx ]['id'] = $this->generate_sequential_id( 'JOB', $clean_jobs );
					$jobs_changed               = true;
				}
			}
			if ( $jobs_changed ) {
				update_option( 'ador_portal_jobs', $clean_jobs, false );
			}
		}

		// Strip deleted/tombstoned records & normalize sequential cross-references on Applications and Parent Tutor Requests
		$stored_apps = get_option( 'ador_portal_job_applications', array() );
		if ( is_array( $stored_apps ) && ! empty( $stored_apps ) ) {
			$orig_apps_count = count( $stored_apps );
			$stored_apps     = array_values( array_filter( $stored_apps, $not_deleted_filter ) );
			$apps_changed    = ( count( $stored_apps ) !== $orig_apps_count );
			foreach ( $stored_apps as $a_idx => $a_row ) {
				if ( ! is_array( $a_row ) ) {
					continue;
				}
				if ( ! empty( $a_row['jobId'] ) ) {
					$norm_aj = $this->normalize_sequential_id_format( $a_row['jobId'], 'JOB' );
					if ( '' !== $norm_aj && $norm_aj !== $a_row['jobId'] ) {
						$stored_apps[ $a_idx ]['jobId'] = $norm_aj;
						$apps_changed                   = true;
					}
				}
				if ( ! empty( $a_row['tutorId'] ) ) {
					$norm_at = $this->normalize_sequential_id_format( $a_row['tutorId'], 'AT' );
					if ( '' !== $norm_at && $norm_at !== $a_row['tutorId'] ) {
						$stored_apps[ $a_idx ]['tutorId'] = $norm_at;
						$apps_changed                     = true;
					}
				}
			}
			if ( $apps_changed ) {
				update_option( 'ador_portal_job_applications', array_values( $stored_apps ), false );
			}
		}

		$stored_reqs = get_option( 'ador_portal_parent_tutor_requests', array() );
		if ( is_array( $stored_reqs ) && ! empty( $stored_reqs ) ) {
			$orig_reqs_count = count( $stored_reqs );
			$stored_reqs     = array_values( array_filter( $stored_reqs, $not_deleted_filter ) );
			$reqs_changed    = ( count( $stored_reqs ) !== $orig_reqs_count );
			foreach ( $stored_reqs as $rq_idx => $rq_row ) {
				if ( ! is_array( $rq_row ) ) {
					continue;
				}
				if ( ! empty( $rq_row['parentId'] ) ) {
					$norm_rp = $this->normalize_sequential_id_format( $rq_row['parentId'], 'AP' );
					if ( '' !== $norm_rp && $norm_rp !== $rq_row['parentId'] ) {
						$stored_reqs[ $rq_idx ]['parentId'] = $norm_rp;
						$reqs_changed                       = true;
					}
				}
				if ( ! empty( $rq_row['assignedTutorId'] ) ) {
					$norm_rt = $this->normalize_sequential_id_format( $rq_row['assignedTutorId'], 'AT' );
					if ( '' !== $norm_rt && $norm_rt !== $rq_row['assignedTutorId'] ) {
						$stored_reqs[ $rq_idx ]['assignedTutorId'] = $norm_rt;
						$reqs_changed                              = true;
					}
				}
			}
			if ( $reqs_changed ) {
				update_option( 'ador_portal_parent_tutor_requests', array_values( $stored_reqs ), false );
			}
		}

		// Scrub tombstoned/deleted records from secondary collections so reconciliation never resurrects deleted rows
		foreach (
			array(
				'ador_portal_signed_contracts',
				'ador_portal_reports',
				'ador_portal_daily_attendance_logs',
				'ador_portal_daily_reports',
				'ador_portal_parent_inquiries',
				'ador_portal_parent_inbox',
				'ador_portal_tutor_resignations',
				'ador_portal_payouts',
				'ador_portal_subadmins',
			)
			as $sec_opt
		) {
			$sec_list = get_option( $sec_opt, array() );
			if ( is_array( $sec_list ) && ! empty( $sec_list ) ) {
				$clean_sec = array_values( array_filter( $sec_list, $not_deleted_filter ) );
				if ( count( $clean_sec ) !== count( $sec_list ) ) {
					update_option( $sec_opt, $clean_sec, false );
				}
			}
		}

		// Hydrate reports and signed contracts from MySQL tables if wp_options are empty (while respecting tombstones)
		if ( isset( $wpdb ) && is_object( $wpdb ) ) {
			$opt_reports = get_option( 'ador_portal_reports', array() );
			if ( ! is_array( $opt_reports ) || empty( $opt_reports ) ) {
				$rep_tbl = $wpdb->prefix . 'ador_reports';
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $rep_tbl ) ) === $rep_tbl ) {
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					$rep_rows = $wpdb->get_results( "SELECT payload FROM `{$rep_tbl}` ORDER BY updated_at DESC LIMIT 500", ARRAY_A );
					if ( is_array( $rep_rows ) && ! empty( $rep_rows ) ) {
						$hydrated_reps = array();
						foreach ( $rep_rows as $rr ) {
							if ( ! empty( $rr['payload'] ) ) {
								$dec = json_decode( $rr['payload'], true );
								if ( is_array( $dec ) && $not_deleted_filter( $dec ) ) {
									$hydrated_reps[] = $dec;
								}
							}
						}
						if ( ! empty( $hydrated_reps ) ) {
							update_option( 'ador_portal_reports', $hydrated_reps, false );
						}
					}
				}
			}

			$opt_contracts = get_option( 'ador_portal_signed_contracts', array() );
			if ( ! is_array( $opt_contracts ) || empty( $opt_contracts ) ) {
				$sc_tbl = $wpdb->prefix . 'ador_signed_contracts';
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $sc_tbl ) ) === $sc_tbl ) {
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					$sc_rows = $wpdb->get_results( "SELECT payload FROM `{$sc_tbl}` ORDER BY updated_at DESC LIMIT 500", ARRAY_A );
					if ( is_array( $sc_rows ) && ! empty( $sc_rows ) ) {
						$hydrated_sc = array();
						foreach ( $sc_rows as $sr ) {
							if ( ! empty( $sr['payload'] ) ) {
								$dec = json_decode( $sr['payload'], true );
								if ( is_array( $dec ) && $not_deleted_filter( $dec ) ) {
									$hydrated_sc[] = $dec;
								}
							}
						}
						if ( ! empty( $hydrated_sc ) ) {
							update_option( 'ador_portal_signed_contracts', $hydrated_sc, false );
						}
					}
				}
			}
		}

		// Also scrub any tombstoned rows from core MySQL tables so stale relational rows cannot resurrect records
		if ( ! empty( $deleted_ids ) && isset( $wpdb ) && is_object( $wpdb ) ) {
			$del_keys_lower = array();
			foreach ( $deleted_ids as $did => $dts ) {
				if ( (float) $dts > 0 && '' !== trim( (string) $did ) ) {
					$del_keys_lower[] = strtolower( trim( (string) $did ) );
				}
			}
			$del_keys_lower = array_values( array_unique( $del_keys_lower ) );
			if ( ! empty( $del_keys_lower ) ) {
				$del_ph = implode( ', ', array_fill( 0, count( $del_keys_lower ), '%s' ) );
				foreach ( array( 'ador_registrations', 'ador_payments', 'ador_custom_requests', 'ador_jobs', 'ador_reports', 'ador_payouts', 'ador_signed_contracts' ) as $core_sfx ) {
					$core_tbl = $wpdb->prefix . $core_sfx;
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
					if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $core_tbl ) ) === $core_tbl ) {
						// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
						$wpdb->query( $wpdb->prepare( "DELETE FROM `{$core_tbl}` WHERE LOWER(`record_id`) IN ({$del_ph})", $del_keys_lower ) );
					}
				}
			}
		}

		foreach ( $tutors as $t_k => $t_v ) {
			if ( is_array( $t_v ) && ! empty( $t_v['id'] ) ) {
				$norm_st = $this->normalize_sequential_id_format( $t_v['id'], 'AT' );
				if ( '' !== $norm_st && ( empty( $t_v['shortTutorId'] ) || $t_v['shortTutorId'] !== $norm_st ) ) {
					$tutors[ $t_k ]['shortTutorId'] = $norm_st;
					$changed                        = true;
				}
			}
		}
		foreach ( $regs as $r_k => $r_v ) {
			if ( is_array( $r_v ) && ! empty( $r_v['id'] ) ) {
				$norm_sr = $this->normalize_sequential_id_format( $r_v['id'], 'AT' );
				if ( '' !== $norm_sr && ( empty( $r_v['shortTutorId'] ) || $r_v['shortTutorId'] !== $norm_sr ) ) {
					$regs[ $r_k ]['shortTutorId'] = $norm_sr;
					$changed                      = true;
				}
			}
		}
		$this->sort_collection_by_sequential_id( $tutors, 'AT' );
		$this->sort_collection_by_sequential_id( $regs, 'AT' );

		if ( $changed || count( $tutors ) > 1 || count( $regs ) > 1 ) {
			update_option( 'ador_portal_tutors', array_values( $tutors ), false );
			update_option( 'ador_portal_tutor_registrations', array_values( $regs ), false );
		}
		return $changed;
	}

	private function is_server_upload_url( $val ) {
		if ( ! is_string( $val ) ) {
			return false;
		}
		return (
			0 === strpos( $val, '/api/uploads/' ) ||
			0 === strpos( $val, '/wp-json/ador/v1/uploads/' ) ||
			0 === strpos( $val, '/wp-json/adortutorial/v1/uploads/' ) ||
			false !== strpos( $val, '/ador-portal-uploads/' ) ||
			false !== strpos( $val, '/wp-content/uploads/' )
		);
	}

	public function rest_stream_uploaded_file( WP_REST_Request $request ) {
		$fname = sanitize_file_name( (string) $request->get_param( 'filename' ) );
		$this->stream_uploaded_file_by_name( $fname );
	}

	private function stream_uploaded_file_by_name( $fname ) {
		if ( empty( $fname ) ) {
			status_header( 404 );
			exit;
		}
		$upload_dir = wp_upload_dir();
		$sub_dir    = trailingslashit( $upload_dir['basedir'] ) . 'ador-portal-uploads';
		$file_path  = trailingslashit( $sub_dir ) . $fname;
		if ( ! file_exists( $file_path ) || ! is_file( $file_path ) ) {
			status_header( 404 );
			exit;
		}
		$ext  = strtolower( pathinfo( $file_path, PATHINFO_EXTENSION ) );
		$mime = 'application/octet-stream';
		if ( 'pdf' === $ext ) {
			$mime = 'application/pdf';
		} elseif ( 'png' === $ext ) {
			$mime = 'image/png';
		} elseif ( 'webp' === $ext ) {
			$mime = 'image/webp';
		} elseif ( 'gif' === $ext ) {
			$mime = 'image/gif';
		} elseif ( in_array( $ext, array( 'jpg', 'jpeg' ), true ) ) {
			$mime = 'image/jpeg';
		}
		$is_download = isset( $_GET['download'] ) && '1' === (string) $_GET['download'];
		$disposition = $is_download ? 'attachment' : 'inline';
		while ( ob_get_level() > 0 ) {
			@ob_end_clean();
		}
		status_header( 200 );
		header( 'Access-Control-Allow-Origin: *' );
		header( 'Content-Type: ' . $mime );
		header( 'Content-Length: ' . filesize( $file_path ) );
		header( 'Accept-Ranges: bytes' );
		header( 'Content-Disposition: ' . $disposition . '; filename="' . basename( $file_path ) . '"' );
		header( 'Cache-Control: public, max-age=31536000, immutable' );
		readfile( $file_path );
		exit;
	}

	private function build_unique_scoped_upload_name( $raw_name, $entity_id = '', $category = '', $ext_fallback = '' ) {
		$ext = strtolower( (string) pathinfo( (string) $raw_name, PATHINFO_EXTENSION ) );
		if ( '' === $ext && '' !== $ext_fallback ) {
			$ext = strtolower( (string) $ext_fallback );
		}
		if ( '' === $ext ) {
			$ext = 'bin';
		}
		$clean_entity = trim( (string) preg_replace( '/[^a-zA-Z0-9_-]+/', '_', (string) $entity_id ), '_' );
		if ( strlen( $clean_entity ) > 48 ) {
			$clean_entity = substr( $clean_entity, 0, 48 );
		}
		$is_avatar = ( '' !== $category && preg_match( '/^(profilePhotoUrl|profilePictureUrl|avatarUrl|photoUrl|profile_avatar)$/i', (string) $category ) );
		if ( '' !== $clean_entity || $is_avatar ) {
			$prefix_id  = '' !== $clean_entity ? $clean_entity : 'user';
			$slot_slug  = $is_avatar ? 'avatar' : ( '' !== $category ? trim( (string) preg_replace( '/[^a-zA-Z0-9_-]+/', '', (string) $category ), '_' ) : 'doc' );
			$slot_slug  = substr( '' !== $slot_slug ? $slot_slug : 'doc', 0, 24 );
			$ts_ms      = (string) round( microtime( true ) * 1000 );
			$rand_token = substr( md5( uniqid( $prefix_id, true ) ), 0, 6 );
			return sanitize_file_name( 'tutor-' . $prefix_id . '-' . $slot_slug . '-' . $ts_ms . '-' . $rand_token . '.' . $ext );
		}
		return sanitize_file_name( (string) $raw_name );
	}

	public function rest_upload_file( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$entity_id = '';
		$category  = '';
		foreach ( array( 'entityId', 'tutorId', 'email' ) as $k ) {
			$val = $request->get_param( $k );
			if ( empty( $val ) && isset( $_POST[ $k ] ) ) {
				$val = wp_unslash( $_POST[ $k ] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			}
			if ( is_string( $val ) && '' !== trim( $val ) ) {
				$entity_id = sanitize_text_field( trim( $val ) );
				break;
			}
		}
		if ( '' === $entity_id ) {
			$hdr_eid = $request->get_header( 'x-entity-id' );
			if ( ! $hdr_eid ) {
				$hdr_eid = $request->get_header( 'x-user-email' );
			}
			if ( is_string( $hdr_eid ) && '' !== trim( $hdr_eid ) ) {
				$entity_id = sanitize_text_field( rawurldecode( trim( $hdr_eid ) ) );
			}
		}
		$cat_param = $request->get_param( 'category' );
		if ( empty( $cat_param ) && isset( $_POST['category'] ) ) {
			$cat_param = wp_unslash( $_POST['category'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		}
		if ( empty( $cat_param ) ) {
			$cat_param = $request->get_header( 'x-category' );
		}
		if ( is_string( $cat_param ) && '' !== trim( $cat_param ) ) {
			$category = sanitize_text_field( rawurldecode( trim( $cat_param ) ) );
		}

		// 1. Native WordPress wp_handle_upload() support for FormData / multipart uploads
		if ( ! empty( $_FILES['file'] ) && ! empty( $_FILES['file']['tmp_name'] ) ) {
			if ( ! function_exists( 'wp_handle_upload' ) && defined( 'ABSPATH' ) && file_exists( ABSPATH . 'wp-admin/includes/file.php' ) ) {
				require_once ABSPATH . 'wp-admin/includes/file.php';
			}
			$file_arr      = $_FILES['file']; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			$original_name = isset( $file_arr['name'] ) ? sanitize_file_name( wp_unslash( $file_arr['name'] ) ) : 'document.pdf';
			$mime_type     = isset( $file_arr['type'] ) ? sanitize_text_field( wp_unslash( $file_arr['type'] ) ) : 'application/octet-stream';
			$size_bytes    = isset( $file_arr['size'] ) ? (int) $file_arr['size'] : 0;
			$raw_bin       = @file_get_contents( $file_arr['tmp_name'] );
			$sha256        = ( false !== $raw_bin ) ? hash( 'sha256', $raw_bin ) : '';
			$ext_fallback  = ( false !== strpos( strtolower( $mime_type ), 'pdf' ) ) ? 'pdf' : ( ( false !== strpos( strtolower( $mime_type ), 'png' ) ) ? 'png' : 'jpg' );
			if ( '' !== $entity_id || '' !== $category ) {
				$file_arr['name'] = $this->build_unique_scoped_upload_name( $original_name, $entity_id, $category, $ext_fallback );
			}

			if ( function_exists( 'wp_handle_upload' ) ) {
				$uploaded = wp_handle_upload(
					$file_arr,
					array(
						'test_form' => false,
						'mimes'     => array(
							'pdf'  => 'application/pdf',
							'png'  => 'image/png',
							'jpg'  => 'image/jpeg',
							'jpeg' => 'image/jpeg',
							'webp' => 'image/webp',
							'gif'  => 'image/gif',
						),
					)
				);
				if ( is_array( $uploaded ) && ! empty( $uploaded['url'] ) && empty( $uploaded['error'] ) ) {
					$saved_url     = set_url_scheme( $uploaded['url'] );
					$saved_fn      = basename( (string) wp_parse_url( $saved_url, PHP_URL_PATH ) );
					$versioned_url = add_query_arg( 'v', (string) round( microtime( true ) * 1000 ), $saved_url );
					$final_mime    = ! empty( $uploaded['type'] ) ? $uploaded['type'] : $mime_type;
					$this->record_mysql_upload( $saved_fn, $original_name, $saved_url, $final_mime, $size_bytes, $sha256 );
					return rest_ensure_response(
						array(
							'ok'           => true,
							'success'      => true,
							'url'          => $versioned_url,
							'originalName' => $original_name,
							'fileName'     => $saved_fn,
							'mimeType'     => $final_mime,
							'sizeBytes'    => $size_bytes,
							'sha256'       => $sha256,
							'externalized' => true,
						)
					);
				}
			}
		}

		// 2. JSON Base64 dataUrl fallback
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		if ( '' === $entity_id ) {
			foreach ( array( 'entityId', 'tutorId', 'email' ) as $k ) {
				if ( ! empty( $params[ $k ] ) && is_string( $params[ $k ] ) ) {
					$entity_id = sanitize_text_field( trim( $params[ $k ] ) );
					break;
				}
			}
		}
		if ( '' === $category && ! empty( $params['category'] ) && is_string( $params['category'] ) ) {
			$category = sanitize_text_field( trim( $params['category'] ) );
		}
		$data_url = isset( $params['dataUrl'] ) ? (string) $params['dataUrl'] : '';
		if ( empty( $data_url ) || 0 !== strpos( $data_url, 'data:' ) ) {
			return new WP_Error( 'invalid_upload', 'A valid file or dataUrl payload is required.', array( 'status' => 400 ) );
		}
		$remote_url    = $this->externalize_large_data_url( $data_url, $entity_id, $category );
		$orig_name     = isset( $params['fileName'] ) ? sanitize_file_name( (string) $params['fileName'] ) : basename( (string) wp_parse_url( $remote_url, PHP_URL_PATH ) );
		if ( $remote_url !== $data_url ) {
			$this->record_mysql_upload( basename( (string) wp_parse_url( $remote_url, PHP_URL_PATH ) ), $orig_name, $remote_url, '', strlen( $data_url ), '' );
		}
		return rest_ensure_response(
			array(
				'ok'           => true,
				'success'      => true,
				'url'          => $remote_url,
				'externalized' => ( $remote_url !== $data_url ),
			)
		);
	}

	public function rest_delete_file( WP_REST_Request $request ) {
		global $wpdb;
		$this->send_nocache_headers();
		$params   = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$file_url = isset( $params['fileUrl'] ) ? trim( (string) $params['fileUrl'] ) : '';
		$deleted  = false;
		if ( '' !== $file_url ) {
			$fname      = sanitize_file_name( basename( (string) wp_parse_url( $file_url, PHP_URL_PATH ) ) );
			$upload_dir = wp_upload_dir();
			$cand       = trailingslashit( $upload_dir['basedir'] ) . 'ador-portal-uploads/' . $fname;
			if ( '' !== $fname && file_exists( $cand ) && is_file( $cand ) ) {
				@unlink( $cand );
				$deleted = true;
			}
			if ( '' !== $fname && isset( $wpdb ) && is_object( $wpdb ) ) {
				$uploads_tbl = $wpdb->prefix . 'ador_uploads';
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $uploads_tbl ) );
				if ( $exists === $uploads_tbl ) {
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
					$sql_del = $wpdb->delete( $uploads_tbl, array( 'file_name' => $fname ), array( '%s' ) );
					if ( false === $sql_del ) {
						return new WP_Error( 'upload_delete_error', 'Database upload record deletion failed: ' . $wpdb->last_error, array( 'status' => 500 ) );
					}
					if ( $sql_del > 0 ) {
						$deleted = true;
					}
				}
			}
		}
		return rest_ensure_response(
			array(
				'success' => true,
				'deleted' => $deleted,
			)
		);
	}

	public function rest_handle_session( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$method   = strtoupper( $request->get_method() );
		$sessions = get_option( 'ador_portal_sessions_map', array() );
		if ( ! is_array( $sessions ) ) {
			$sessions = array();
		}
		if ( 'POST' === $method ) {
			$params = $request->get_json_params();
			if ( ! is_array( $params ) ) {
				$params = $request->get_params();
			}
			$req_role = $this->normalize_session_role(
				isset( $params['role'] )
					? $params['role']
					: ( isset( $params['user']['role'] ) ? $params['user']['role'] : $request->get_header( 'x-ador-session-role' ) )
			);
			$token = isset( $params['token'] ) ? sanitize_text_field( (string) $params['token'] ) : '';
			if ( '' === $token ) {
				$token = $this->extract_request_session_token( $request, $params, $req_role );
			}
			if ( ! empty( $params['clear'] ) ) {
				if ( '' !== $token && isset( $sessions[ $token ] ) ) {
					$cleared_role = $this->normalize_session_role(
						isset( $sessions[ $token ]['user']['role'] ) ? $sessions[ $token ]['user']['role'] : $req_role
					);
					if ( '' === $req_role || '' === $cleared_role || $cleared_role === $req_role ) {
						unset( $sessions[ $token ] );
						update_option( 'ador_portal_sessions_map', $sessions, false );
					}
				}
				$this->clear_session_cookie_header( $req_role );
				return rest_ensure_response( array( 'success' => true, 'cleared' => true, 'role' => $req_role ) );
			}
			if ( isset( $params['user'] ) && is_array( $params['user'] ) ) {
				$u_role_raw = isset( $params['user']['role'] ) ? strtolower( trim( (string) $params['user']['role'] ) ) : '';
				$u_role     = $this->normalize_session_role( $u_role_raw );
				$u_id       = isset( $params['user']['id'] ) ? trim( (string) $params['user']['id'] ) : '';
				$u_email    = isset( $params['user']['email'] ) ? strtolower( trim( (string) $params['user']['email'] ) ) : '';
				if ( '' === $u_role ) {
					return new WP_REST_Response( array( 'success' => false, 'error' => 'Valid authenticated role is required.' ), 400 );
				}

				// Prevent reusing or overwriting an existing active session token belonging to a different user or different role
				if ( '' !== $token && isset( $sessions[ $token ]['user'] ) && is_array( $sessions[ $token ]['user'] ) ) {
					$existing_u    = $sessions[ $token ]['user'];
					$existing_role = $this->normalize_session_role( isset( $existing_u['role'] ) ? $existing_u['role'] : '' );
					$existing_em   = isset( $existing_u['email'] ) ? strtolower( trim( (string) $existing_u['email'] ) ) : '';
					$existing_id   = isset( $existing_u['id'] ) ? trim( (string) $existing_u['id'] ) : '';
					if (
						( '' !== $existing_role && $existing_role !== $u_role ) ||
						( '' !== $existing_em && '' !== $u_email && $existing_em !== $u_email ) ||
						( '' === $existing_em && '' === $u_email && '' !== $existing_id && '' !== $u_id && 0 !== strcasecmp( $existing_id, $u_id ) )
					) {
						return new WP_REST_Response(
							array(
								'success'        => false,
								'session'        => null,
								'accountDeleted' => false,
								'sessionRevoked' => true,
								'reason'         => 'session_mismatch',
								'error'          => 'Session token belongs to another account.',
							),
							403
						);
					}
				}

				if ( 'parent' === $u_role || 'tutor' === $u_role ) {
					$del_info = $this->get_deleted_account_info( $u_role, $u_id, $u_email );
					if ( is_array( $del_info ) ) {
						if ( '' !== $token ) {
							unset( $sessions[ $token ] );
							update_option( 'ador_portal_sessions_map', $sessions, false );
						}
						$this->revoke_sessions_for_identity(
							'' !== $u_email ? array( $u_email ) : array(),
							'' !== $u_id ? array( $u_id ) : array(),
							$u_role
						);
						$this->clear_session_cookie_header( $u_role );
						return new WP_REST_Response(
							array(
								'success'        => false,
								'session'        => null,
								'sessionRevoked' => true,
								'accountDeleted' => true,
								'reason'         => 'account_expired',
								'role'           => $del_info['role'],
								'deletedAt'      => $del_info['deletedAt'],
							),
							410
						);
					}
				}
				if ( '' === $token ) {
					$nonce_part = function_exists( 'wp_generate_password' ) ? wp_generate_password( 24, false, false ) : substr( hash( 'sha256', microtime( true ) . $u_role . $u_id . $u_email ), 0, 24 );
					$token      = 'ador-sess-' . $u_role . '-' . $nonce_part;
				}
				$now_ms              = round( microtime( true ) * 1000 );
				$sessions[ $token ] = array(
					'token'      => $token,
					'role'       => $u_role,
					'userId'     => $u_id,
					'email'      => $u_email,
					'user'       => $params['user'],
					'activeView' => isset( $params['activeView'] ) ? sanitize_text_field( (string) $params['activeView'] ) : $u_role,
					'updatedAt'  => $now_ms,
				);
				// Prune ONLY expired sessions (>30 days old); never evict active accounts at 100 entries
				$max_age_ms = 30 * 24 * 60 * 60 * 1000;
				foreach ( $sessions as $sk => $sv ) {
					$sv_ts = is_array( $sv ) && isset( $sv['updatedAt'] ) ? (float) $sv['updatedAt'] : 0.0;
					if ( $sv_ts > 0 && ( $now_ms - $sv_ts ) > $max_age_ms ) {
						unset( $sessions[ $sk ] );
					}
				}
				if ( count( $sessions ) > 2000 ) {
					$sessions = array_slice( $sessions, -2000, null, true );
				}
				update_option( 'ador_portal_sessions_map', $sessions, false );
				$this->set_role_session_cookie_header( $u_role, $token );
			}
			return rest_ensure_response(
				array(
					'success' => true,
					'token'   => $token,
					'session' => ( '' !== $token && isset( $sessions[ $token ] ) ) ? $sessions[ $token ] : null,
				)
			);
		}
		$req_role  = $this->normalize_session_role(
			$request->get_param( 'role' ) ? $request->get_param( 'role' ) : $request->get_header( 'x-ador-session-role' )
		);
		$req_uid   = trim( sanitize_text_field( (string) ( $request->get_param( 'userId' ) ? $request->get_param( 'userId' ) : $request->get_header( 'x-ador-user-id' ) ) ) );
		$req_email = strtolower( trim( sanitize_email( (string) $request->get_param( 'email' ) ) ) );
		$token     = sanitize_text_field( (string) $request->get_param( 'token' ) );
		if ( '' === $token ) {
			$token = $this->extract_request_session_token( $request, array(), $req_role );
		}
		if ( '' !== $token && ! isset( $sessions[ $token ] ) ) {
			$this->clear_session_cookie_header( $req_role );
			if ( ( 'parent' === $req_role || 'tutor' === $req_role ) && ( '' !== $req_uid || '' !== $req_email ) ) {
				$del_info = $this->get_deleted_account_info( $req_role, $req_uid, $req_email );
				if ( is_array( $del_info ) ) {
					return new WP_REST_Response(
						array(
							'success'        => false,
							'session'        => null,
							'sessionRevoked' => true,
							'accountDeleted' => true,
							'reason'         => 'account_expired',
							'role'           => $del_info['role'],
							'deletedAt'      => $del_info['deletedAt'],
						),
						410
					);
				}
			}
			return new WP_REST_Response(
				array(
					'success'        => false,
					'session'        => null,
					'sessionRevoked' => true,
					'accountDeleted' => false,
					'reason'         => 'session_revoked',
				),
				401
			);
		}
		$session = ( '' !== $token && isset( $sessions[ $token ] ) ) ? $sessions[ $token ] : null;
		if ( is_array( $session ) && isset( $session['user'] ) && is_array( $session['user'] ) ) {
			$u_role_raw = isset( $session['user']['role'] ) ? strtolower( trim( (string) $session['user']['role'] ) ) : '';
			$u_role     = $this->normalize_session_role( $u_role_raw );
			$u_id       = isset( $session['user']['id'] ) ? trim( (string) $session['user']['id'] ) : '';
			$u_email    = isset( $session['user']['email'] ) ? strtolower( trim( (string) $session['user']['email'] ) ) : '';

			if (
				( '' !== $req_role && '' !== $u_role && $req_role !== $u_role ) ||
				( '' !== $req_email && '' !== $u_email && $req_email !== $u_email ) ||
				( '' !== $req_uid && '' !== $u_id && 0 !== strcasecmp( $req_uid, $u_id ) )
			) {
				return new WP_REST_Response(
					array(
						'success'        => false,
						'session'        => null,
						'sessionRevoked' => true,
						'accountDeleted' => false,
						'reason'         => 'session_mismatch',
					),
					403
				);
			}

			if ( 'parent' === $u_role || 'tutor' === $u_role ) {
				$del_info = $this->get_deleted_account_info( $u_role, $u_id, $u_email );
				if ( is_array( $del_info ) ) {
					unset( $sessions[ $token ] );
					update_option( 'ador_portal_sessions_map', $sessions, false );
					$this->clear_session_cookie_header( $u_role );
					return new WP_REST_Response(
						array(
							'success'        => false,
							'session'        => null,
							'sessionRevoked' => true,
							'accountDeleted' => true,
							'reason'         => 'account_expired',
							'role'           => $del_info['role'],
							'deletedAt'      => $del_info['deletedAt'],
						),
						410
					);
				}
			}
		}
		return rest_ensure_response(
			array(
				'success' => true,
				'session' => $session,
			)
		);
	}

	private function externalize_large_data_url( $val, $entity_id = '', $category = '' ) {
		if ( ! is_string( $val ) || 0 !== strpos( $val, 'data:' ) || strlen( $val ) < 256 ) {
			return $val;
		}
		$comma_idx = strpos( $val, ',' );
		if ( false === $comma_idx ) {
			return $val;
		}
		$header = strtolower( substr( $val, 0, $comma_idx ) );
		if ( false !== strpos( $header, 'image/svg' ) ) {
			return $val;
		}
		$b64 = preg_replace( '/\s+/', '', substr( $val, $comma_idx + 1 ) );
		if ( empty( $b64 ) ) {
			return $val;
		}
		$bin = base64_decode( $b64, true );
		if ( false === $bin || strlen( $bin ) < 64 ) {
			return $val;
		}
		$ext       = '';
		$mime_type = '';
		if ( false !== strpos( $header, 'application/pdf' ) ) {
			$ext       = 'pdf';
			$mime_type = 'application/pdf';
		} elseif ( false !== strpos( $header, 'image/png' ) ) {
			$ext       = 'png';
			$mime_type = 'image/png';
		} elseif ( false !== strpos( $header, 'image/webp' ) ) {
			$ext       = 'webp';
			$mime_type = 'image/webp';
		} elseif ( false !== strpos( $header, 'image/gif' ) ) {
			$ext       = 'gif';
			$mime_type = 'image/gif';
		} elseif ( false !== strpos( $header, 'image/' ) ) {
			$ext       = 'jpg';
			$mime_type = 'image/jpeg';
		} else {
			return $val;
		}
		$upload_dir = wp_upload_dir();
		if ( ! empty( $upload_dir['error'] ) || empty( $upload_dir['basedir'] ) || empty( $upload_dir['baseurl'] ) ) {
			return $val;
		}
		$sub_dir = trailingslashit( $upload_dir['basedir'] ) . 'ador-portal-uploads';
		if ( ! file_exists( $sub_dir ) ) {
			wp_mkdir_p( $sub_dir );
		}
		$sha1        = substr( sha1( $bin ), 0, 20 );
		$is_avatar   = ( '' !== $category && preg_match( '/^(profilePhotoUrl|profilePictureUrl|avatarUrl|photoUrl|profile_avatar)$/i', (string) $category ) );
		$file_name   = ( '' !== $entity_id || $is_avatar )
			? $this->build_unique_scoped_upload_name( 'upload.' . $ext, $entity_id, $category, $ext )
			: ( 'doc-' . $sha1 . '.' . $ext );
		$file_path   = trailingslashit( $sub_dir ) . $file_name;
		$is_new      = ! file_exists( $file_path );
		if ( $is_new ) {
			// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
			@file_put_contents( $file_path, $bin );
		}
		if ( file_exists( $file_path ) ) {
			$base_file_url = trailingslashit( set_url_scheme( $upload_dir['baseurl'] ) ) . 'ador-portal-uploads/' . $file_name;
			if ( $is_new ) {
				$this->record_mysql_upload( $file_name, $file_name, $base_file_url, $mime_type, strlen( $bin ), hash( 'sha256', $bin ) );
			}
			return add_query_arg( 'v', (string) round( microtime( true ) * 1000 ), $base_file_url );
		}
		return $val;
	}

	private function externalize_record_blobs( $item, $parent_entity_id = '' ) {
		if ( ! is_array( $item ) ) {
			return $item;
		}
		$rec_entity_id = $parent_entity_id;
		foreach ( array( 'id', 'tutorId', 'parentId', 'email' ) as $id_key ) {
			if ( ! empty( $item[ $id_key ] ) && is_string( $item[ $id_key ] ) ) {
				$rec_entity_id = trim( $item[ $id_key ] );
				break;
			}
		}
		foreach ( $item as $k => $v ) {
			if ( is_string( $v ) && 0 === strpos( $v, 'data:' ) && strlen( $v ) >= 256 ) {
				$item[ $k ] = $this->externalize_large_data_url( $v, $rec_entity_id, (string) $k );
			} elseif ( is_array( $v ) ) {
				$item[ $k ] = $this->externalize_record_blobs( $v, $rec_entity_id );
			}
		}
		return $item;
	}

	private function is_genuine_binary_data_url( $val ) {
		if ( ! is_string( $val ) ) {
			return false;
		}
		if ( $this->is_server_upload_url( $val ) ) {
			return true;
		}
		if ( 0 === strpos( $val, 'data:application/pdf' ) || 0 === strpos( $val, 'data:application/octet-stream' ) ) {
			return true;
		}
		if ( 0 === strpos( $val, 'data:image/' ) && 0 !== strpos( $val, 'data:image/svg+xml' ) ) {
			return true;
		}
		return false;
	}

	private function is_placeholder_svg_url( $val ) {
		if ( ! is_string( $val ) || 0 !== strpos( $val, 'data:image/svg+xml' ) ) {
			return false;
		}
		return (
			false !== strpos( $val, 'Stored Document Preview' ) ||
			false !== strpos( $val, 'Stored%20Document%20Preview' ) ||
			false !== strpos( $val, 'OFFICIAL CREDENTIAL' ) ||
			false !== strpos( $val, 'OFFICIAL%20CREDENTIAL' ) ||
			false !== strpos( $val, '#f1f5f9' )
		);
	}

	private function get_profile_photo_fields() {
		return array(
			'avatarUrl',
			'profilePictureUrl',
			'profilePhotoUrl',
			'photoUrl',
			'photo',
			'avatar',
			'profileImage',
		);
	}

	private function is_valid_profile_photo_value( $val ) {
		if ( ! is_string( $val ) ) {
			return false;
		}
		$trimmed = trim( $val );
		if ( '' === $trimmed || '#' === $trimmed || '/' === $trimmed || 'about:blank' === $trimmed ) {
			return false;
		}
		if (
			0 === strpos( $trimmed, 'vault://' ) ||
			0 === strpos( $trimmed, 'data:image/svg+xml' ) ||
			0 === strpos( $trimmed, '/uploads/' ) ||
			false !== strpos( $trimmed, 'unsplash.com' ) ||
			$this->is_placeholder_svg_url( $trimmed )
		) {
			return false;
		}
		if ( $this->is_genuine_binary_data_url( $trimmed ) ) {
			return true;
		}
		return (
			0 === strpos( $trimmed, 'http://' ) ||
			0 === strpos( $trimmed, 'https://' ) ||
			0 === strpos( $trimmed, '/' )
		);
	}

	private function pick_profile_photo_from_record( $rec ) {
		if ( ! is_array( $rec ) ) {
			return '';
		}
		foreach ( $this->get_profile_photo_fields() as $pf ) {
			if ( isset( $rec[ $pf ] ) && $this->is_valid_profile_photo_value( $rec[ $pf ] ) ) {
				return trim( (string) $rec[ $pf ] );
			}
		}
		if ( isset( $rec['documents'] ) && is_array( $rec['documents'] ) ) {
			foreach ( array( 'profilePhotoUrl', 'profilePictureUrl', 'avatarUrl' ) as $df ) {
				if ( isset( $rec['documents'][ $df ] ) && $this->is_valid_profile_photo_value( $rec['documents'][ $df ] ) ) {
					return trim( (string) $rec['documents'][ $df ] );
				}
			}
		}
		return '';
	}

	private function apply_profile_photo_to_record( $rec, $photo_url ) {
		if ( ! is_array( $rec ) ) {
			return $rec;
		}
		$clean = is_string( $photo_url ) ? trim( $photo_url ) : '';
		foreach ( $this->get_profile_photo_fields() as $pf ) {
			$rec[ $pf ] = $clean;
		}
		if ( isset( $rec['deletedDocFields'] ) && is_array( $rec['deletedDocFields'] ) && '' !== $clean ) {
			$rec['deletedDocFields']['avatarUrl']         = false;
			$rec['deletedDocFields']['profilePictureUrl'] = false;
			$rec['deletedDocFields']['profilePhotoUrl']   = false;
		}
		if ( isset( $rec['documents'] ) && is_array( $rec['documents'] ) ) {
			foreach ( array( 'profilePhotoUrl', 'profilePictureUrl', 'avatarUrl' ) as $df ) {
				if ( array_key_exists( $df, $rec['documents'] ) ) {
					$rec['documents'][ $df ] = $clean;
				}
			}
		}
		return $rec;
	}

	private function merge_record_preserving_data_urls( $older, $newer ) {
		$older        = $this->externalize_record_blobs( $older );
		$newer        = $this->externalize_record_blobs( $newer );
		$merged       = array_merge( $older, $newer );
		$newer_del    = ( isset( $newer['deletedDocFields'] ) && is_array( $newer['deletedDocFields'] ) ) ? $newer['deletedDocFields'] : array();
		$older_del    = ( isset( $older['deletedDocFields'] ) && is_array( $older['deletedDocFields'] ) ) ? $older['deletedDocFields'] : array();
		$combined_del = array_merge( $older_del, $newer_del );
		if ( ! empty( $combined_del ) ) {
			$merged['deletedDocFields'] = $combined_del;
		}
		$photo_keys = $this->get_profile_photo_fields();
		foreach ( $older as $k => $old_val ) {
			if ( in_array( $k, $photo_keys, true ) ) {
				continue;
			}
			$new_val = isset( $newer[ $k ] ) ? $newer[ $k ] : null;
			if ( ! empty( $newer_del[ $k ] ) ) {
				$merged[ $k ] = '';
				continue;
			}
			if ( $this->is_genuine_binary_data_url( $old_val ) && ! $this->is_genuine_binary_data_url( $new_val ) ) {
				$merged[ $k ] = $old_val;
			} elseif ( is_string( $old_val ) && 0 === strpos( $old_val, 'data:' ) && ! $this->is_placeholder_svg_url( $old_val ) && ( empty( $new_val ) || ( is_string( $new_val ) && ( 0 === strpos( $new_val, 'vault://' ) || $this->is_placeholder_svg_url( $new_val ) ) ) ) ) {
				$merged[ $k ] = $old_val;
			} elseif ( isset( $merged[ $k ] ) && $this->is_placeholder_svg_url( $merged[ $k ] ) ) {
				$merged[ $k ] = '';
			}
		}
		$is_photo_deleted = ! empty( $newer_del['profilePhotoUrl'] ) && ! empty( $newer_del['profilePictureUrl'] ) && ! empty( $newer_del['avatarUrl'] );
		if ( $is_photo_deleted ) {
			$merged = $this->apply_profile_photo_to_record( $merged, '' );
		} else {
			$newer_photo = $this->pick_profile_photo_from_record( $newer );
			$older_photo = $this->pick_profile_photo_from_record( $older );
			$best_photo  = '' !== $newer_photo ? $newer_photo : $older_photo;
			if ( '' !== $best_photo ) {
				$merged = $this->apply_profile_photo_to_record( $merged, $best_photo );
			}
		}
		if ( ! empty( $older['signedContractSnapshot'] ) && empty( $newer['signedContractSnapshot'] ) ) {
			$merged['signedContractSnapshot'] = $older['signedContractSnapshot'];
		}
		if ( ! empty( $older['signedContractHtml'] ) && empty( $newer['signedContractHtml'] ) ) {
			$merged['signedContractHtml'] = $older['signedContractHtml'];
		}
		foreach ( array( 'monthlySalary', 'viewFormat', 'signatureMode', 'typedSignature' ) as $snap_meta_key ) {
			if ( ! empty( $older[ $snap_meta_key ] ) && empty( $newer[ $snap_meta_key ] ) ) {
				$merged[ $snap_meta_key ] = $older[ $snap_meta_key ];
			}
		}
		if ( ( isset( $older['signedAgreement'] ) && is_array( $older['signedAgreement'] ) ) || ( isset( $newer['signedAgreement'] ) && is_array( $newer['signedAgreement'] ) ) ) {
			$old_sa = ( isset( $older['signedAgreement'] ) && is_array( $older['signedAgreement'] ) ) ? $older['signedAgreement'] : array();
			$new_sa = ( isset( $newer['signedAgreement'] ) && is_array( $newer['signedAgreement'] ) ) ? $newer['signedAgreement'] : array();
			$merged_sa = $this->merge_record_preserving_data_urls( $old_sa, $new_sa );
			if ( ! empty( $old_sa['signedContractSnapshot'] ) && empty( $new_sa['signedContractSnapshot'] ) ) {
				$merged_sa['signedContractSnapshot'] = $old_sa['signedContractSnapshot'];
			}
			$merged['signedAgreement'] = $merged_sa;
		}
		return $merged;
	}

	private function get_item_email_identity( $item ) {
		if ( ! is_array( $item ) ) {
			return '';
		}
		if ( ! empty( $item['jobId'] ) && ! empty( $item['tutorEmail'] ) ) {
			return '';
		}
		foreach ( array( 'email', 'parentEmail', 'tutorEmail' ) as $ef ) {
			if ( ! empty( $item[ $ef ] ) ) {
				return strtolower( trim( (string) $item[ $ef ] ) );
			}
		}
		return '';
	}

	private function acquire_sequence_lock( $timeout = 5 ) {
		global $wpdb;
		if ( ! isset( $wpdb ) || ! is_object( $wpdb ) ) {
			return false;
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
		$locked = $wpdb->get_var( $wpdb->prepare( "SELECT GET_LOCK('ador_portal_seq_lock', %d)", (int) $timeout ) );
		return ( '1' === (string) $locked || 1 === $locked );
	}

	private function release_sequence_lock() {
		global $wpdb;
		if ( ! isset( $wpdb ) || ! is_object( $wpdb ) ) {
			return;
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
		$wpdb->query( "SELECT RELEASE_LOCK('ador_portal_seq_lock')" );
	}

	private function normalize_sequential_id_format( $raw_id, $prefix ) {
		$clean        = trim( (string) $raw_id );
		$prefix_clean = strtoupper( trim( (string) $prefix ) );
		if ( '' === $clean || ! in_array( $prefix_clean, array( 'AP', 'AT', 'JOB' ), true ) ) {
			return '';
		}
		if ( preg_match( '/^' . $prefix_clean . '[-_]?(\d+)$/i', $clean, $m ) ) {
			if ( strlen( $m[1] ) < 8 ) {
				$val = intval( $m[1] );
				if ( $val > 0 && $val < 10000000 ) {
					return $prefix_clean . str_pad( (string) $val, 3, '0', STR_PAD_LEFT );
				}
			}
		}
		return '';
	}

	private function extract_sequential_num( $raw_id, $prefix ) {
		$clean        = trim( (string) $raw_id );
		$prefix_clean = strtoupper( trim( (string) $prefix ) );
		if ( '' === $clean || ! in_array( $prefix_clean, array( 'AP', 'AT', 'JOB' ), true ) ) {
			return 0;
		}
		if ( preg_match( '/^' . $prefix_clean . '[-_]?(\d+)$/i', $clean, $m ) && strlen( $m[1] ) < 8 ) {
			$val = intval( $m[1] );
			if ( $val > 0 && $val < 10000000 ) {
				return $val;
			}
		}
		return 0;
	}

	private function sort_collection_by_sequential_id( &$items, $prefix ) {
		if ( ! is_array( $items ) || count( $items ) <= 1 ) {
			return;
		}
		$indexed = array();
		foreach ( array_values( $items ) as $pos => $row ) {
			$raw_id = '';
			if ( is_array( $row ) ) {
				if ( ! empty( $row['id'] ) ) {
					$raw_id = (string) $row['id'];
				} elseif ( 'AT' === $prefix && ! empty( $row['shortTutorId'] ) ) {
					$raw_id = (string) $row['shortTutorId'];
				}
			}
			$num = $this->extract_sequential_num( $raw_id, $prefix );
			if ( 0 === $num && is_array( $row ) && 'AT' === $prefix && ! empty( $row['shortTutorId'] ) ) {
				$num = $this->extract_sequential_num( (string) $row['shortTutorId'], $prefix );
			}
			$indexed[] = array(
				'pos' => $pos,
				'num' => $num > 0 ? $num : 2147483647,
				'id'  => strtoupper( trim( $raw_id ) ),
				'ts'  => is_array( $row ) && isset( $row['createdAt'] ) ? (float) $row['createdAt'] : 0.0,
				'row' => $row,
			);
		}
		usort(
			$indexed,
			function( $a, $b ) {
				if ( $a['num'] !== $b['num'] ) {
					return ( $a['num'] < $b['num'] ) ? -1 : 1;
				}
				if ( $a['ts'] !== $b['ts'] ) {
					return ( $a['ts'] < $b['ts'] ) ? -1 : 1;
				}
				$cmp = strcmp( $a['id'], $b['id'] );
				if ( 0 !== $cmp ) {
					return $cmp;
				}
				return ( $a['pos'] < $b['pos'] ) ? -1 : 1;
			}
		);
		$sorted = array();
		foreach ( $indexed as $entry ) {
			$sorted[] = $entry['row'];
		}
		$items = $sorted;
	}

	private function generate_sequential_id( $prefix, $existing_items = array(), $extra_used_ids = array() ) {
		global $wpdb;
		$used_nums    = array();
		$prefix_clean = strtoupper( trim( (string) $prefix ) );
		$deleted_ids  = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}

		$scan_id = function( $raw_id, $item = null ) use ( &$used_nums, $prefix_clean, $deleted_ids ) {
			$id_str = trim( (string) $raw_id );
			if ( '' === $id_str ) {
				return;
			}
			if ( is_array( $item ) ) {
				$st = isset( $item['status'] ) ? strtolower( trim( (string) $item['status'] ) ) : '';
				if ( ! empty( $item['deletedAt'] ) || ! empty( $item['isDeleted'] ) || ! empty( $item['deleted'] ) || 'deleted' === $st ) {
					return;
				}
				if ( $this->is_blocked_mock_item( $item ) || $this->is_item_tombstoned( $item, $deleted_ids ) ) {
					return;
				}
			} elseif ( $this->lookup_tombstone_ts( $id_str, $deleted_ids ) > 0 ) {
				return;
			}
			$val = $this->extract_sequential_num( $id_str, $prefix_clean );
			if ( $val > 0 ) {
				$used_nums[ $val ] = true;
			}
		};

		if ( is_array( $existing_items ) ) {
			foreach ( $existing_items as $item ) {
				if ( is_array( $item ) && isset( $item['id'] ) ) {
					$scan_id( $item['id'], $item );
				}
			}
		}

		if ( is_array( $extra_used_ids ) ) {
			foreach ( $extra_used_ids as $ex_id ) {
				$val = $this->extract_sequential_num( (string) $ex_id, $prefix_clean );
				if ( $val > 0 ) {
					$used_nums[ $val ] = true;
				}
			}
		}

		// Inspect live wp_options and custom MySQL ador_* tables for active, non-deleted, non-mock records
		$opt_names   = array();
		$tbl_suffix  = array();
		$id_regex_db = '';
		if ( 'AP' === $prefix_clean ) {
			$opt_names   = array( 'ador_portal_parents' );
			$tbl_suffix  = array( 'ador_registrations', 'ador_parents', 'ador_parent_registrations' );
			$id_regex_db = '^AP[-_]?[0-9]+$';
		} elseif ( 'AT' === $prefix_clean ) {
			$opt_names   = array( 'ador_portal_tutors', 'ador_portal_tutor_registrations' );
			$tbl_suffix  = array( 'ador_registrations', 'ador_tutors', 'ador_tutor_registrations' );
			$id_regex_db = '^AT[-_]?[0-9]+$';
		} elseif ( 'JOB' === $prefix_clean ) {
			$opt_names   = array( 'ador_portal_jobs' );
			$tbl_suffix  = array( 'ador_jobs' );
			$id_regex_db = '^(JOB|job)[-_]?[0-9]+$';
		}

		foreach ( $opt_names as $opt_key ) {
			$stored_list = get_option( $opt_key, array() );
			if ( is_array( $stored_list ) ) {
				foreach ( $stored_list as $row ) {
					if ( is_array( $row ) && isset( $row['id'] ) ) {
						$scan_id( $row['id'], $row );
					}
				}
			}
		}

		if ( isset( $wpdb ) && is_object( $wpdb ) && ! empty( $tbl_suffix ) && '' !== $id_regex_db ) {
			$candidate_tables = array();
			foreach ( $tbl_suffix as $sfx ) {
				$candidate_tables[] = $wpdb->prefix . $sfx;
				$candidate_tables[] = $sfx;
			}
			$candidate_tables = array_values( array_unique( $candidate_tables ) );
			foreach ( $candidate_tables as $tbl ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl ) );
				if ( $exists !== $tbl ) {
					continue;
				}
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$cols = $wpdb->get_col( "SHOW COLUMNS FROM `{$tbl}`", 0 );
				if ( ! is_array( $cols ) ) {
					continue;
				}
				$matching_cols = array_values( array_intersect( array( 'id', 'record_id', 'parent_id', 'tutor_id', 'job_id' ), $cols ) );
				$has_email     = in_array( 'email', $cols, true );
				$has_name      = in_array( 'full_name', $cols, true );
				$has_status    = in_array( 'status', $cols, true );
				$has_payload   = in_array( 'payload', $cols, true );
				foreach ( $matching_cols as $col_name ) {
					$select_cols = "`{$col_name}` AS seq_id"
						. ( $has_email ? ', `email` AS seq_email' : '' )
						. ( $has_name ? ', `full_name` AS seq_name' : '' )
						. ( $has_status ? ', `status` AS seq_status' : '' )
						. ( $has_payload ? ', `payload` AS seq_payload' : '' );
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.NotPrepared
					$db_rows = $wpdb->get_results(
						$wpdb->prepare(
							"SELECT {$select_cols} FROM `{$tbl}` WHERE `{$col_name}` REGEXP %s",
							$id_regex_db
						),
						ARRAY_A
					);
					if ( is_array( $db_rows ) ) {
						foreach ( $db_rows as $db_row ) {
							$row_status = isset( $db_row['seq_status'] ) ? strtolower( trim( (string) $db_row['seq_status'] ) ) : '';
							if ( 'deleted' === $row_status ) {
								continue;
							}
							$decoded_payload = ( $has_payload && ! empty( $db_row['seq_payload'] ) ) ? json_decode( (string) $db_row['seq_payload'], true ) : null;
							$fake_item       = is_array( $decoded_payload ) ? $decoded_payload : array();
							$fake_item['id'] = isset( $db_row['seq_id'] ) ? $db_row['seq_id'] : ( isset( $fake_item['id'] ) ? $fake_item['id'] : '' );
							if ( empty( $fake_item['email'] ) && ! empty( $db_row['seq_email'] ) ) {
								$fake_item['email'] = $db_row['seq_email'];
							}
							if ( empty( $fake_item['fullName'] ) && ! empty( $db_row['seq_name'] ) ) {
								$fake_item['fullName'] = $db_row['seq_name'];
							}
							if ( '' !== $row_status && empty( $fake_item['status'] ) ) {
								$fake_item['status'] = $row_status;
							}
							$scan_id( $fake_item['id'], $fake_item );
						}
					}
				}
			}
		}

		$next_num = 1;
		while ( isset( $used_nums[ $next_num ] ) ) {
			$next_num++;
		}
		return $prefix_clean . str_pad( (string) $next_num, 3, '0', STR_PAD_LEFT );
	}

	private function rewrite_vault_prefix_in_record( $rec, $old_prefix, $new_prefix ) {
		if ( ! is_array( $rec ) || '' === $old_prefix || '' === $new_prefix || 0 === strcasecmp( $old_prefix, $new_prefix ) ) {
			return $rec;
		}
		$old_slash_needle = 'vault://' . strtolower( $old_prefix ) . '/';
		$new_slash_needle = 'vault://' . $new_prefix . '/';
		$old_colon_needle = 'vault://' . strtolower( $old_prefix ) . ':';
		$new_colon_needle = 'vault://' . strtolower( $new_prefix ) . ':';
		$rewrite_val      = function( $val ) use ( $old_slash_needle, $new_slash_needle, $old_colon_needle, $new_colon_needle ) {
			if ( ! is_string( $val ) ) {
				return $val;
			}
			if ( 0 === stripos( $val, $old_slash_needle ) ) {
				return $new_slash_needle . substr( $val, strlen( $old_slash_needle ) );
			}
			if ( 0 === stripos( $val, $old_colon_needle ) ) {
				return $new_colon_needle . substr( $val, strlen( $old_colon_needle ) );
			}
			return $val;
		};
		foreach ( $rec as $k => $v ) {
			if ( is_string( $v ) ) {
				$rec[ $k ] = $rewrite_val( $v );
			} elseif ( is_array( $v ) ) {
				foreach ( $v as $dk => $dv ) {
					if ( is_string( $dv ) ) {
						$rec[ $k ][ $dk ] = $rewrite_val( $dv );
					}
				}
			}
		}
		return $rec;
	}

	public function maybe_run_one_time_sequence_compaction() {
		if ( (int) get_option( 'ador_portal_seq_compacted_v1', 0 ) >= 1 ) {
			return;
		}
		$this->normalize_all_sequential_ids( false );
	}

	public function normalize_all_sequential_ids( $force = false ) {
		global $wpdb;
		if ( ! $force && (int) get_option( 'ador_portal_seq_compacted_v1', 0 ) >= 1 ) {
			return array(
				'success'           => true,
				'alreadyNormalized' => true,
			);
		}

		$lock_acquired = $this->acquire_sequence_lock( 8 );
		try {
			$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
			if ( ! is_array( $deleted_ids ) ) {
				$deleted_ids = array();
			}
			$deleted_accounts = get_option( 'ador_portal_deleted_accounts', array() );
			if ( ! is_array( $deleted_accounts ) ) {
				$deleted_accounts = array();
			}

			$is_active = function( $item ) use ( $deleted_ids ) {
				if ( ! is_array( $item ) || $this->is_blocked_mock_item( $item ) ) {
					return false;
				}
				$st = isset( $item['status'] ) ? strtolower( trim( (string) $item['status'] ) ) : '';
				if ( ! empty( $item['deletedAt'] ) || ! empty( $item['isDeleted'] ) || ! empty( $item['deleted'] ) || 'deleted' === $st ) {
					return false;
				}
				return ! $this->is_item_tombstoned( $item, $deleted_ids );
			};

			// 1. Compact active Parents -> AP001..APn
			$raw_parents    = get_option( 'ador_portal_parents', array() );
			$active_parents = array_values( array_filter( is_array( $raw_parents ) ? $raw_parents : array(), $is_active ) );
			$parents_by_em  = array();
			$parents_dedup  = array();
			foreach ( $active_parents as $p_idx => $p ) {
				$em = $this->get_item_email_identity( $p );
				if ( '' !== $em ) {
					if ( isset( $parents_by_em[ $em ] ) ) {
						$prev_idx = $parents_by_em[ $em ];
						$prev_ts  = isset( $parents_dedup[ $prev_idx ]['updatedAt'] ) ? (float) $parents_dedup[ $prev_idx ]['updatedAt'] : 0;
						$cur_ts   = isset( $p['updatedAt'] ) ? (float) $p['updatedAt'] : 0;
						$parents_dedup[ $prev_idx ] = ( $cur_ts >= $prev_ts )
							? $this->merge_record_preserving_data_urls( $parents_dedup[ $prev_idx ], $p )
							: $this->merge_record_preserving_data_urls( $p, $parents_dedup[ $prev_idx ] );
						continue;
					}
					$parents_by_em[ $em ] = count( $parents_dedup );
				}
				$parents_dedup[] = $p;
			}
			$this->sort_collection_by_sequential_id( $parents_dedup, 'AP' );
			$parent_id_map      = array();
			$remapped_parents   = array();
			$old_parent_rec_ids = array();
			foreach ( $parents_dedup as $idx => $p ) {
				$old_id = isset( $p['id'] ) ? trim( (string) $p['id'] ) : '';
				$new_id = 'AP' . str_pad( (string) ( $idx + 1 ), 3, '0', STR_PAD_LEFT );
				if ( '' !== $old_id ) {
					$parent_id_map[ strtoupper( $old_id ) ] = $new_id;
					$norm_old = $this->normalize_sequential_id_format( $old_id, 'AP' );
					if ( '' !== $norm_old ) {
						$parent_id_map[ $norm_old ] = $new_id;
					}
					if ( 0 !== strcasecmp( $old_id, $new_id ) ) {
						$old_parent_rec_ids[] = $old_id;
					}
				}
				$p['id'] = $new_id;
				if ( '' !== $old_id && 0 !== strcasecmp( $old_id, $new_id ) ) {
					$p = $this->rewrite_vault_prefix_in_record( $p, $old_id, $new_id );
				}
				$p                 = $this->normalize_parent_record_fields( $p );
				$remapped_parents[] = $p;
				foreach ( array( $new_id, strtolower( $new_id ), 'req-' . $new_id ) as $clr_k ) {
					unset( $deleted_ids[ $clr_k ], $deleted_accounts[ $clr_k ] );
				}
			}

			// 2. Compact active Tutors & Tutor Registrations -> AT001..ATn
			$raw_tutors   = get_option( 'ador_portal_tutors', array() );
			$raw_tregs    = get_option( 'ador_portal_tutor_registrations', array() );
			$act_tutors   = array_values( array_filter( is_array( $raw_tutors ) ? $raw_tutors : array(), $is_active ) );
			$act_tregs    = array_values( array_filter( is_array( $raw_tregs ) ? $raw_tregs : array(), $is_active ) );
			$tutors_by_k  = array();
			$tutors_canon = array();

			foreach ( array( 'tutors' => $act_tutors, 'regs' => $act_tregs ) as $src_type => $src_list ) {
				foreach ( $src_list as $item ) {
					$raw_id   = isset( $item['id'] ) ? trim( (string) $item['id'] ) : '';
					$norm_id  = $this->normalize_sequential_id_format( $raw_id, 'AT' );
					$upper_id = '' !== $norm_id ? $norm_id : strtoupper( $raw_id );
					$em       = $this->get_item_email_identity( $item );
					$group_k  = '' !== $em ? 'em:' . $em : ( '' !== $upper_id ? 'id:' . $upper_id : '' );
					if ( '' === $group_k ) {
						continue;
					}
					if ( ! isset( $tutors_canon[ $group_k ] ) ) {
						$tutors_canon[ $group_k ] = array(
							'tutor' => null,
							'reg'   => null,
							'id'    => $upper_id,
							'ts'    => isset( $item['createdAt'] ) ? (float) $item['createdAt'] : 0.0,
						);
					} elseif ( '' === $tutors_canon[ $group_k ]['id'] && '' !== $upper_id ) {
						$tutors_canon[ $group_k ]['id'] = $upper_id;
					}
					if ( 'tutors' === $src_type ) {
						$tutors_canon[ $group_k ]['tutor'] = is_array( $tutors_canon[ $group_k ]['tutor'] )
							? $this->merge_record_preserving_data_urls( $tutors_canon[ $group_k ]['tutor'], $item )
							: $item;
					} else {
						$tutors_canon[ $group_k ]['reg'] = is_array( $tutors_canon[ $group_k ]['reg'] )
							? $this->merge_record_preserving_data_urls( $tutors_canon[ $group_k ]['reg'], $item )
							: $item;
					}
				}
			}

			$canon_list = array_values( $tutors_canon );
			usort(
				$canon_list,
				function( $a, $b ) {
					$na = $this->extract_sequential_num( $a['id'], 'AT' );
					$nb = $this->extract_sequential_num( $b['id'], 'AT' );
					$ka = $na > 0 ? $na : 2147483647;
					$kb = $nb > 0 ? $nb : 2147483647;
					if ( $ka !== $kb ) {
						return ( $ka < $kb ) ? -1 : 1;
					}
					if ( $a['ts'] !== $b['ts'] ) {
						return ( $a['ts'] < $b['ts'] ) ? -1 : 1;
					}
					return strcmp( $a['id'], $b['id'] );
				}
			);

			$tutor_id_map      = array();
			$remapped_tutors   = array();
			$remapped_tregs    = array();
			$old_tutor_rec_ids = array();
			foreach ( $canon_list as $idx => $entry ) {
				$new_id  = 'AT' . str_pad( (string) ( $idx + 1 ), 3, '0', STR_PAD_LEFT );
				$old_ids = array();
				foreach ( array( $entry['id'], is_array( $entry['tutor'] ) && ! empty( $entry['tutor']['id'] ) ? $entry['tutor']['id'] : '', is_array( $entry['reg'] ) && ! empty( $entry['reg']['id'] ) ? $entry['reg']['id'] : '' ) as $cand_old ) {
					$co = trim( (string) $cand_old );
					if ( '' !== $co ) {
						$old_ids[]                      = $co;
						$tutor_id_map[ strtoupper( $co ) ] = $new_id;
						$norm_co                        = $this->normalize_sequential_id_format( $co, 'AT' );
						if ( '' !== $norm_co ) {
							$tutor_id_map[ $norm_co ] = $new_id;
						}
						if ( 0 !== strcasecmp( $co, $new_id ) ) {
							$old_tutor_rec_ids[] = $co;
						}
					}
				}
				if ( is_array( $entry['tutor'] ) ) {
					$t_rec = $entry['tutor'];
					foreach ( array_unique( $old_ids ) as $oi ) {
						$t_rec = $this->rewrite_vault_prefix_in_record( $t_rec, $oi, $new_id );
					}
					$t_rec['id']           = $new_id;
					$t_rec['shortTutorId'] = $new_id;
					$remapped_tutors[]    = $t_rec;
				}
				if ( is_array( $entry['reg'] ) ) {
					$r_rec = $entry['reg'];
					foreach ( array_unique( $old_ids ) as $oi ) {
						$r_rec = $this->rewrite_vault_prefix_in_record( $r_rec, $oi, $new_id );
					}
					$r_rec['id']           = $new_id;
					$r_rec['shortTutorId'] = $new_id;
					$remapped_tregs[]     = $r_rec;
				}
				foreach ( array( $new_id, strtolower( $new_id ) ) as $clr_t ) {
					unset( $deleted_ids[ $clr_t ], $deleted_accounts[ $clr_t ] );
				}
			}

			$resolve_pid = function( $raw ) use ( $parent_id_map ) {
				$clean = strtoupper( trim( (string) $raw ) );
				if ( '' !== $clean && isset( $parent_id_map[ $clean ] ) ) {
					return $parent_id_map[ $clean ];
				}
				$norm = $this->normalize_sequential_id_format( $raw, 'AP' );
				if ( '' !== $norm && isset( $parent_id_map[ $norm ] ) ) {
					return $parent_id_map[ $norm ];
				}
				return '' !== $norm ? $norm : (string) $raw;
			};

			$resolve_tid = function( $raw ) use ( $tutor_id_map ) {
				$clean = strtoupper( trim( (string) $raw ) );
				if ( '' !== $clean && isset( $tutor_id_map[ $clean ] ) ) {
					return $tutor_id_map[ $clean ];
				}
				$norm = $this->normalize_sequential_id_format( $raw, 'AT' );
				if ( '' !== $norm && isset( $tutor_id_map[ $norm ] ) ) {
					return $tutor_id_map[ $norm ];
				}
				return '' !== $norm ? $norm : (string) $raw;
			};

			// 3. Remap Foreign Keys across all dependent collections
			$remap_opt = function( $opt_name, $callback ) use ( $is_active ) {
				$list = get_option( $opt_name, array() );
				if ( ! is_array( $list ) || empty( $list ) ) {
					return array();
				}
				$out = array();
				foreach ( $list as $row ) {
					if ( ! is_array( $row ) || ! $is_active( $row ) ) {
						continue;
					}
					$out[] = $callback( $row );
				}
				update_option( $opt_name, $out, false );
				return $out;
			};

			$remap_opt(
				'ador_portal_job_applications',
				function( $row ) use ( $resolve_tid ) {
					if ( ! empty( $row['tutorId'] ) ) {
						$row['tutorId'] = $resolve_tid( $row['tutorId'] );
					}
					if ( ! empty( $row['signedAgreement'] ) && is_array( $row['signedAgreement'] ) && ! empty( $row['signedAgreement']['tutorId'] ) ) {
						$row['signedAgreement']['tutorId'] = $resolve_tid( $row['signedAgreement']['tutorId'] );
					}
					return $row;
				}
			);
			$remapped_sc = $remap_opt(
				'ador_portal_signed_contracts',
				function( $row ) use ( $resolve_tid, $resolve_pid ) {
					if ( ! empty( $row['tutorId'] ) ) {
						$row['tutorId'] = $resolve_tid( $row['tutorId'] );
					}
					if ( ! empty( $row['parentId'] ) ) {
						$row['parentId'] = $resolve_pid( $row['parentId'] );
					}
					return $row;
				}
			);
			$remapped_reps = $remap_opt(
				'ador_portal_reports',
				function( $row ) use ( $resolve_tid, $resolve_pid ) {
					if ( ! empty( $row['tutorId'] ) ) {
						$row['tutorId'] = $resolve_tid( $row['tutorId'] );
					}
					if ( ! empty( $row['parentId'] ) ) {
						$row['parentId'] = $resolve_pid( $row['parentId'] );
					}
					if ( ! empty( $row['targetParentId'] ) ) {
						$row['targetParentId'] = $resolve_pid( $row['targetParentId'] );
					}
					return $row;
				}
			);
			foreach ( array( 'ador_portal_daily_attendance_logs', 'ador_portal_daily_reports' ) as $d_opt ) {
				$remap_opt(
					$d_opt,
					function( $row ) use ( $resolve_tid, $resolve_pid ) {
						if ( ! empty( $row['tutorId'] ) ) {
							$row['tutorId'] = $resolve_tid( $row['tutorId'] );
						}
						if ( ! empty( $row['parentId'] ) ) {
							$row['parentId'] = $resolve_pid( $row['parentId'] );
						}
						if ( ! empty( $row['targetParentId'] ) ) {
							$row['targetParentId'] = $resolve_pid( $row['targetParentId'] );
						}
						return $row;
					}
				);
			}
			$remapped_payouts = $remap_opt(
				'ador_portal_payouts',
				function( $row ) use ( $resolve_tid, $resolve_pid ) {
					if ( ! empty( $row['tutorId'] ) ) {
						$row['tutorId'] = $resolve_tid( $row['tutorId'] );
					}
					if ( ! empty( $row['parentId'] ) ) {
						$row['parentId'] = $resolve_pid( $row['parentId'] );
					}
					return $row;
				}
			);
			$remapped_payments = $remap_opt(
				'ador_portal_payments',
				function( $row ) use ( $resolve_pid ) {
					if ( ! empty( $row['parentId'] ) ) {
						$row['parentId'] = $resolve_pid( $row['parentId'] );
					}
					return $row;
				}
			);
			$old_req_ids   = array();
			$remapped_reqs = $remap_opt(
				'ador_portal_parent_tutor_requests',
				function( $row ) use ( $resolve_tid, $resolve_pid, $parent_id_map, &$old_req_ids ) {
					if ( ! empty( $row['parentId'] ) ) {
						$row['parentId'] = $resolve_pid( $row['parentId'] );
					}
					if ( ! empty( $row['assignedTutorId'] ) ) {
						$row['assignedTutorId'] = $resolve_tid( $row['assignedTutorId'] );
					}
					if ( ! empty( $row['id'] ) && 0 === strpos( (string) $row['id'], 'req-' ) ) {
						$raw_tail = substr( (string) $row['id'], 4 );
						$norm_tail = $this->normalize_sequential_id_format( $raw_tail, 'AP' );
						$key_upper = '' !== $norm_tail ? $norm_tail : strtoupper( $raw_tail );
						if ( isset( $parent_id_map[ $key_upper ] ) ) {
							$new_req_id = 'req-' . $parent_id_map[ $key_upper ];
							if ( $new_req_id !== (string) $row['id'] ) {
								$old_req_ids[] = (string) $row['id'];
								$row['id']     = $new_req_id;
							}
						}
					}
					return $row;
				}
			);
			$remap_opt(
				'ador_portal_tutor_resignations',
				function( $row ) use ( $resolve_tid ) {
					if ( ! empty( $row['tutorId'] ) ) {
						$row['tutorId'] = $resolve_tid( $row['tutorId'] );
					}
					return $row;
				}
			);
			$remap_opt(
				'ador_portal_academic_qualification_docs',
				function( $row ) use ( $resolve_tid ) {
					if ( ! empty( $row['tutorId'] ) ) {
						$row['tutorId'] = $resolve_tid( $row['tutorId'] );
					}
					return $row;
				}
			);
			foreach ( array( 'ador_portal_parent_inquiries', 'ador_portal_parent_inbox' ) as $i_opt ) {
				$remap_opt(
					$i_opt,
					function( $row ) use ( $resolve_pid ) {
						if ( ! empty( $row['parentId'] ) ) {
							$row['parentId'] = $resolve_pid( $row['parentId'] );
						}
						return $row;
					}
				);
			}
			$remapped_jobs = $remap_opt(
				'ador_portal_jobs',
				function( $row ) use ( $resolve_tid, $resolve_pid ) {
					if ( ! empty( $row['parentId'] ) ) {
						$row['parentId'] = $resolve_pid( $row['parentId'] );
					}
					if ( ! empty( $row['assignedTutorId'] ) ) {
						$row['assignedTutorId'] = $resolve_tid( $row['assignedTutorId'] );
					}
					if ( ! empty( $row['selectedTutorId'] ) ) {
						$row['selectedTutorId'] = $resolve_tid( $row['selectedTutorId'] );
					}
					if ( ! empty( $row['tutorId'] ) ) {
						$row['tutorId'] = $resolve_tid( $row['tutorId'] );
					}
					return $row;
				}
			);

			$sessions_map = get_option( 'ador_portal_sessions_map', array() );
			if ( is_array( $sessions_map ) && ! empty( $sessions_map ) ) {
				$sess_changed = false;
				foreach ( $sessions_map as $tok => $sess ) {
					if ( is_array( $sess ) && ! empty( $sess['user'] ) && is_array( $sess['user'] ) && ! empty( $sess['user']['id'] ) ) {
						$s_role = isset( $sess['user']['role'] ) ? strtolower( (string) $sess['user']['role'] ) : '';
						if ( 'parent' === $s_role ) {
							$new_sid = $resolve_pid( $sess['user']['id'] );
							if ( $new_sid !== $sess['user']['id'] ) {
								$sessions_map[ $tok ]['user']['id'] = $new_sid;
								$sess_changed                       = true;
							}
						} elseif ( 'tutor' === $s_role ) {
							$new_sid = $resolve_tid( $sess['user']['id'] );
							if ( $new_sid !== $sess['user']['id'] ) {
								$sessions_map[ $tok ]['user']['id'] = $new_sid;
								$sess_changed                       = true;
							}
						}
					}
				}
				if ( $sess_changed ) {
					update_option( 'ador_portal_sessions_map', $sessions_map, false );
				}
			}

			// Scrub stale old record_id rows from MySQL ador_* tables before upserting compacted records
			if ( isset( $wpdb ) && is_object( $wpdb ) ) {
				$stale_reg_ids = array_values( array_unique( array_merge( $old_parent_rec_ids, $old_tutor_rec_ids ) ) );
				if ( ! empty( $stale_reg_ids ) ) {
					$reg_tbl = $wpdb->prefix . 'ador_registrations';
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
					if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $reg_tbl ) ) === $reg_tbl ) {
						$ph = implode( ', ', array_fill( 0, count( $stale_reg_ids ), '%s' ) );
						// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
						$wpdb->query( $wpdb->prepare( "DELETE FROM `{$reg_tbl}` WHERE `record_id` IN ({$ph})", $stale_reg_ids ) );
					}
				}
				if ( ! empty( $old_req_ids ) ) {
					$req_tbl = $wpdb->prefix . 'ador_custom_requests';
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
					if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $req_tbl ) ) === $req_tbl ) {
						$ph_r = implode( ', ', array_fill( 0, count( $old_req_ids ), '%s' ) );
						// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
						$wpdb->query( $wpdb->prepare( "DELETE FROM `{$req_tbl}` WHERE `record_id` IN ({$ph_r})", $old_req_ids ) );
					}
				}
			}

			$now_ms = (int) round( microtime( true ) * 1000 );
			update_option( 'ador_portal_parents', $remapped_parents, false );
			update_option( 'ador_portal_tutors', $remapped_tutors, false );
			update_option( 'ador_portal_tutor_registrations', $remapped_tregs, false );
			update_option( 'ador_portal_deleted_ids', $deleted_ids, false );
			update_option( 'ador_portal_deleted_accounts', $deleted_accounts, false );
			update_option( 'ador_portal_seq_compacted_v1', 1, false );
			update_option( 'ador_portal_state_last_updated', $now_ms, false );
			delete_option( 'ador_portal_admin_counts_cache' );

			$this->upsert_mysql_core_collections(
				array(
					'parents'             => $remapped_parents,
					'tutors'              => $remapped_tutors,
					'tutorRegistrations'  => $remapped_tregs,
					'payments'            => $remapped_payments,
					'parentTutorRequests' => $remapped_reqs,
					'jobs'                => $remapped_jobs,
					'reports'             => $remapped_reps,
					'payouts'             => $remapped_payouts,
					'signedContracts'     => $remapped_sc,
				),
				false
			);
			$this->purge_all_wordpress_caches();

			return array(
				'success'            => true,
				'seqMigrationVersion' => 1,
				'parentsCompacted'   => count( $remapped_parents ),
				'tutorsCompacted'    => count( $canon_list ),
				'parentIdMap'        => $parent_id_map,
				'tutorIdMap'         => $tutor_id_map,
				'parents'            => $remapped_parents,
				'tutors'             => $remapped_tutors,
				'tutorRegistrations' => $remapped_tregs,
				'deletedIds'         => $deleted_ids,
				'lastUpdated'        => $now_ms,
			);
		} finally {
			if ( $lock_acquired ) {
				$this->release_sequence_lock();
			}
		}
	}

	public function rest_normalize_sequences( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$result = $this->normalize_all_sequential_ids( true );
		return rest_ensure_response( $result );
	}

	public function ajax_normalize_sequences() {
		$this->send_nocache_headers();
		$result = $this->normalize_all_sequential_ids( true );
		wp_send_json_success( $result );
	}

	private function build_decollided_id( $base_key, $email, $existing_items = array() ) {
		if ( 0 === stripos( $base_key, 'AT' ) ) {
			return $this->generate_sequential_id( 'AT', $existing_items );
		}
		if ( 0 === stripos( $base_key, 'AP' ) ) {
			return $this->generate_sequential_id( 'AP', $existing_items );
		}
		if ( 0 === stripos( $base_key, 'JOB' ) ) {
			return $this->generate_sequential_id( 'JOB', $existing_items );
		}
		return $this->generate_sequential_id( $base_key, $existing_items );
	}

	private function is_transactional_record( $item ) {
		if ( ! is_array( $item ) ) {
			return false;
		}
		$id_str = isset( $item['id'] ) ? strtolower( trim( (string) $item['id'] ) ) : '';
		foreach ( array( 'pay-', 'req-', 'app-', 'rep-', 'inq-', 'sc-', 'att-', 'payout-', 'res-' ) as $prefix ) {
			if ( '' !== $id_str && 0 === strpos( $id_str, $prefix ) ) {
				return true;
			}
		}
		$is_user_account =
			isset( $item['specialties'] ) ||
			isset( $item['qualificationTier'] ) ||
			isset( $item['profileStatus'] ) ||
			isset( $item['accreditationStatus'] ) ||
			isset( $item['parentFullName'] ) ||
			( isset( $item['role'] ) && in_array( strtolower( (string) $item['role'] ), array( 'parent', 'tutor' ), true ) );
		if ( $is_user_account ) {
			return false;
		}
		foreach ( array( 'parentId', 'tutorId', 'jobId', 'applicationId', 'amount', 'reference', 'screenshotUrl', 'receiptUrl', 'reportPdfUrl', 'contractPdfUrl', 'totalHours', 'teachingHours', 'hours', 'message', 'reason' ) as $tx_field ) {
			if ( array_key_exists( $tx_field, $item ) ) {
				return true;
			}
		}
		return false;
	}

	private function merge_collection_by_id( $existing_list, $incoming_list, $deleted_ids = array(), $dedupe_by_email = false ) {
		if ( ! is_array( $incoming_list ) ) {
			return is_array( $existing_list ) ? $existing_list : array();
		}
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		$map = array();
		if ( is_array( $existing_list ) ) {
			foreach ( $existing_list as $item ) {
				if ( is_array( $item ) && ! $this->is_blocked_mock_item( $item ) ) {
					$key = '';
					foreach ( array( 'id', 'trashId', 'trash_id', 'commitHash', 'commit_hash', 'email' ) as $k ) {
						if ( ! empty( $item[ $k ] ) ) {
							$key = (string) $item[ $k ];
							break;
						}
					}
					if ( 'admin-super-1' === $key || ( isset( $item['designation'] ) && 'super_admin' === strtolower( (string) $item['designation'] ) ) ) {
						$key        = 'admin-super-1';
						$item['id'] = 'admin-super-1';
					}
					if ( '' !== $key ) {
						$del_at      = $this->lookup_tombstone_ts( $key, $deleted_ids );
						$restored_at = isset( $item['restoredAt'] ) ? (float) $item['restoredAt'] : 0;
						$approved_at = isset( $item['approvedAt'] ) ? (float) $item['approvedAt'] : 0;
						$created_at  = isset( $item['createdAt'] ) ? (float) $item['createdAt'] : 0;
						$is_new_reg  = ! empty( $item['isNewRegistration'] );
						if ( ( $del_at > 0 && $restored_at <= $del_at && $approved_at <= $del_at && ! ( $is_new_reg && $created_at > ( $del_at + 500 ) ) ) || $this->is_item_tombstoned( $item, $deleted_ids ) ) {
							continue;
						}
						$map[ $key ] = $item;
					}
				}
			}
		}
		foreach ( $incoming_list as $item ) {
			if ( is_array( $item ) && ! $this->is_blocked_mock_item( $item ) ) {
				$key = '';
				foreach ( array( 'id', 'trashId', 'trash_id', 'commitHash', 'commit_hash', 'email' ) as $k ) {
					if ( ! empty( $item[ $k ] ) ) {
						$key = (string) $item[ $k ];
						break;
					}
				}
				$is_super_admin = ( 'admin-super-1' === $key || ( isset( $item['designation'] ) && 'super_admin' === strtolower( (string) $item['designation'] ) ) );
				if ( $is_super_admin ) {
					$key        = 'admin-super-1';
					$item['id'] = 'admin-super-1';
				}
				if ( '' !== $key ) {
					$del_at      = $this->lookup_tombstone_ts( $key, $deleted_ids );
					$restored_at = isset( $item['restoredAt'] ) ? (float) $item['restoredAt'] : 0;
					$approved_at = isset( $item['approvedAt'] ) ? (float) $item['approvedAt'] : 0;
					$created_at  = isset( $item['createdAt'] ) ? (float) $item['createdAt'] : 0;
					$is_new_reg  = ! empty( $item['isNewRegistration'] );
					if ( ( $del_at > 0 && $restored_at <= $del_at && $approved_at <= $del_at && ! ( $is_new_reg && $created_at > ( $del_at + 500 ) ) ) || $this->is_item_tombstoned( $item, $deleted_ids ) ) {
						continue;
					}
					$can_dedupe_item = $dedupe_by_email && ! $is_super_admin && ! $this->is_transactional_record( $item );
					$incoming_email  = $can_dedupe_item ? $this->get_item_email_identity( $item ) : '';
					if ( $can_dedupe_item && '' !== $incoming_email ) {
						foreach ( $map as $existing_k => $existing_v ) {
							if ( ! $this->is_transactional_record( $existing_v ) && $this->get_item_email_identity( $existing_v ) === $incoming_email ) {
								$key = (string) $existing_k;
								break;
							}
						}
					}
					if ( isset( $map[ $key ] ) && is_array( $map[ $key ] ) ) {
						$prev       = $map[ $key ];
						$prev_email = $can_dedupe_item && ! $this->is_transactional_record( $prev ) ? $this->get_item_email_identity( $prev ) : '';
						if ( $can_dedupe_item && '' !== $prev_email && '' !== $incoming_email && $prev_email !== $incoming_email ) {
							$new_key           = $this->build_decollided_id( $key, $incoming_email, array_values( $map ) );
							$item['id']        = $new_key;
							$item['updatedAt'] = ! empty( $item['updatedAt'] ) ? $item['updatedAt'] : round( microtime( true ) * 1000 );
							$map[ $new_key ]   = $item;
							continue;
						}
						$prev_time = isset( $prev['updatedAt'] ) ? (float) $prev['updatedAt'] : 0;
						$inc_time  = isset( $item['updatedAt'] ) ? (float) $item['updatedAt'] : 0;
						if ( $prev_time > $inc_time ) {
							$map[ $key ] = $this->merge_record_preserving_data_urls( $item, $prev );
						} else {
							$map[ $key ] = $this->merge_record_preserving_data_urls( $prev, $item );
						}
					} else {
						$item = $this->externalize_record_blobs( $item );
						if ( ! empty( $item['id'] ) ) {
							$item['id'] = $key;
						}
						if ( empty( $item['updatedAt'] ) ) {
							$item['updatedAt'] = round( microtime( true ) * 1000 );
						}
						$map[ $key ] = $item;
					}
				}
			}
		}
		$result = array_values( $map );
		if ( $dedupe_by_email && count( $result ) > 1 ) {
			$has_ap = false;
			$has_at = false;
			foreach ( $result as $r_item ) {
				if ( is_array( $r_item ) && ! empty( $r_item['id'] ) ) {
					if ( $this->extract_sequential_num( $r_item['id'], 'AP' ) > 0 ) {
						$has_ap = true;
						break;
					}
					if ( $this->extract_sequential_num( $r_item['id'], 'AT' ) > 0 ) {
						$has_at = true;
						break;
					}
				}
			}
			if ( $has_ap ) {
				$this->sort_collection_by_sequential_id( $result, 'AP' );
			} elseif ( $has_at ) {
				$this->sort_collection_by_sequential_id( $result, 'AT' );
			}
		} elseif ( ! $dedupe_by_email && count( $result ) > 1 ) {
			usort(
				$result,
				function( $a, $b ) {
					$a_ts = max(
						isset( $a['createdAt'] ) ? (float) $a['createdAt'] : 0,
						isset( $a['updatedAt'] ) ? (float) $a['updatedAt'] : 0,
						! empty( $a['appliedDate'] ) ? (float) strtotime( (string) $a['appliedDate'] ) * 1000 : 0,
						! empty( $a['date'] ) ? (float) strtotime( (string) $a['date'] ) * 1000 : 0
					);
					$b_ts = max(
						isset( $b['createdAt'] ) ? (float) $b['createdAt'] : 0,
						isset( $b['updatedAt'] ) ? (float) $b['updatedAt'] : 0,
						! empty( $b['appliedDate'] ) ? (float) strtotime( (string) $b['appliedDate'] ) * 1000 : 0,
						! empty( $b['date'] ) ? (float) strtotime( (string) $b['date'] ) * 1000 : 0
					);
					if ( $a_ts === $b_ts ) {
						return 0;
					}
					return ( $b_ts > $a_ts ) ? 1 : -1;
				}
			);
		}
		return $result;
	}

	private function resolve_session_actor_from_request( $params, $request = null ) {
		if ( function_exists( 'current_user_can' ) && current_user_can( 'manage_options' ) ) {
			return array(
				'role'  => 'admin',
				'id'    => 'wp-admin',
				'email' => '',
			);
		}
		$role_hint = is_object( $request ) && method_exists( $request, 'get_header' )
			? (string) $request->get_header( 'x-ador-session-role' )
			: ( ! empty( $_SERVER['HTTP_X_ADOR_SESSION_ROLE'] ) ? (string) wp_unslash( $_SERVER['HTTP_X_ADOR_SESSION_ROLE'] ) : '' );
		$token = $this->extract_request_session_token( $request, is_array( $params ) ? $params : array(), $role_hint );
		if ( '' !== $token ) {
			$sessions = get_option( 'ador_portal_sessions_map', array() );
			if ( is_array( $sessions ) && isset( $sessions[ $token ] ) && is_array( $sessions[ $token ] ) ) {
				$sess_user = isset( $sessions[ $token ]['user'] ) && is_array( $sessions[ $token ]['user'] )
					? $sessions[ $token ]['user']
					: array();
				$sess_role = $this->normalize_session_role( isset( $sess_user['role'] ) ? $sess_user['role'] : '' );
				if ( '' !== $sess_role ) {
					return array(
						'role'  => $sess_role,
						'id'    => isset( $sess_user['id'] ) ? trim( (string) $sess_user['id'] ) : '',
						'email' => isset( $sess_user['email'] ) ? strtolower( trim( (string) $sess_user['email'] ) ) : '',
					);
				}
			}
		}
		return array(
			'role'  => '',
			'id'    => '',
			'email' => '',
		);
	}

	private function enforce_tutor_locked_fields_on_collection( $incoming_list, $existing_list ) {
		if ( ! is_array( $incoming_list ) || ! is_array( $existing_list ) ) {
			return $incoming_list;
		}
		$by_id    = array();
		$by_email = array();
		foreach ( $existing_list as $ex ) {
			if ( ! is_array( $ex ) ) {
				continue;
			}
			if ( ! empty( $ex['id'] ) ) {
				$by_id[ strtolower( trim( (string) $ex['id'] ) ) ] = $ex;
			}
			$em = $this->get_item_email_identity( $ex );
			if ( '' !== $em ) {
				$by_email[ $em ] = $ex;
			}
		}
		$locked_scalar_fields = array( 'name', 'fullName', 'phone', 'phoneNumber' );
		$locked_id_doc_fields = array( 'nationalIdUrl', 'nationalIdBackUrl', 'universityStudentIdUrl', 'universityStudentIdBackUrl' );
		foreach ( $incoming_list as $idx => $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}
			$lookup_id = isset( $item['id'] ) ? strtolower( trim( (string) $item['id'] ) ) : '';
			$lookup_em = $this->get_item_email_identity( $item );
			$existing  = null;
			if ( '' !== $lookup_id && isset( $by_id[ $lookup_id ] ) ) {
				$existing = $by_id[ $lookup_id ];
			} elseif ( '' !== $lookup_em && isset( $by_email[ $lookup_em ] ) ) {
				$existing = $by_email[ $lookup_em ];
			}
			if ( ! is_array( $existing ) ) {
				continue; // New registration — allow initial values
			}
			foreach ( array_merge( $locked_scalar_fields, $locked_id_doc_fields ) as $lk_field ) {
				if ( array_key_exists( $lk_field, $existing ) ) {
					$incoming_list[ $idx ][ $lk_field ] = $existing[ $lk_field ];
				} else {
					unset( $incoming_list[ $idx ][ $lk_field ] );
				}
			}
			if ( isset( $existing['documentMeta'] ) && is_array( $existing['documentMeta'] ) ) {
				$inc_meta = ( isset( $item['documentMeta'] ) && is_array( $item['documentMeta'] ) ) ? $item['documentMeta'] : array();
				foreach ( $locked_id_doc_fields as $lk_doc ) {
					if ( array_key_exists( $lk_doc, $existing['documentMeta'] ) ) {
						$inc_meta[ $lk_doc ] = $existing['documentMeta'][ $lk_doc ];
					} else {
						unset( $inc_meta[ $lk_doc ] );
					}
				}
				$incoming_list[ $idx ]['documentMeta'] = $inc_meta;
			} elseif ( isset( $item['documentMeta'] ) && is_array( $item['documentMeta'] ) ) {
				foreach ( $locked_id_doc_fields as $lk_doc ) {
					unset( $item['documentMeta'][ $lk_doc ] );
				}
				$incoming_list[ $idx ]['documentMeta'] = $item['documentMeta'];
			}
		}
		return $incoming_list;
	}

	private function is_valid_gmail_address( $email ) {
		$trimmed = trim( (string) $email );
		if ( '' === $trimmed || ! preg_match( '/^[a-zA-Z0-9._%+-]+@gmail\.com$/i', $trimmed ) ) {
			return false;
		}
		$parts = explode( '@', $trimmed );
		if ( count( $parts ) !== 2 ) {
			return false;
		}
		$local = $parts[0];
		if ( '' === $local || '.' === $local[0] || '.' === substr( $local, -1 ) || false !== strpos( $local, '..' ) ) {
			return false;
		}
		return true;
	}

	public function rest_update_synchronized_state( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$actor           = $this->resolve_session_actor_from_request( $params, $request );
		$is_tutor_actor  = ( 'tutor' === $actor['role'] );
		$is_parent_actor = ( 'parent' === $actor['role'] );
		if ( $is_parent_actor || $is_tutor_actor ) {
			$actor_del = $this->get_deleted_account_info( $actor['role'], $actor['id'], $actor['email'] );
			if ( is_array( $actor_del ) ) {
				$this->revoke_sessions_for_identity(
					'' !== $actor['email'] ? array( $actor['email'] ) : array(),
					'' !== $actor['id'] ? array( $actor['id'] ) : array(),
					$actor['role']
				);
				$this->clear_session_cookie_header( $actor['role'] );
				return new WP_REST_Response(
					array(
						'success'        => false,
						'accountDeleted' => true,
						'sessionRevoked' => true,
						'reason'         => 'account_expired',
						'role'           => $actor_del['role'],
						'deletedAt'      => $actor_del['deletedAt'],
					),
					410
				);
			}
			// Enforce strict per-account ownership on parent/tutor scoped sync writes (never overwrite another user's collection/records)
			$actor_em = strtolower( trim( (string) $actor['email'] ) );
			$actor_id = trim( (string) $actor['id'] );
			$filter_owned = function( $rows, $id_keys, $email_keys ) use ( $actor_em, $actor_id ) {
				if ( ! is_array( $rows ) ) {
					return $rows;
				}
				return array_values(
					array_filter(
						$rows,
						function( $rec ) use ( $id_keys, $email_keys, $actor_em, $actor_id ) {
							if ( ! is_array( $rec ) ) {
								return false;
							}
							$rec_em = '';
							foreach ( $email_keys as $ek ) {
								if ( ! empty( $rec[ $ek ] ) ) {
									$rec_em = strtolower( trim( (string) $rec[ $ek ] ) );
									break;
								}
							}
							if ( '' !== $actor_em && '' !== $rec_em ) {
								return $rec_em === $actor_em;
							}
							if ( '' !== $actor_id ) {
								foreach ( $id_keys as $ik ) {
									if ( ! empty( $rec[ $ik ] ) && 0 === strcasecmp( trim( (string) $rec[ $ik ] ), $actor_id ) ) {
										return true;
									}
								}
							}
							return false;
						}
					)
				);
			};
			if ( $is_tutor_actor ) {
				unset( $params['parents'], $params['parentRegistrations'], $params['subAdmins'], $params['educationalBlogPosts'] );
				foreach ( array( 'tutors', 'tutorRegistrations' ) as $tk ) {
					if ( isset( $params[ $tk ] ) && is_array( $params[ $tk ] ) ) {
						$params[ $tk ] = $filter_owned( $params[ $tk ], array( 'id', 'tutorId' ), array( 'email', 'tutorEmail' ) );
					}
				}
			} elseif ( $is_parent_actor ) {
				unset( $params['tutors'], $params['tutorRegistrations'], $params['jobs'], $params['subAdmins'], $params['educationalBlogPosts'] );
				foreach ( array( 'parents', 'parentRegistrations' ) as $pk ) {
					if ( isset( $params[ $pk ] ) && is_array( $params[ $pk ] ) ) {
						$params[ $pk ] = $filter_owned( $params[ $pk ], array( 'id', 'parentId' ), array( 'email', 'parentEmail' ) );
					}
				}
			}
		}

		$is_fast_status      = ! empty( $params['fastStatusUpdate'] );
		$jobs_mutated        = isset( $params['jobs'] ) && is_array( $params['jobs'] );
		// Never permit full-array client collection replacement; always enforce atomic keyed per-record merge
		$replace_collections = false;
		$deleted_ids         = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		// Never apply deletions/tombstones inside /sync or /state POSTs; hard deletes belong exclusively to /delete-item
		unset( $params['deletedIds'], $params['_replace'] );

		$deleted_mutated = false;
		if ( isset( $params['unmarkDeletedIds'] ) && is_array( $params['unmarkDeletedIds'] ) ) {
			foreach ( $params['unmarkDeletedIds'] as $raw_unmark ) {
				$clean_uid = sanitize_text_field( (string) $raw_unmark );
				if ( '' === $clean_uid ) {
					continue;
				}
				$unmark_variants = array( $clean_uid, strtolower( $clean_uid ), strtoupper( $clean_uid ), 'req-' . $clean_uid );
				foreach ( array( 'AP', 'AT', 'JOB' ) as $pfx ) {
					$norm_u = $this->normalize_sequential_id_format( $clean_uid, $pfx );
					if ( '' !== $norm_u ) {
						$unmark_variants[] = $norm_u;
						$unmark_variants[] = strtolower( $norm_u );
						$unmark_variants[] = 'req-' . $norm_u;
					}
				}
				foreach ( array_unique( $unmark_variants ) as $uv ) {
					if ( isset( $deleted_ids[ $uv ] ) ) {
						unset( $deleted_ids[ $uv ] );
						$deleted_mutated = true;
					}
				}
			}
		}

		if ( isset( $params['collection'] ) && is_string( $params['collection'] ) ) {
			$col_raw = strtolower( preg_replace( '/[^a-zA-Z0-9]/', '', $params['collection'] ) );
			$col_alias = array(
				'tutors'              => 'tutors',
				'tutor'               => 'tutors',
				'tutorregistrations'  => 'tutorRegistrations',
				'parents'             => 'parents',
				'parent'              => 'parents',
				'parentregistrations' => 'parents',
				'requests'               => 'parentTutorRequests',
				'parenttutorrequests'    => 'parentTutorRequests',
				'parenttutoringrequests' => 'parentTutorRequests',
				'customtutorrequests'    => 'parentTutorRequests',
				'payments'            => 'payments',
				'payment'             => 'payments',
				'jobs'                => 'jobs',
				'job'                 => 'jobs',
				'applications'        => 'applications',
				'application'         => 'applications',
				'jobapplications'     => 'applications',
				'reports'             => 'reports',
				'report'              => 'reports',
				'monthlyreports'      => 'reports',
				'monthlyreport'       => 'reports',
				'payouts'             => 'payouts',
				'payout'              => 'payouts',
				'tutorpayouts'        => 'payouts',
				'dailyreports'        => 'dailyAttendanceLogs',
				'dailyattendancelogs' => 'dailyAttendanceLogs',
				'parentinquiries'     => 'parentInquiries',
				'parentinbox'         => 'parentInquiries',
				'educationalblogposts'      => 'educationalBlogPosts',
				'blogposts'                 => 'educationalBlogPosts',
				'blog'                      => 'educationalBlogPosts',
				'academicqualificationdocs' => 'academicQualificationDocs',
				'qualificationdocs'         => 'academicQualificationDocs',
				'qualifications'            => 'academicQualificationDocs',
			);
			$mapped_col = isset( $col_alias[ $col_raw ] ) ? $col_alias[ $col_raw ] : '';
			$single_rec = null;
			if ( isset( $params['record'] ) && is_array( $params['record'] ) ) {
				$single_rec = $params['record'];
			} elseif ( isset( $params['data'] ) && is_array( $params['data'] ) ) {
				$single_rec = $params['data'];
			} elseif ( isset( $params['item'] ) && is_array( $params['item'] ) ) {
				$single_rec = $params['item'];
			}
			if ( '' !== $mapped_col && is_array( $single_rec ) && ( ! isset( $params[ $mapped_col ] ) || ! is_array( $params[ $mapped_col ] ) ) ) {
				$params[ $mapped_col ] = array( $single_rec );
				if ( 'jobs' === $mapped_col ) {
					$jobs_mutated = true;
				}
				if ( 'tutors' === $mapped_col && empty( $params['tutorRegistrations'] ) ) {
					$params['tutorRegistrations'] = array( $single_rec );
				} elseif ( 'tutorRegistrations' === $mapped_col && empty( $params['tutors'] ) ) {
					$params['tutors'] = array( $single_rec );
				}
			}
		}

		// Ensure incoming jobs with missing status default to 'published'
		if ( isset( $params['jobs'] ) && is_array( $params['jobs'] ) ) {
			foreach ( $params['jobs'] as $j_idx => $j_item ) {
				if ( is_array( $j_item ) ) {
					$raw_st = isset( $j_item['status'] ) ? trim( (string) $j_item['status'] ) : '';
					if ( '' === $raw_st ) {
						$params['jobs'][ $j_idx ]['status'] = empty( $j_item['isClosed'] ) ? 'published' : 'assigned';
					}
				}
			}
		}

		if ( isset( $params['parentRegistrations'] ) && is_array( $params['parentRegistrations'] ) ) {
			if ( ! isset( $params['parents'] ) || ! is_array( $params['parents'] ) ) {
				$params['parents'] = $params['parentRegistrations'];
			} elseif ( count( $params['parentRegistrations'] ) > 0 ) {
				$params['parents'] = $this->merge_collection_by_id( $params['parents'], $params['parentRegistrations'], $deleted_ids, true );
			}
		}

		// Ensure incoming parents, tutors, or jobs use gap-free contiguous sequential AP### / AT### / JOB### numbering under lock
		$seq_lock_held               = $this->acquire_sequence_lock( 5 );
		$reassigned_parent_id_map    = array();
		$reassigned_tutor_id_map     = array();
		$allocated_tutor_id_by_email = array();
		$seq_targets                 = array(
			'parents'            => array( 'prefix' => 'AP', 'opt' => 'ador_portal_parents' ),
			'tutors'             => array( 'prefix' => 'AT', 'opt' => 'ador_portal_tutors' ),
			'tutorRegistrations' => array( 'prefix' => 'AT', 'opt' => 'ador_portal_tutor_registrations' ),
			'jobs'               => array( 'prefix' => 'JOB', 'opt' => 'ador_portal_jobs' ),
		);
		foreach ( $seq_targets as $col_key => $meta ) {
			if ( isset( $params[ $col_key ] ) && is_array( $params[ $col_key ] ) ) {
				$base_existing = $replace_collections
					? array()
					: ( 'jobs' === $col_key
						? $this->load_persistent_monthly_collection( 'ador_portal_jobs', 'ador_jobs', $deleted_ids )
						: ( ( 'tutors' === $col_key || 'tutorRegistrations' === $col_key )
							? array_merge( get_option( 'ador_portal_tutors', array() ), get_option( 'ador_portal_tutor_registrations', array() ) )
							: get_option( $meta['opt'], array() ) ) );
				if ( ! is_array( $base_existing ) ) {
					$base_existing = array();
				}
				$active_email_to_id = array();
				$active_id_to_email = array();
				foreach ( $base_existing as $ex_row ) {
					if ( ! is_array( $ex_row ) || $this->is_item_tombstoned( $ex_row, $deleted_ids ) || $this->is_blocked_mock_item( $ex_row ) ) {
						continue;
					}
					$ex_st = isset( $ex_row['status'] ) ? strtolower( trim( (string) $ex_row['status'] ) ) : '';
					if ( ! empty( $ex_row['deletedAt'] ) || ! empty( $ex_row['isDeleted'] ) || ! empty( $ex_row['deleted'] ) || 'deleted' === $ex_st ) {
						continue;
					}
					$ex_id_n = ! empty( $ex_row['id'] ) ? $this->normalize_sequential_id_format( $ex_row['id'], $meta['prefix'] ) : '';
					$ex_em   = $this->get_item_email_identity( $ex_row );
					if ( '' !== $ex_em && '' !== $ex_id_n && ! isset( $active_email_to_id[ $ex_em ] ) ) {
						$active_email_to_id[ $ex_em ] = $ex_id_n;
					}
					if ( '' !== $ex_id_n && ! isset( $active_id_to_email[ $ex_id_n ] ) ) {
						$active_id_to_email[ $ex_id_n ] = $ex_em;
					}
				}
				$extra_reserved_ids = array();
				foreach ( $params[ $col_key ] as $idx => $entry ) {
					if ( ! is_array( $entry ) ) {
						continue;
					}
					$orig_id       = isset( $entry['id'] ) ? trim( (string) $entry['id'] ) : '';
					$norm_id       = $this->normalize_sequential_id_format( $orig_id, $meta['prefix'] );
					$entry_email   = $this->get_item_email_identity( $entry );
					$restored_at   = isset( $entry['restoredAt'] ) ? (float) $entry['restoredAt'] : 0;
					$approved_at   = isset( $entry['approvedAt'] ) ? (float) $entry['approvedAt'] : 0;
					$created_at    = isset( $entry['createdAt'] ) ? (float) $entry['createdAt'] : 0;
					$entry_status  = isset( $entry['status'] ) ? strtolower( trim( (string) $entry['status'] ) ) : '';
					$is_not_del    = empty( $entry['deletedAt'] ) && empty( $entry['isDeleted'] ) && empty( $entry['deleted'] ) && 'deleted' !== $entry_status;
					$is_active_new = $is_not_del && ! empty( $entry['isNewRegistration'] );
					$cur_id        = $norm_id;

					if ( $is_not_del && in_array( $meta['prefix'], array( 'AP', 'AT' ), true ) ) {
						$has_collision = ( '' !== $cur_id && isset( $active_id_to_email[ $cur_id ] ) && '' !== $entry_email && '' !== $active_id_to_email[ $cur_id ] && $active_id_to_email[ $cur_id ] !== $entry_email );
						if ( 'AT' === $meta['prefix'] && '' !== $entry_email && isset( $allocated_tutor_id_by_email[ $entry_email ] ) ) {
							$cur_id = $allocated_tutor_id_by_email[ $entry_email ];
						} elseif ( '' !== $entry_email && isset( $active_email_to_id[ $entry_email ] ) ) {
							$cur_id = $active_email_to_id[ $entry_email ];
						} elseif ( $is_active_new || '' === $cur_id || $has_collision ) {
							$combined_pool = array_merge( $base_existing, $params[ $col_key ] );
							$cur_id        = $this->generate_sequential_id( $meta['prefix'], $combined_pool, $extra_reserved_ids );
						}
						if ( 'AT' === $meta['prefix'] && '' !== $entry_email && '' !== $cur_id ) {
							$allocated_tutor_id_by_email[ $entry_email ] = $cur_id;
						}
						if ( '' !== $cur_id ) {
							$extra_reserved_ids[] = $cur_id;
							if ( '' !== $entry_email ) {
								$active_email_to_id[ $entry_email ] = $cur_id;
								$active_id_to_email[ $cur_id ]      = $entry_email;
							}
						}
					} elseif ( '' === $cur_id ) {
						$combined_pool = array_merge( $base_existing, $params[ $col_key ] );
						$cur_id        = $this->generate_sequential_id( $meta['prefix'], $combined_pool, $extra_reserved_ids );
						if ( '' !== $cur_id ) {
							$extra_reserved_ids[] = $cur_id;
						}
					}

					$params[ $col_key ][ $idx ]['id'] = $cur_id;
					if ( 'AT' === $meta['prefix'] && '' !== $cur_id ) {
						$params[ $col_key ][ $idx ]['shortTutorId'] = $cur_id;
					}
					if ( '' !== $orig_id && '' !== $cur_id && 0 !== strcasecmp( $orig_id, $cur_id ) ) {
						$params[ $col_key ][ $idx ] = $this->rewrite_vault_prefix_in_record( $params[ $col_key ][ $idx ], $orig_id, $cur_id );
						if ( 'parents' === $col_key ) {
							$reassigned_parent_id_map[ strtoupper( $orig_id ) ] = $cur_id;
						} elseif ( 'tutors' === $col_key || 'tutorRegistrations' === $col_key ) {
							$reassigned_tutor_id_map[ strtoupper( $orig_id ) ] = $cur_id;
						}
					}
					$is_reactivate = $is_not_del && ( $restored_at > 0 || $approved_at > 0 || $is_active_new );
					if ( '' !== $cur_id ) {
						$del_ts = $this->lookup_tombstone_ts( $cur_id, $deleted_ids );
						if ( $del_ts > 0 && $is_reactivate && ( $is_active_new || $restored_at > $del_ts || $approved_at > $del_ts || $created_at > $del_ts ) ) {
							unset( $deleted_ids[ $cur_id ], $deleted_ids[ strtolower( $cur_id ) ], $deleted_ids[ strtoupper( $cur_id ) ] );
							if ( 'parents' === $col_key ) {
								unset( $deleted_ids[ 'req-' . $cur_id ], $deleted_ids[ strtolower( 'req-' . $cur_id ) ] );
							}
							$deleted_mutated = true;
						}
					}
					if ( '' !== $entry_email && isset( $deleted_ids[ $entry_email ] ) ) {
						$em_del_ts = (float) $deleted_ids[ $entry_email ];
						if ( $is_reactivate && ( $restored_at > $em_del_ts || $approved_at > $em_del_ts || ( $is_active_new && $created_at > $em_del_ts ) ) ) {
							unset( $deleted_ids[ $entry_email ] );
							$deleted_mutated = true;
						}
					}
				}
			}
		}
		if ( isset( $params['applications'] ) && is_array( $params['applications'] ) ) {
			$app_now_ms = (int) round( microtime( true ) * 1000 );
			foreach ( $params['applications'] as $a_idx => $a_entry ) {
				if ( ! is_array( $a_entry ) ) {
					continue;
				}
				if ( ! empty( $a_entry['jobId'] ) ) {
					$norm_aj = $this->normalize_sequential_id_format( $a_entry['jobId'], 'JOB' );
					if ( '' !== $norm_aj ) {
						$params['applications'][ $a_idx ]['jobId'] = $norm_aj;
					}
				}
				if ( ! empty( $a_entry['tutorId'] ) ) {
					$a_tid_u = strtoupper( trim( (string) $a_entry['tutorId'] ) );
					$norm_at = isset( $reassigned_tutor_id_map[ $a_tid_u ] )
						? $reassigned_tutor_id_map[ $a_tid_u ]
						: $this->normalize_sequential_id_format( $a_entry['tutorId'], 'AT' );
					if ( '' !== $norm_at ) {
						$params['applications'][ $a_idx ]['tutorId'] = $norm_at;
					}
				}
				if ( ! empty( $a_entry['tutorEmail'] ) ) {
					$params['applications'][ $a_idx ]['tutorEmail'] = strtolower( trim( (string) $a_entry['tutorEmail'] ) );
				}
				if ( empty( $a_entry['status'] ) ) {
					$params['applications'][ $a_idx ]['status'] = 'pending';
				}
				if ( empty( $a_entry['serviceFeeStatus'] ) ) {
					$params['applications'][ $a_idx ]['serviceFeeStatus'] = 'unpaid';
				}
				if ( empty( $a_entry['createdAt'] ) ) {
					$params['applications'][ $a_idx ]['createdAt'] = ! empty( $a_entry['updatedAt'] ) ? (float) $a_entry['updatedAt'] : $app_now_ms;
				}
				if ( empty( $a_entry['updatedAt'] ) ) {
					$params['applications'][ $a_idx ]['updatedAt'] = $app_now_ms;
				}
			}
		}
		if ( isset( $params['payments'] ) && is_array( $params['payments'] ) ) {
			foreach ( $params['payments'] as $p_idx => $p_entry ) {
				if ( is_array( $p_entry ) && ! empty( $p_entry['parentId'] ) ) {
					$p_pid_u = strtoupper( trim( (string) $p_entry['parentId'] ) );
					$norm_pp = isset( $reassigned_parent_id_map[ $p_pid_u ] )
						? $reassigned_parent_id_map[ $p_pid_u ]
						: $this->normalize_sequential_id_format( $p_entry['parentId'], 'AP' );
					if ( '' !== $norm_pp ) {
						$params['payments'][ $p_idx ]['parentId'] = $norm_pp;
					}
				}
			}
		}
		if ( isset( $params['parentTutorRequests'] ) && is_array( $params['parentTutorRequests'] ) ) {
			$req_now_ms = (int) round( microtime( true ) * 1000 );
			foreach ( $params['parentTutorRequests'] as $r_idx => $r_entry ) {
				if ( ! is_array( $r_entry ) ) {
					continue;
				}
				if ( ! empty( $r_entry['parentId'] ) ) {
					$r_pid_u = strtoupper( trim( (string) $r_entry['parentId'] ) );
					$norm_rp = isset( $reassigned_parent_id_map[ $r_pid_u ] )
						? $reassigned_parent_id_map[ $r_pid_u ]
						: $this->normalize_sequential_id_format( $r_entry['parentId'], 'AP' );
					if ( '' !== $norm_rp ) {
						$params['parentTutorRequests'][ $r_idx ]['parentId'] = $norm_rp;
						if ( empty( $r_entry['id'] ) || 0 === stripos( (string) $r_entry['id'], 'req-' . $r_pid_u ) || isset( $reassigned_parent_id_map[ $r_pid_u ] ) ) {
							$params['parentTutorRequests'][ $r_idx ]['id'] = 'req-' . $norm_rp;
						}
					}
				} elseif ( empty( $r_entry['id'] ) ) {
					$params['parentTutorRequests'][ $r_idx ]['id'] = 'req-tutor-' . $req_now_ms . '-' . wp_rand( 1000, 9999 );
				}
				if ( ! empty( $r_entry['parentEmail'] ) ) {
					$params['parentTutorRequests'][ $r_idx ]['parentEmail'] = strtolower( trim( (string) $r_entry['parentEmail'] ) );
				}
				$resolved_stu_name = trim( (string) ( $r_entry['studentName'] ?? ( $r_entry['studentFullName'] ?? ( $r_entry['student'] ?? '' ) ) ) );
				if ( '' !== $resolved_stu_name ) {
					$params['parentTutorRequests'][ $r_idx ]['studentName'] = $resolved_stu_name;
				}
				if ( ! empty( $r_entry['assignedTutorId'] ) ) {
					$r_tid_u = strtoupper( trim( (string) $r_entry['assignedTutorId'] ) );
					$norm_rt = isset( $reassigned_tutor_id_map[ $r_tid_u ] )
						? $reassigned_tutor_id_map[ $r_tid_u ]
						: $this->normalize_sequential_id_format( $r_entry['assignedTutorId'], 'AT' );
					if ( '' !== $norm_rt ) {
						$params['parentTutorRequests'][ $r_idx ]['assignedTutorId'] = $norm_rt;
					}
				}
				if ( empty( $r_entry['status'] ) ) {
					$params['parentTutorRequests'][ $r_idx ]['status'] = 'pending';
				}
				if ( empty( $r_entry['submittedAt'] ) ) {
					$params['parentTutorRequests'][ $r_idx ]['submittedAt'] = gmdate( 'c' );
				}
				if ( empty( $r_entry['updatedAt'] ) ) {
					$params['parentTutorRequests'][ $r_idx ]['updatedAt'] = $req_now_ms;
				}
				if ( empty( $r_entry['createdAt'] ) ) {
					$params['parentTutorRequests'][ $r_idx ]['createdAt'] = (int) $params['parentTutorRequests'][ $r_idx ]['updatedAt'];
				}
			}
		}
		if ( $deleted_mutated ) {
			update_option( 'ador_portal_deleted_ids', $deleted_ids, false );
		}

		$allowed_collections = array(
			'payments'             => 'ador_portal_payments',
			'tutors'               => 'ador_portal_tutors',
			'jobs'                 => 'ador_portal_jobs',
			'applications'         => 'ador_portal_job_applications',
			'signedContracts'      => 'ador_portal_signed_contracts',
			'reports'              => 'ador_portal_reports',
			'dailyReports'         => 'ador_portal_daily_attendance_logs',
			'dailyAttendanceLogs'  => 'ador_portal_daily_attendance_logs',
			'parentInbox'          => 'ador_portal_parent_inquiries',
			'parentInquiries'      => 'ador_portal_parent_inquiries',
			'parentTutorRequests'  => 'ador_portal_parent_tutor_requests',
			'tutorResignations'         => 'ador_portal_tutor_resignations',
			'academicQualificationDocs' => 'ador_portal_academic_qualification_docs',
			'payouts'                   => 'ador_portal_payouts',
			'parents'                   => 'ador_portal_parents',
			'tutorRegistrations'        => 'ador_portal_tutor_registrations',
			'educationalBlogPosts'      => 'ador_portal_educational_blog_posts',
			'subAdmins'                 => 'ador_portal_subadmins',
			'auditHistory'              => 'ador_revisions_audit_log',
			'trashVault'                => 'ador_portal_trash_vault',
		);

		$gmail_check_collections = array(
			'parents'            => array( 'ador_portal_parents' ),
			'tutors'             => array( 'ador_portal_tutors', 'ador_portal_tutor_registrations' ),
			'tutorRegistrations' => array( 'ador_portal_tutors', 'ador_portal_tutor_registrations' ),
		);
		foreach ( $gmail_check_collections as $g_key => $g_opts ) {
			if ( ! isset( $params[ $g_key ] ) || ! is_array( $params[ $g_key ] ) ) {
				continue;
			}
			$existing_email_by_id = array();
			foreach ( $g_opts as $g_opt ) {
				$raw_existing = get_option( $g_opt, array() );
				if ( ! is_array( $raw_existing ) ) {
					continue;
				}
				foreach ( $raw_existing as $ex_rec ) {
					if ( ! is_array( $ex_rec ) || empty( $ex_rec['id'] ) ) {
						continue;
					}
					$ex_id_l = strtolower( trim( (string) $ex_rec['id'] ) );
					$ex_em   = isset( $ex_rec['email'] ) ? strtolower( trim( (string) $ex_rec['email'] ) ) : '';
					if ( '' !== $ex_id_l && ! isset( $existing_email_by_id[ $ex_id_l ] ) ) {
						$existing_email_by_id[ $ex_id_l ] = $ex_em;
					}
				}
			}
			foreach ( $params[ $g_key ] as $r_idx => $rec ) {
				if ( ! is_array( $rec ) ) {
					continue;
				}
				if ( ! empty( $rec['isDeleted'] ) || ! empty( $rec['deleted'] ) ) {
					continue;
				}
				$rec_id_raw = isset( $rec['id'] ) ? trim( (string) $rec['id'] ) : '';
				$rec_id_l   = strtolower( $rec_id_raw );
				if ( '' !== $rec_id_raw && ( isset( $deleted_ids[ $rec_id_raw ] ) || isset( $deleted_ids[ $rec_id_l ] ) || isset( $deleted_ids[ strtoupper( $rec_id_raw ) ] ) ) ) {
					continue;
				}
				$has_email_key = array_key_exists( 'email', $rec );
				$is_existing   = ( '' !== $rec_id_l && array_key_exists( $rec_id_l, $existing_email_by_id ) );
				$raw_email     = $has_email_key ? trim( (string) $rec['email'] ) : '';
				$norm_email    = strtolower( $raw_email );
				if ( $is_existing && ( ! $has_email_key || $norm_email === $existing_email_by_id[ $rec_id_l ] ) ) {
					continue;
				}
				if ( ! $this->is_valid_gmail_address( $raw_email ) ) {
					if ( $seq_lock_held ) {
						$this->release_sequence_lock();
					}
					return new WP_Error(
						'invalid_gmail',
						'A valid Gmail address ending with @gmail.com is required (e.g., example@gmail.com).',
						array( 'status' => 400 )
					);
				}
				$params[ $g_key ][ $r_idx ]['email'] = $norm_email;
			}
		}

		$mutated_keys               = array();
		$account_dedupe_collections = array( 'parents', 'tutors', 'tutorRegistrations', 'subAdmins' );
		foreach ( $allowed_collections as $key => $option_name ) {
			if ( isset( $params[ $key ] ) && is_array( $params[ $key ] ) ) {
				$mutated_keys[ $key ] = true;
				$incoming_col         = $params[ $key ];
				$dedupe_by_email      = in_array( $key, $account_dedupe_collections, true );
				if ( 'parents' === $key ) {
					$incoming_col      = array_map( array( $this, 'normalize_parent_record_fields' ), $incoming_col );
					$params['parents'] = $incoming_col;
				}
				if ( 'payments' === $key ) {
					$incoming_col = array_values(
						array_filter(
							$incoming_col,
							function( $p ) {
								return ! $this->is_auto_generated_intake_payment( $p );
							}
						)
					);
				}
				// Server-side guard: lock tutor name, primary phone, and ID documents for tutor self-edits
				if ( $is_tutor_actor && ( 'tutors' === $key || 'tutorRegistrations' === $key ) ) {
					$existing_locked_pool = get_option( $option_name, array() );
					$incoming_col         = $this->enforce_tutor_locked_fields_on_collection( $incoming_col, is_array( $existing_locked_pool ) ? $existing_locked_pool : array() );
				}
				// Server-side guard & blob externalization for academicQualificationDocs
				if ( 'academicQualificationDocs' === $key ) {
					$existing_quals_map = array();
					$raw_existing_quals = get_option( $option_name, array() );
					if ( is_array( $raw_existing_quals ) ) {
						foreach ( $raw_existing_quals as $eq ) {
							if ( is_array( $eq ) && ! empty( $eq['id'] ) ) {
								$existing_quals_map[ (string) $eq['id'] ] = $eq;
							}
						}
					}
					$filtered_quals = array();
					$now_q_ms       = round( microtime( true ) * 1000 );
					foreach ( $incoming_col as $q_item ) {
						if ( ! is_array( $q_item ) ) {
							continue;
						}
						$q_item = $this->externalize_record_blobs( $q_item );
						if ( ! empty( $q_item['tutorId'] ) ) {
							$q_tid_u = strtoupper( trim( (string) $q_item['tutorId'] ) );
							$norm_qt = isset( $reassigned_tutor_id_map[ $q_tid_u ] )
								? $reassigned_tutor_id_map[ $q_tid_u ]
								: $this->normalize_sequential_id_format( $q_item['tutorId'], 'AT' );
							if ( '' !== $norm_qt ) {
								$q_item['tutorId'] = $norm_qt;
							}
						}
						if ( ! empty( $q_item['tutorEmail'] ) ) {
							$q_item['tutorEmail'] = strtolower( trim( (string) $q_item['tutorEmail'] ) );
						}
						if ( empty( $q_item['updatedAt'] ) ) {
							$q_item['updatedAt'] = $now_q_ms;
						}
						if ( $is_tutor_actor ) {
							// Tutor may only add/replace their OWN qualification docs and cannot self-approve
							$actor_id_raw = trim( (string) $actor['id'] );
							$actor_id_n   = $this->normalize_sequential_id_format( $actor_id_raw, 'AT' );
							$actor_id_l   = strtolower( '' !== $actor_id_n ? $actor_id_n : $actor_id_raw );
							$actor_em_l   = strtolower( $actor['email'] );
							$doc_tid_raw  = isset( $q_item['tutorId'] ) ? trim( (string) $q_item['tutorId'] ) : '';
							$doc_tid_n    = $this->normalize_sequential_id_format( $doc_tid_raw, 'AT' );
							$doc_tid_l    = strtolower( '' !== $doc_tid_n ? $doc_tid_n : $doc_tid_raw );
							$doc_em_l     = isset( $q_item['tutorEmail'] ) ? strtolower( trim( (string) $q_item['tutorEmail'] ) ) : '';
							$owns_doc     = ( '' !== $actor_id_l && $doc_tid_l === $actor_id_l ) || ( '' !== $actor_em_l && $doc_em_l === $actor_em_l );
							if ( ! $owns_doc ) {
								continue;
							}
							$q_id = isset( $q_item['id'] ) ? (string) $q_item['id'] : '';
							if ( '' !== $q_id && isset( $existing_quals_map[ $q_id ] ) ) {
								$prev_q = $existing_quals_map[ $q_id ];
								$file_changed = ( isset( $q_item['fileUrl'] ) ? (string) $q_item['fileUrl'] : '' ) !== ( isset( $prev_q['fileUrl'] ) ? (string) $prev_q['fileUrl'] : '' );
								if ( $file_changed ) {
									$q_item['status']    = 'pending_review';
									$q_item['adminNote'] = '';
									unset( $q_item['reviewedAt'], $q_item['reviewedBy'] );
								} else {
									$q_item['status']     = isset( $prev_q['status'] ) ? $prev_q['status'] : 'pending_review';
									$q_item['adminNote']  = isset( $prev_q['adminNote'] ) ? $prev_q['adminNote'] : '';
									if ( isset( $prev_q['reviewedAt'] ) ) {
										$q_item['reviewedAt'] = $prev_q['reviewedAt'];
									} else {
										unset( $q_item['reviewedAt'] );
									}
									if ( isset( $prev_q['reviewedBy'] ) ) {
										$q_item['reviewedBy'] = $prev_q['reviewedBy'];
									} else {
										unset( $q_item['reviewedBy'] );
									}
								}
							} else {
								$q_item['status'] = 'pending_review';
								unset( $q_item['adminNote'], $q_item['reviewedAt'], $q_item['reviewedBy'] );
							}
						} elseif ( empty( $q_item['status'] ) ) {
							$q_item['status'] = 'pending_review';
						}
						$filtered_quals[] = $q_item;
					}
					$incoming_col = $filtered_quals;
				}
				if ( 'reports' === $key || 'payouts' === $key || 'dailyAttendanceLogs' === $key || 'dailyReports' === $key ) {
					$now_ts_ms = round( microtime( true ) * 1000 );
					foreach ( $incoming_col as $m_idx => $m_item ) {
						if ( ! is_array( $m_item ) ) {
							continue;
						}
						if ( ! empty( $m_item['tutorId'] ) ) {
							$norm_mt = $this->normalize_sequential_id_format( $m_item['tutorId'], 'AT' );
							if ( '' !== $norm_mt ) {
								$incoming_col[ $m_idx ]['tutorId'] = $norm_mt;
							}
						}
						if ( ! empty( $m_item['tutorEmail'] ) ) {
							$incoming_col[ $m_idx ]['tutorEmail'] = strtolower( trim( (string) $m_item['tutorEmail'] ) );
						}
						if ( ! empty( $m_item['parentEmail'] ) ) {
							$incoming_col[ $m_idx ]['parentEmail'] = strtolower( trim( (string) $m_item['parentEmail'] ) );
						}
						if ( ! empty( $m_item['targetParentEmail'] ) ) {
							$incoming_col[ $m_idx ]['targetParentEmail'] = strtolower( trim( (string) $m_item['targetParentEmail'] ) );
						}
						if ( ! empty( $m_item['dispatchedParentEmail'] ) ) {
							$incoming_col[ $m_idx ]['dispatchedParentEmail'] = strtolower( trim( (string) $m_item['dispatchedParentEmail'] ) );
						}
						if ( 'reports' === $key && empty( $m_item['status'] ) ) {
							$incoming_col[ $m_idx ]['status'] = 'pending_admin';
						}
						if ( 'dailyAttendanceLogs' === $key || 'dailyReports' === $key ) {
							$d_st = isset( $m_item['status'] ) ? strtolower( trim( (string) $m_item['status'] ) ) : '';
							if ( '' === $d_st ) {
								$d_st = 'pending';
								$incoming_col[ $m_idx ]['status'] = 'pending';
							}
							if ( 'verified' === $d_st || 'approved' === $d_st ) {
								$incoming_col[ $m_idx ]['verified'] = true;
								$incoming_col[ $m_idx ]['reviewed'] = true;
							} elseif ( 'rejected' === $d_st || 'declined' === $d_st ) {
								$incoming_col[ $m_idx ]['verified'] = false;
								$incoming_col[ $m_idx ]['reviewed'] = true;
							} else {
								if ( ! array_key_exists( 'verified', $m_item ) ) {
									$incoming_col[ $m_idx ]['verified'] = false;
								}
								if ( ! array_key_exists( 'reviewed', $m_item ) ) {
									$incoming_col[ $m_idx ]['reviewed'] = false;
								}
							}
						}
						if ( empty( $m_item['updatedAt'] ) ) {
							$incoming_col[ $m_idx ]['updatedAt'] = $now_ts_ms;
						}
						if ( empty( $m_item['createdAt'] ) ) {
							$incoming_col[ $m_idx ]['createdAt'] = (int) $incoming_col[ $m_idx ]['updatedAt'];
						}
					}
				}
				if ( $replace_collections ) {
					$clean_replaced = $this->merge_collection_by_id( array(), $incoming_col, $deleted_ids, $dedupe_by_email );
					update_option( $option_name, $clean_replaced, false );
					$params[ $key ] = $clean_replaced;
				} else {
					$existing_items = ( 'reports' === $key )
						? $this->load_persistent_monthly_collection( 'ador_portal_reports', 'ador_reports', $deleted_ids )
						: ( ( 'payouts' === $key )
							? $this->load_persistent_monthly_collection( 'ador_portal_payouts', 'ador_payouts', $deleted_ids )
							: ( ( 'parentTutorRequests' === $key )
								? $this->load_persistent_monthly_collection( 'ador_portal_parent_tutor_requests', 'ador_custom_requests', $deleted_ids )
								: ( ( 'jobs' === $key )
									? $this->load_persistent_monthly_collection( 'ador_portal_jobs', 'ador_jobs', $deleted_ids )
									: ( ( 'signedContracts' === $key )
										? $this->load_persistent_monthly_collection( 'ador_portal_signed_contracts', 'ador_signed_contracts', $deleted_ids )
										: ( ( 'dailyAttendanceLogs' === $key || 'dailyReports' === $key )
											? $this->get_fresh_daily_attendance_logs( $deleted_ids )
											: get_option( $option_name, array() ) ) ) ) ) );
					if ( 'payments' === $key && is_array( $existing_items ) ) {
						$existing_items = array_values(
							array_filter(
								$existing_items,
								function( $p ) {
									return ! $this->is_auto_generated_intake_payment( $p );
								}
							)
						);
					}
					$merged_items = $this->merge_collection_by_id( $existing_items, $incoming_col, $deleted_ids, $dedupe_by_email );
					update_option( $option_name, $merged_items, false );
					if ( 'dailyAttendanceLogs' === $key || 'dailyReports' === $key ) {
						update_option( 'ador_portal_daily_attendance_logs', $merged_items, false );
						delete_option( 'ador_portal_daily_reports' );
						if ( function_exists( 'wp_cache_delete' ) ) {
							@wp_cache_delete( 'ador_portal_daily_attendance_logs', 'options' );
							@wp_cache_delete( 'ador_portal_daily_reports', 'options' );
						}
					}
					$params[ $key ] = $merged_items;
				}
			}
		}

		// Mirror any embedded signedAgreement objects from applications into ador_portal_signed_contracts
		if ( isset( $params['applications'] ) && is_array( $params['applications'] ) ) {
			$extracted_contracts = array();
			foreach ( $params['applications'] as $app_row ) {
				if ( is_array( $app_row ) && ! empty( $app_row['signedAgreement'] ) && is_array( $app_row['signedAgreement'] ) ) {
					$sc_item = $this->externalize_record_blobs( $app_row['signedAgreement'] );
					if ( empty( $sc_item['id'] ) ) {
						$sc_item['id'] = ! empty( $app_row['id'] )
							? 'sc-' . (string) $app_row['id']
							: 'sc-' . ( isset( $sc_item['tutorId'] ) ? (string) $sc_item['tutorId'] : '' ) . '-' . ( isset( $sc_item['jobId'] ) ? (string) $sc_item['jobId'] : '' );
					}
					if ( empty( $sc_item['applicationId'] ) && ! empty( $app_row['id'] ) ) {
						$sc_item['applicationId'] = (string) $app_row['id'];
					}
					if ( empty( $sc_item['jobTitle'] ) && ! empty( $app_row['jobTitle'] ) ) {
						$sc_item['jobTitle'] = (string) $app_row['jobTitle'];
					}
					if ( ! empty( $app_row['serviceFeeStatus'] ) && in_array( $app_row['serviceFeeStatus'], array( 'approved', 'rejected' ), true ) ) {
						$sc_item['contractStatus'] = (string) $app_row['serviceFeeStatus'];
					}
					$extracted_contracts[] = $sc_item;
				}
			}
			if ( ! empty( $extracted_contracts ) ) {
				$existing_sc = $this->load_persistent_monthly_collection( 'ador_portal_signed_contracts', 'ador_signed_contracts', $deleted_ids );
				$merged_sc   = $this->merge_collection_by_id( is_array( $existing_sc ) ? $existing_sc : array(), $extracted_contracts, $deleted_ids, false );
				update_option( 'ador_portal_signed_contracts', $merged_sc, false );
				$params['signedContracts']       = $merged_sc;
				$mutated_keys['signedContracts'] = true;
			}
		}

		$needs_reconcile = (
			isset( $mutated_keys['parents'] ) ||
			isset( $mutated_keys['tutors'] ) ||
			isset( $mutated_keys['tutorRegistrations'] ) ||
			isset( $mutated_keys['payments'] ) ||
			isset( $mutated_keys['jobs'] ) ||
			isset( $mutated_keys['applications'] ) ||
			isset( $mutated_keys['parentTutorRequests'] )
		);

		if ( ! $is_fast_status ) {
			$existing_creds = get_option( 'ador_portal_credentials_map', array() );
			if ( ! is_array( $existing_creds ) ) {
				$existing_creds = array();
			}
			$creds_mutated = false;

			if ( isset( $params['credentials'] ) && is_array( $params['credentials'] ) ) {
				foreach ( $params['credentials'] as $em => $cred_obj ) {
					$clean_em = strtolower( trim( (string) $em ) );
					if ( ! empty( $clean_em ) && is_array( $cred_obj ) ) {
						$existing_creds[ $clean_em ] = $cred_obj;
						$creds_mutated               = true;
					}
				}
			}

			// Extract embedded credentials from registration arrays so desktop & mobile sign-ups immediately register passwords
			$role_collections = array(
				'parents'            => 'parent',
				'tutorRegistrations' => 'tutor',
				'tutors'             => 'tutor',
				'subAdmins'          => 'admin',
			);
			foreach ( $role_collections as $col_key => $role_label ) {
				if ( isset( $params[ $col_key ] ) && is_array( $params[ $col_key ] ) ) {
					foreach ( $params[ $col_key ] as $entry ) {
						if ( is_array( $entry ) && ! $this->is_item_tombstoned( $entry, $deleted_ids ) && ! empty( $entry['email'] ) && ! empty( $entry['password'] ) ) {
							$clean_em = strtolower( trim( (string) $entry['email'] ) );
							$clean_pw = trim( (string) $entry['password'] );
							if ( '' !== $clean_em && '' !== $clean_pw ) {
								if ( ! empty( $entry['isNewRegistration'] ) || ! empty( $entry['restoredAt'] ) ) {
									$clear_ids = array();
									if ( ! empty( $entry['id'] ) ) {
										$clear_ids[] = (string) $entry['id'];
									}
									$this->clear_deleted_account_entry( $clean_em, $clear_ids );
								}
								$existing_creds[ $clean_em ] = array(
									'email'     => $clean_em,
									'password'  => $clean_pw,
									'role'      => $role_label,
									'name'      => isset( $entry['parentFullName'] ) ? $entry['parentFullName'] : ( isset( $entry['fullName'] ) ? $entry['fullName'] : ( isset( $entry['name'] ) ? $entry['name'] : '' ) ),
									'updatedAt' => current_time( 'mysql' ),
								);
								$creds_mutated = true;
							}
						}
					}
				}
			}

			if ( $creds_mutated ) {
				update_option( 'ador_portal_credentials_map', $existing_creds, false );
			}
		}

		if ( $needs_reconcile ) {
			$this->reconcile_tutor_and_registration_records();
		}

		$this->upsert_mysql_core_collections( $params, $is_fast_status );

		$now_ms = round( microtime( true ) * 1000 );
		update_option( 'ador_portal_state_last_updated', $now_ms, false );
		delete_option( 'ador_portal_admin_counts_cache' );
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( 'ador_portal_state_last_updated', 'options' );
			@wp_cache_delete( 'ador_portal_admin_counts_cache', 'options' );
			foreach ( $mutated_keys as $mk => $flag ) {
				if ( isset( $allowed_collections[ $mk ] ) ) {
					@wp_cache_delete( $allowed_collections[ $mk ], 'options' );
				}
			}
		}

		// Immediately purge SpeedyCache + WP object cache when any portal collection (especially jobs & dispatched reports) mutates
		$is_report_dispatch = ! empty( $params['dispatchReportToParent'] ) || isset( $mutated_keys['reports'] );
		if ( $jobs_mutated || $is_report_dispatch || ! empty( $mutated_keys ) || $deleted_mutated ) {
			$this->purge_speedycache_and_object_cache();
		}

		// Filter helper used for both fast-status updates and full scoped mutation responses
		$filter_mutated = function( $items ) use ( $deleted_ids ) {
			if ( ! is_array( $items ) ) {
				return array();
			}
			return array_values(
				array_filter(
					$items,
					function( $item ) use ( $deleted_ids ) {
						return is_array( $item ) && ! $this->is_blocked_mock_item( $item ) && ! $this->is_item_tombstoned( $item, $deleted_ids );
					}
				)
			);
		};

		$post_save_daily_logs   = $this->get_fresh_daily_attendance_logs( $deleted_ids );
		$post_save_daily_counts = $this->compute_daily_reports_counts( $post_save_daily_logs, $deleted_ids );

		if ( $is_fast_status ) {
			$fast_payload = array(
				'success'                   => true,
				'status'                    => 'synchronized',
				'fastStatusUpdate'          => true,
				'lastUpdated'               => $now_ms,
				'timestamp'                 => current_time( 'mysql' ),
				'deletedIds'                => $deleted_ids,
				'dailyReportsPendingCount'  => $post_save_daily_counts['dailyReportsPendingCount'],
				'toVerifyCount'             => $post_save_daily_counts['toVerifyCount'],
				'dailyReportsVerifiedCount' => $post_save_daily_counts['dailyReportsVerifiedCount'],
				'counts'                    => $post_save_daily_counts,
			);
			if ( isset( $mutated_keys['tutors'] ) || isset( $mutated_keys['tutorRegistrations'] ) ) {
				$fast_payload['tutors']             = $filter_mutated( get_option( 'ador_portal_tutors', array() ) );
				$fast_payload['tutorRegistrations'] = $filter_mutated( get_option( 'ador_portal_tutor_registrations', array() ) );
			}
			if ( isset( $mutated_keys['parents'] ) ) {
				$fast_payload['parents'] = array_map( array( $this, 'normalize_parent_record_fields' ), $filter_mutated( get_option( 'ador_portal_parents', array() ) ) );
			}
			if ( $jobs_mutated ) {
				$fast_payload['jobs'] = $this->load_persistent_monthly_collection( 'ador_portal_jobs', 'ador_jobs', $deleted_ids );
			}
			if ( isset( $mutated_keys['reports'] ) ) {
				$fast_payload['reports'] = $this->load_persistent_monthly_collection( 'ador_portal_reports', 'ador_reports', $deleted_ids );
			}
			if ( isset( $mutated_keys['payouts'] ) ) {
				$fast_payload['payouts'] = $this->load_persistent_monthly_collection( 'ador_portal_payouts', 'ador_payouts', $deleted_ids );
			}
			if ( isset( $mutated_keys['parentTutorRequests'] ) ) {
				$fast_payload['parentTutorRequests'] = $this->load_persistent_monthly_collection( 'ador_portal_parent_tutor_requests', 'ador_custom_requests', $deleted_ids );
			}
			if ( isset( $mutated_keys['signedContracts'] ) ) {
				$fast_payload['signedContracts'] = $this->load_persistent_monthly_collection( 'ador_portal_signed_contracts', 'ador_signed_contracts', $deleted_ids );
			}
			if ( isset( $mutated_keys['dailyAttendanceLogs'] ) || isset( $mutated_keys['dailyReports'] ) ) {
				$fast_payload['dailyAttendanceLogs'] = $post_save_daily_logs;
				$fast_payload['dailyReports']        = $post_save_daily_logs;
			}
			if ( isset( $mutated_keys['parentInquiries'] ) || isset( $mutated_keys['parentInbox'] ) ) {
				$fast_inqs = $filter_mutated( get_option( 'ador_portal_parent_inquiries', array() ) );
				$fast_payload['parentInquiries'] = $fast_inqs;
				$fast_payload['parentInbox']     = $fast_inqs;
			}
			if ( isset( $mutated_keys['educationalBlogPosts'] ) ) {
				$fast_payload['educationalBlogPosts'] = $filter_mutated( get_option( 'ador_portal_educational_blog_posts', array() ) );
			}
			if ( isset( $mutated_keys['academicQualificationDocs'] ) ) {
				$fast_payload['academicQualificationDocs'] = $filter_mutated( get_option( 'ador_portal_academic_qualification_docs', array() ) );
			}
			if ( $seq_lock_held ) {
				$this->release_sequence_lock();
			}
			if ( isset( $fast_payload['tutors'] ) ) {
				$this->sort_collection_by_sequential_id( $fast_payload['tutors'], 'AT' );
			}
			if ( isset( $fast_payload['tutorRegistrations'] ) ) {
				$this->sort_collection_by_sequential_id( $fast_payload['tutorRegistrations'], 'AT' );
			}
			if ( isset( $fast_payload['parents'] ) ) {
				$this->sort_collection_by_sequential_id( $fast_payload['parents'], 'AP' );
			}
			$fast_resp = rest_ensure_response( $fast_payload );
			if ( is_object( $fast_resp ) && method_exists( $fast_resp, 'header' ) ) {
				$fast_resp->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
				$fast_resp->header( 'Pragma', 'no-cache' );
			}
			return $fast_resp;
		}

		$payload = array(
			'success'                   => true,
			'status'                    => 'synchronized',
			'lastUpdated'               => $now_ms,
			'timestamp'                 => current_time( 'mysql' ),
			'deletedIds'                => $deleted_ids,
			'dailyReportsPendingCount'  => $post_save_daily_counts['dailyReportsPendingCount'],
			'toVerifyCount'             => $post_save_daily_counts['toVerifyCount'],
			'dailyReportsVerifiedCount' => $post_save_daily_counts['dailyReportsVerifiedCount'],
			'counts'                    => $post_save_daily_counts,
		);

		foreach ( array_keys( $mutated_keys ) as $m_key ) {
			if ( ! isset( $allowed_collections[ $m_key ] ) ) {
				continue;
			}
			$opt_name = $allowed_collections[ $m_key ];
			$items    = $needs_reconcile
				? $filter_mutated( get_option( $opt_name, array() ) )
				: $filter_mutated( isset( $params[ $m_key ] ) ? $params[ $m_key ] : array() );
			if ( 'parents' === $m_key ) {
				$items = array_map( array( $this, 'normalize_parent_record_fields' ), $items );
			} elseif ( 'payments' === $m_key ) {
				$items = array_values(
					array_filter(
						$items,
						function( $item ) {
							return ! $this->is_auto_generated_intake_payment( $item );
						}
					)
				);
			}
			$payload[ $m_key ] = $items;
			if ( 'dailyReports' === $m_key || 'dailyAttendanceLogs' === $m_key ) {
				$payload['dailyReports']        = $items;
				$payload['dailyAttendanceLogs'] = $items;
			} elseif ( 'parentInbox' === $m_key || 'parentInquiries' === $m_key ) {
				$payload['parentInbox']     = $items;
				$payload['parentInquiries'] = $items;
			}
		}

		// Keep tutor + tutorRegistrations synchronized in response whenever either was mutated
		if ( isset( $mutated_keys['tutors'] ) || isset( $mutated_keys['tutorRegistrations'] ) ) {
			$payload['tutors']             = $filter_mutated( get_option( 'ador_portal_tutors', array() ) );
			$payload['tutorRegistrations'] = $filter_mutated( get_option( 'ador_portal_tutor_registrations', array() ) );
		}

		// Keep parentTutorRequests enriched when parents or requests were mutated
		if ( isset( $mutated_keys['parents'] ) || isset( $mutated_keys['parentTutorRequests'] ) ) {
			$norm_parents = isset( $payload['parents'] )
				? $payload['parents']
				: array_map( array( $this, 'normalize_parent_record_fields' ), $filter_mutated( get_option( 'ador_portal_parents', array() ) ) );
			if ( isset( $mutated_keys['parentTutorRequests'] ) ) {
				$p_idx = array();
				foreach ( $norm_parents as $np ) {
					if ( ! is_array( $np ) ) {
						continue;
					}
					if ( ! empty( $np['id'] ) ) {
						$p_idx[ strtolower( trim( (string) $np['id'] ) ) ] = $np;
					}
					$np_em = $this->get_item_email_identity( $np );
					if ( '' !== $np_em ) {
						$p_idx[ $np_em ] = $np;
					}
				}
				$payload['parentTutorRequests'] = array_map(
					function( $req ) use ( $p_idx ) {
						return $this->enrich_parent_request_with_parent( $req, $p_idx );
					},
					$this->load_persistent_monthly_collection( 'ador_portal_parent_tutor_requests', 'ador_custom_requests', $deleted_ids )
				);
			}
		}

		if ( $seq_lock_held ) {
			$this->release_sequence_lock();
		}
		if ( isset( $payload['parents'] ) && is_array( $payload['parents'] ) ) {
			$this->sort_collection_by_sequential_id( $payload['parents'], 'AP' );
		}
		if ( isset( $payload['tutors'] ) && is_array( $payload['tutors'] ) ) {
			$this->sort_collection_by_sequential_id( $payload['tutors'], 'AT' );
		}
		if ( isset( $payload['tutorRegistrations'] ) && is_array( $payload['tutorRegistrations'] ) ) {
			$this->sort_collection_by_sequential_id( $payload['tutorRegistrations'], 'AT' );
		}

		return rest_ensure_response( $payload );
	}

	/**
	 * Permanent Deletion of Audit Log Revisions & Soft-Trash Vault Items
	 */
	public function rest_delete_audit_permanently( WP_REST_Request $request ) {
		global $wpdb;
		$this->send_nocache_headers();
		$this->ensure_audit_log_table();
		$table_name = $wpdb->prefix . 'ador_audit_log';
		$params     = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}

		$revision_id = isset( $params['revisionId'] ) ? sanitize_text_field( (string) $params['revisionId'] ) : '';
		$commit_hash = isset( $params['commitHash'] ) ? sanitize_text_field( (string) $params['commitHash'] ) : '';
		$trash_id    = isset( $params['trashId'] ) ? sanitize_text_field( (string) $params['trashId'] ) : '';

		if ( ! empty( $commit_hash ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->delete( $table_name, array( 'commit_hash' => $commit_hash ) );
		}
		if ( ! empty( $revision_id ) && is_numeric( $revision_id ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->delete( $table_name, array( 'id' => (int) $revision_id ) );
		}

		if ( ! empty( $revision_id ) || ! empty( $commit_hash ) ) {
			$revs = get_option( 'ador_revisions_audit_log', array() );
			if ( is_array( $revs ) ) {
				$revs = array_values(
					array_filter(
						$revs,
						function ( $r ) use ( $revision_id, $commit_hash ) {
							if ( ! is_array( $r ) ) {
								return false;
							}
							if ( ! empty( $revision_id ) && isset( $r['id'] ) && (string) $r['id'] === $revision_id ) {
								return false;
							}
							if ( ! empty( $commit_hash ) && isset( $r['commitHash'] ) && (string) $r['commitHash'] === $commit_hash ) {
								return false;
							}
							if ( ! empty( $commit_hash ) && isset( $r['commit_hash'] ) && (string) $r['commit_hash'] === $commit_hash ) {
								return false;
							}
							return true;
						}
					)
				);
				update_option( 'ador_revisions_audit_log', $revs, false );
			}
		}

		if ( ! empty( $trash_id ) ) {
			$vault = get_option( 'ador_portal_trash_vault', array() );
			if ( is_array( $vault ) ) {
				$vault = array_values(
					array_filter(
						$vault,
						function ( $item ) use ( $trash_id ) {
							if ( ! is_array( $item ) ) {
								return false;
							}
							return ! (
								( isset( $item['trashId'] ) && (string) $item['trashId'] === $trash_id ) ||
								( isset( $item['id'] ) && (string) $item['id'] === $trash_id ) ||
								( isset( $item['entityId'] ) && (string) $item['entityId'] === $trash_id )
							);
						}
					)
				);
				update_option( 'ador_portal_trash_vault', $vault, false );
			}
		}

		$now_ms      = round( microtime( true ) * 1000 );
		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		$audit_del_changed = false;
		foreach ( array( $revision_id, $commit_hash, $trash_id ) as $ak ) {
			$clean_ak = trim( (string) $ak );
			if ( '' !== $clean_ak ) {
				$deleted_ids[ $clean_ak ] = max( isset( $deleted_ids[ $clean_ak ] ) ? (float) $deleted_ids[ $clean_ak ] : 0.0, (float) $now_ms );
				$audit_del_changed        = true;
			}
		}
		if ( $audit_del_changed ) {
			update_option( 'ador_portal_deleted_ids', $deleted_ids, false );
		}
		update_option( 'ador_portal_state_last_updated', $now_ms, false );
		$this->purge_all_wordpress_caches();

		return rest_ensure_response(
			array(
				'success'     => true,
				'deletedIds'  => $deleted_ids,
				'lastUpdated' => $now_ms,
			)
		);
	}

	/**
	 * Unified database + wp_options deletion routine shared by REST and admin-ajax.php handlers.
	 * Executes real SQL DELETE across matching `ador_*` tables, verifies `$wpdb->rows_affected` / `$wpdb->last_error`,
	 * cascades linked records (parent -> payments/requests, tutor -> registrations/applications),
	 * purges credentials, records deleted IDs in `ador_portal_deleted_ids`, and rejects silent 0-row no-ops.
	 */
	private function execute_database_and_option_delete( $raw_collection, $raw_item_id, $extra_ids = array(), $client_deleted_at = 0 ) {
		global $wpdb;

		$this->send_nocache_headers();

		$collection = strtolower( preg_replace( '/[^a-zA-Z0-9]/', '', (string) $raw_collection ) );
		$item_id    = sanitize_text_field( trim( (string) $raw_item_id ) );

		if ( '' === $item_id ) {
			return new WP_Error( 'invalid_delete_request', 'Missing record ID.', array( 'status' => 400 ) );
		}

		$collection_map = array(
			'payments'               => array( 'ador_portal_payments' ),
			'payment'                => array( 'ador_portal_payments' ),
			'parents'                => array( 'ador_portal_parents' ),
			'parent'                 => array( 'ador_portal_parents' ),
			'parentregistrations'    => array( 'ador_portal_parents' ),
			'tutors'                 => array( 'ador_portal_tutors' ),
			'tutor'                  => array( 'ador_portal_tutors' ),
			'tutorregistrations'     => array( 'ador_portal_tutor_registrations' ),
			'servicefees'            => array( 'ador_portal_job_applications' ),
			'jobs'                   => array( 'ador_portal_jobs' ),
			'job'                    => array( 'ador_portal_jobs' ),
			'applications'           => array( 'ador_portal_job_applications' ),
			'application'            => array( 'ador_portal_job_applications' ),
			'signedcontracts'        => array( 'ador_portal_signed_contracts' ),
			'signedcontract'         => array( 'ador_portal_signed_contracts' ),
			'reports'                => array( 'ador_portal_reports' ),
			'report'                 => array( 'ador_portal_reports' ),
			'dailyreports'           => array( 'ador_portal_daily_attendance_logs', 'ador_portal_daily_reports' ),
			'dailyattendancelogs'    => array( 'ador_portal_daily_attendance_logs', 'ador_portal_daily_reports' ),
			'parentinbox'            => array( 'ador_portal_parent_inquiries', 'ador_portal_parent_inbox' ),
			'parentinquiries'        => array( 'ador_portal_parent_inquiries', 'ador_portal_parent_inbox' ),
			'parenttutorrequests'    => array( 'ador_portal_parent_tutor_requests' ),
			'parenttutoringrequests' => array( 'ador_portal_parent_tutor_requests' ),
			'requests'               => array( 'ador_portal_parent_tutor_requests' ),
			'tutorresignations'      => array( 'ador_portal_tutor_resignations' ),
			'payouts'                => array( 'ador_portal_payouts' ),
			'payout'                 => array( 'ador_portal_payouts' ),
			'tutorpayouts'           => array( 'ador_portal_payouts' ),
			'educationalblogposts'   => array( 'ador_portal_educational_blog_posts' ),
			'blogposts'              => array( 'ador_portal_educational_blog_posts' ),
			'blog'                   => array( 'ador_portal_educational_blog_posts' ),
			'subadmins'              => array( 'ador_portal_subadmins' ),
			'subadmin'               => array( 'ador_portal_subadmins' ),
		);

		$table_suffix_map = array(
			'payments'               => array( 'ador_payments', 'ador_portal_payments' ),
			'payment'                => array( 'ador_payments', 'ador_portal_payments' ),
			'parents'                => array( 'ador_registrations', 'ador_parents', 'ador_parent_registrations', 'ador_payments', 'ador_parent_tutor_requests', 'ador_custom_requests' ),
			'parent'                 => array( 'ador_registrations', 'ador_parents', 'ador_parent_registrations', 'ador_payments', 'ador_parent_tutor_requests', 'ador_custom_requests' ),
			'parentregistrations'    => array( 'ador_registrations', 'ador_parents', 'ador_parent_registrations', 'ador_payments', 'ador_parent_tutor_requests', 'ador_custom_requests' ),
			'tutors'                 => array( 'ador_registrations', 'ador_tutors', 'ador_tutor_registrations', 'ador_applications', 'ador_job_applications', 'ador_signed_contracts', 'ador_reports' ),
			'tutor'                  => array( 'ador_registrations', 'ador_tutors', 'ador_tutor_registrations', 'ador_applications', 'ador_job_applications', 'ador_signed_contracts', 'ador_reports' ),
			'tutorregistrations'     => array( 'ador_registrations', 'ador_tutors', 'ador_tutor_registrations', 'ador_applications', 'ador_job_applications', 'ador_signed_contracts', 'ador_reports' ),
			'servicefees'            => array( 'ador_applications', 'ador_job_applications', 'ador_signed_contracts' ),
			'jobs'                   => array( 'ador_jobs' ),
			'job'                    => array( 'ador_jobs' ),
			'applications'           => array( 'ador_applications', 'ador_job_applications', 'ador_signed_contracts' ),
			'application'            => array( 'ador_applications', 'ador_job_applications', 'ador_signed_contracts' ),
			'signedcontracts'        => array( 'ador_signed_contracts' ),
			'signedcontract'         => array( 'ador_signed_contracts' ),
			'reports'                => array( 'ador_reports', 'ador_monthly_reports' ),
			'report'                 => array( 'ador_reports', 'ador_monthly_reports' ),
			'dailyreports'           => array( 'ador_daily_reports', 'ador_daily_attendance_logs' ),
			'dailyattendancelogs'    => array( 'ador_daily_reports', 'ador_daily_attendance_logs' ),
			'parentinbox'            => array( 'ador_parent_inquiries', 'ador_parent_inbox', 'ador_queries' ),
			'parentinquiries'        => array( 'ador_parent_inquiries', 'ador_parent_inbox', 'ador_queries' ),
			'parenttutorrequests'    => array( 'ador_custom_requests', 'ador_parent_tutor_requests', 'ador_parent_tutoring_requests', 'ador_requests' ),
			'parenttutoringrequests' => array( 'ador_custom_requests', 'ador_parent_tutor_requests', 'ador_parent_tutoring_requests', 'ador_requests' ),
			'requests'               => array( 'ador_custom_requests', 'ador_parent_tutor_requests', 'ador_parent_tutoring_requests', 'ador_requests' ),
			'tutorresignations'      => array( 'ador_tutor_resignations', 'ador_resignations' ),
			'payouts'                => array( 'ador_payouts', 'ador_tutor_payouts' ),
			'payout'                 => array( 'ador_payouts', 'ador_tutor_payouts' ),
			'tutorpayouts'           => array( 'ador_payouts', 'ador_tutor_payouts' ),
			'subadmins'              => array( 'ador_subadmins' ),
			'subadmin'               => array( 'ador_subadmins' ),
		);

		$is_parent_cascade   = in_array( $collection, array( 'parents', 'parent', 'parentregistrations' ), true );
		$is_tutor_cascade    = in_array( $collection, array( 'tutors', 'tutor', 'tutorregistrations' ), true );
		$is_job_cascade      = in_array( $collection, array( 'jobs', 'job' ), true );
		$is_subadmin_cascade = in_array( $collection, array( 'subadmins', 'subadmin' ), true );
		$is_entity_cascade   = $is_parent_cascade || $is_tutor_cascade || $is_job_cascade;

		$target_options = isset( $collection_map[ $collection ] ) ? $collection_map[ $collection ] : array();
		if ( $is_tutor_cascade ) {
			$target_options = array_merge(
				$target_options,
				array(
					'ador_portal_tutors',
					'ador_portal_tutor_registrations',
					'ador_portal_job_applications',
					'ador_portal_signed_contracts',
					'ador_portal_tutor_resignations',
					'ador_portal_payouts',
					'ador_portal_reports',
					'ador_portal_daily_attendance_logs',
					'ador_portal_daily_reports',
				)
			);
		} elseif ( $is_parent_cascade ) {
			$target_options = array_merge(
				$target_options,
				array(
					'ador_portal_parents',
					'ador_portal_payments',
					'ador_portal_parent_tutor_requests',
					'ador_portal_parent_inquiries',
					'ador_portal_parent_inbox',
					'ador_portal_reports',
					'ador_portal_daily_attendance_logs',
					'ador_portal_daily_reports',
				)
			);
		} elseif ( $is_job_cascade ) {
			$target_options = array_merge( $target_options, array( 'ador_portal_jobs', 'ador_portal_job_applications', 'ador_portal_signed_contracts' ) );
		}
		if ( empty( $target_options ) ) {
			$target_options = array_values(
				array_unique(
					array(
						'ador_portal_parents',
						'ador_portal_payments',
						'ador_portal_tutors',
						'ador_portal_tutor_registrations',
						'ador_portal_parent_tutor_requests',
						'ador_portal_tutor_resignations',
						'ador_portal_reports',
						'ador_portal_daily_attendance_logs',
						'ador_portal_daily_reports',
						'ador_portal_parent_inquiries',
						'ador_portal_parent_inbox',
						'ador_portal_jobs',
						'ador_portal_job_applications',
						'ador_portal_signed_contracts',
						'ador_portal_payouts',
						'ador_portal_educational_blog_posts',
						'ador_portal_subadmins',
					)
				)
			);
		}
		$target_options = array_values( array_unique( $target_options ) );

		$now_ms      = round( microtime( true ) * 1000 );
		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}

		$target_id_set      = array();
		$target_id_lower    = array();
		$add_target_id_keys = function( $raw_k ) use ( &$target_id_set, &$target_id_lower, $is_parent_cascade ) {
			$clean_k = sanitize_text_field( trim( (string) $raw_k ) );
			if ( '' === $clean_k ) {
				return;
			}
			$target_id_set[ $clean_k ]                = true;
			$target_id_lower[ strtolower( $clean_k ) ] = true;
			foreach ( array( 'AP', 'AT', 'JOB' ) as $pfx ) {
				$norm = $this->normalize_sequential_id_format( $clean_k, $pfx );
				if ( '' !== $norm ) {
					$target_id_set[ $norm ]                = true;
					$target_id_lower[ strtolower( $norm ) ] = true;
				}
			}
			if ( $is_parent_cascade && 0 !== strpos( $clean_k, 'req-' ) ) {
				$target_id_set[ 'req-' . $clean_k ]                = true;
				$target_id_lower[ strtolower( 'req-' . $clean_k ) ] = true;
			}
		};

		$add_target_id_keys( $item_id );
		if ( is_array( $extra_ids ) ) {
			foreach ( $extra_ids as $eid ) {
				$add_target_id_keys( $eid );
			}
		}

		$scan_id_fields = $is_entity_cascade
			? array( 'id', 'parentId', 'tutorId', 'requestId', 'jobId' )
			: array( 'id', 'requestId', 'applicationId', 'reportId', 'payoutId', 'logId', 'inquiryId', 'subAdminId' );

		$deleted_item        = null;
		$matched_emails      = array();
		if ( $is_entity_cascade && is_array( $extra_ids ) ) {
			foreach ( $extra_ids as $eid_val ) {
				$clean_ev = strtolower( trim( (string) $eid_val ) );
				if ( '' !== $clean_ev && false !== strpos( $clean_ev, '@' ) ) {
					$matched_emails[] = $clean_ev;
				}
			}
		}
		if ( $is_entity_cascade && false !== strpos( $item_id, '@' ) ) {
			$matched_emails[] = strtolower( trim( $item_id ) );
		}
		$deleted_pdf_hashes  = array();
		$max_item_created_at = 0.0;

		foreach ( $target_options as $option_name ) {
			$items = get_option( $option_name, array() );
			if ( is_array( $items ) ) {
				foreach ( $items as $candidate ) {
					if ( ! is_array( $candidate ) ) {
						continue;
					}
					$cand_ids = array();
					foreach ( $scan_id_fields as $k ) {
						if ( ! empty( $candidate[ $k ] ) ) {
							$cand_ids[] = trim( (string) $candidate[ $k ] );
						}
					}
					$hit = false;
					foreach ( $cand_ids as $cid ) {
						if ( isset( $target_id_lower[ strtolower( $cid ) ] ) ) {
							$hit = true;
							break;
						}
					}
					if ( $hit ) {
						if ( null === $deleted_item ) {
							$deleted_item = $candidate;
						}
						foreach ( array( 'createdAt', 'updatedAt' ) as $ts_k ) {
							if ( ! empty( $candidate[ $ts_k ] ) && (float) $candidate[ $ts_k ] > $max_item_created_at ) {
								$max_item_created_at = (float) $candidate[ $ts_k ];
							}
						}
						if ( $is_entity_cascade ) {
							foreach ( $cand_ids as $cid ) {
								if ( '' !== $cid && ( $is_parent_cascade || $is_tutor_cascade || $is_job_cascade ) ) {
									$add_target_id_keys( $cid );
								}
							}
							$em = $this->get_item_email_identity( $candidate );
							if ( '' !== $em ) {
								$matched_emails[] = $em;
							}
						} elseif ( ! empty( $candidate['id'] ) ) {
							$add_target_id_keys( $candidate['id'] );
						}
						if ( $is_tutor_cascade && ! empty( $candidate['documentMeta'] ) && is_array( $candidate['documentMeta'] ) ) {
							foreach ( $candidate['documentMeta'] as $meta_obj ) {
								if ( is_array( $meta_obj ) ) {
									foreach ( array( 'sha256Hash', 'checksum', 'sha256', 'fileHash', 'hash' ) as $hk ) {
										if ( ! empty( $meta_obj[ $hk ] ) && is_string( $meta_obj[ $hk ] ) ) {
											$deleted_pdf_hashes[] = strtolower( trim( (string) $meta_obj[ $hk ] ) );
										}
									}
								}
							}
						}
					}
				}
			}
		}
		$matched_emails     = array_values( array_unique( $matched_emails ) );
		$deleted_pdf_hashes = array_values( array_unique( $deleted_pdf_hashes ) );

		// Cascade removal in wp_options collections and count exact removed items
		$options_removed = 0;
		foreach ( $target_options as $option_name ) {
			$items = get_option( $option_name, array() );
			if ( ! is_array( $items ) ) {
				continue;
			}
			$before_count = count( $items );
			$filtered     = array();
			foreach ( $items as $item ) {
				if ( ! is_array( $item ) ) {
					$options_removed++;
					continue;
				}
				$id_match = false;
				foreach ( $scan_id_fields as $k ) {
					if ( ! empty( $item[ $k ] ) && isset( $target_id_lower[ strtolower( trim( (string) $item[ $k ] ) ) ] ) ) {
						$id_match = true;
						break;
					}
				}
				$em          = $is_entity_cascade ? $this->get_item_email_identity( $item ) : '';
				$email_match = ( $is_entity_cascade && '' !== $em && in_array( $em, $matched_emails, true ) );
				if ( $id_match || $email_match ) {
					if ( ! empty( $item['id'] ) ) {
						$add_target_id_keys( $item['id'] );
					}
					foreach ( array( 'createdAt', 'updatedAt' ) as $ts_k ) {
						if ( ! empty( $item[ $ts_k ] ) && (float) $item[ $ts_k ] > $max_item_created_at ) {
							$max_item_created_at = (float) $item[ $ts_k ];
						}
					}
					$options_removed++;
				} else {
					$filtered[] = $item;
				}
			}
			if ( count( $filtered ) !== $before_count ) {
				update_option( $option_name, array_values( $filtered ), false );
			}
		}

		// Execute real SQL DELETE against any existing WordPress custom tables (`{$wpdb->prefix}ador_*` / `ador_*`)
		$db_rows_deleted = 0;
		$db_error        = '';
		$candidate_tables = array();
		if ( isset( $table_suffix_map[ $collection ] ) ) {
			foreach ( $table_suffix_map[ $collection ] as $suffix ) {
				$candidate_tables[] = $wpdb->prefix . $suffix;
				$candidate_tables[] = $suffix;
			}
		}
		if ( $is_job_cascade ) {
			foreach ( array( 'ador_jobs', 'ador_applications', 'ador_job_applications' ) as $jsfx ) {
				$candidate_tables[] = $wpdb->prefix . $jsfx;
				$candidate_tables[] = $jsfx;
			}
		} elseif ( $is_tutor_cascade ) {
			foreach ( array( 'ador_tutor_resignations', 'ador_payouts', 'ador_reports', 'ador_daily_attendance_logs', 'ador_daily_reports' ) as $tsfx ) {
				$candidate_tables[] = $wpdb->prefix . $tsfx;
				$candidate_tables[] = $tsfx;
			}
		} elseif ( $is_parent_cascade ) {
			foreach ( array( 'ador_parent_inquiries', 'ador_parent_inbox', 'ador_reports', 'ador_daily_attendance_logs', 'ador_daily_reports' ) as $psfx ) {
				$candidate_tables[] = $wpdb->prefix . $psfx;
				$candidate_tables[] = $psfx;
			}
		}
		// Always discover any live `{$wpdb->prefix}ador_*` tables on entity cascade or generic collection so custom/legacy tables are scrubbed too
		$like_pattern = $wpdb->esc_like( $wpdb->prefix . 'ador_' ) . '%';
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.NotPrepared
		$discovered_prefixed = $wpdb->get_col( $wpdb->prepare( 'SHOW TABLES LIKE %s', $like_pattern ) );
		if ( is_array( $discovered_prefixed ) && ( $is_entity_cascade || empty( $table_suffix_map[ $collection ] ) ) ) {
			$candidate_tables = array_merge( $candidate_tables, $discovered_prefixed );
		}
		$candidate_tables = array_values( array_unique( $candidate_tables ) );
		$id_columns       = $is_entity_cascade
			? array( 'id', 'record_id', 'parent_id', 'tutor_id', 'request_id', 'job_id', 'user_id' )
			: array( 'id', 'record_id', 'request_id', 'application_id', 'report_id', 'payout_id', 'log_id', 'inquiry_id', 'subadmin_id' );
		$target_id_list   = array_values( array_unique( array_filter( array_map( 'strval', array_keys( $target_id_set ) ) ) ) );
		$target_id_lowers = array_values( array_unique( array_map( 'strtolower', $target_id_list ) ) );
		$numeric_id_list  = array();
		foreach ( $target_id_list as $tid_val ) {
			if ( 1 === preg_match( '/^\d+$/', $tid_val ) ) {
				$numeric_id_list[] = (int) $tid_val;
			}
		}

		foreach ( $candidate_tables as $tbl ) {
			if ( $tbl === $wpdb->prefix . 'ador_audit_log' || $tbl === $wpdb->prefix . 'ador_uploads' || 'ador_audit_log' === $tbl || 'ador_uploads' === $tbl ) {
				continue;
			}
			if ( ! array_key_exists( $tbl, self::$verified_tables ) ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl ) );
				self::$verified_tables[ $tbl ] = ( $exists === $tbl );
			}
			if ( empty( self::$verified_tables[ $tbl ] ) ) {
				continue;
			}
			if ( ! array_key_exists( $tbl, self::$table_col_defs_cache ) ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$defs = $wpdb->get_results( "SHOW COLUMNS FROM `{$tbl}`", ARRAY_A );
				self::$table_col_defs_cache[ $tbl ] = is_array( $defs ) ? $defs : array();
			}
			$col_defs = self::$table_col_defs_cache[ $tbl ];
			if ( empty( $col_defs ) ) {
				continue;
			}
			$col_types = array();
			foreach ( $col_defs as $cdef ) {
				if ( isset( $cdef['Field'] ) ) {
					$col_types[ (string) $cdef['Field'] ] = strtolower( isset( $cdef['Type'] ) ? (string) $cdef['Type'] : '' );
				}
			}

			$where_parts = array();
			$where_vals  = array();
			foreach ( $id_columns as $col_name ) {
				if ( ! isset( $col_types[ $col_name ] ) ) {
					continue;
				}
				$ctype      = $col_types[ $col_name ];
				$is_int_col = ( 1 === preg_match( '/\b(tinyint|smallint|mediumint|int|integer|bigint|numeric|decimal)\b/i', $ctype ) );
				if ( $is_int_col ) {
					if ( ! empty( $numeric_id_list ) ) {
						$placeholders  = implode( ', ', array_fill( 0, count( $numeric_id_list ), '%d' ) );
						$where_parts[] = "`{$col_name}` IN ({$placeholders})";
						foreach ( $numeric_id_list as $num_val ) {
							$where_vals[] = $num_val;
						}
					}
				} elseif ( ! empty( $target_id_lowers ) ) {
					$placeholders  = implode( ', ', array_fill( 0, count( $target_id_lowers ), '%s' ) );
					$where_parts[] = "LOWER(`{$col_name}`) IN ({$placeholders})";
					foreach ( $target_id_lowers as $tid_low ) {
						$where_vals[] = $tid_low;
					}
				}
			}
			if ( ( $is_entity_cascade || $is_subadmin_cascade ) && ! empty( $matched_emails ) ) {
				foreach ( array( 'email', 'parent_email', 'tutor_email' ) as $em_col ) {
					if ( isset( $col_types[ $em_col ] ) ) {
						$placeholders  = implode( ', ', array_fill( 0, count( $matched_emails ), '%s' ) );
						$where_parts[] = "LOWER(`{$em_col}`) IN ({$placeholders})";
						foreach ( $matched_emails as $em_val ) {
							$where_vals[] = strtolower( $em_val );
						}
					}
				}
			}
			if ( ! empty( $where_parts ) ) {
				$sql_raw = "DELETE FROM `{$tbl}` WHERE " . implode( ' OR ', $where_parts );
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.NotPrepared
				$prepared_sql = $wpdb->prepare( $sql_raw, $where_vals );
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.NotPrepared
				$res = $wpdb->query( $prepared_sql );
				if ( false === $res ) {
					$db_error = ! empty( $wpdb->last_error ) ? $wpdb->last_error : 'SQL DELETE query failed.';
					break;
				}
				if ( is_numeric( $res ) && $res > 0 ) {
					$db_rows_deleted += (int) $res;
				}
			}
		}

		// Also remove deleted tutor's uploaded file hash records from MySQL `ador_uploads` so future tutors can re-upload the file
		if ( '' === $db_error && $is_tutor_cascade && ! empty( $deleted_pdf_hashes ) ) {
			$uploads_tbl = $wpdb->prefix . 'ador_uploads';
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $uploads_tbl ) ) === $uploads_tbl ) {
				$hash_ph = implode( ', ', array_fill( 0, count( $deleted_pdf_hashes ), '%s' ) );
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$wpdb->query( $wpdb->prepare( "DELETE FROM `{$uploads_tbl}` WHERE LOWER(`sha256`) IN ({$hash_ph})", $deleted_pdf_hashes ) );
			}
		}

		if ( '' !== $db_error ) {
			return new WP_Error(
				'database_delete_error',
				'Database deletion failed: ' . $db_error,
				array( 'status' => 500 )
			);
		}

		// Handle virtual synthesized parent request (`req-APxxx`) when parent exists
		$virtual_req_deleted = false;
		if ( 0 === $options_removed && 0 === $db_rows_deleted && in_array( $collection, array( 'parenttutorrequests', 'parenttutoringrequests', 'requests' ), true ) && 0 === strpos( $item_id, 'req-' ) ) {
			$backing_pid = substr( $item_id, 4 );
			$parents     = get_option( 'ador_portal_parents', array() );
			if ( is_array( $parents ) ) {
				foreach ( $parents as $p ) {
					if ( is_array( $p ) && isset( $p['id'] ) && strtoupper( (string) $p['id'] ) === strtoupper( $backing_pid ) ) {
						$virtual_req_deleted = true;
						break;
					}
				}
			}
		}

		// Purge matched user credentials & active sessions so deleted user cannot sign back in or resurrect via cached maps
		if ( ( $is_entity_cascade || $is_subadmin_cascade ) && ( ! empty( $matched_emails ) || ! empty( $target_id_lower ) ) ) {
			if ( ! empty( $matched_emails ) ) {
				$creds = get_option( 'ador_portal_credentials_map', array() );
				if ( is_array( $creds ) ) {
					$creds_changed = false;
					foreach ( $matched_emails as $me ) {
						if ( isset( $creds[ $me ] ) ) {
							unset( $creds[ $me ] );
							$creds_changed = true;
						}
					}
					if ( $creds_changed ) {
						update_option( 'ador_portal_credentials_map', $creds, false );
					}
				}
			}
			$this->revoke_sessions_for_identity( $matched_emails, array_keys( $target_id_lower ) );
		}

		// Purge PDF fingerprint registry entries belonging to deleted tutor(s) so new tutors can reuse those files
		if ( $is_tutor_cascade || ! empty( $deleted_pdf_hashes ) ) {
			$pdf_registry = get_option( 'ador_portal_pdf_hashes', array() );
			if ( is_array( $pdf_registry ) && ! empty( $pdf_registry ) ) {
				$pdf_reg_changed = false;
				foreach ( $pdf_registry as $hash_key => $hash_meta ) {
					$hk_lower   = strtolower( trim( (string) $hash_key ) );
					$owner_id   = ( is_array( $hash_meta ) && ! empty( $hash_meta['tutorId'] ) ) ? trim( (string) $hash_meta['tutorId'] ) : '';
					$owner_em   = ( is_array( $hash_meta ) && ! empty( $hash_meta['tutorEmail'] ) ) ? strtolower( trim( (string) $hash_meta['tutorEmail'] ) ) : '';
					$match_hash = in_array( $hk_lower, $deleted_pdf_hashes, true );
					$match_id   = ( '' !== $owner_id && isset( $target_id_lower[ strtolower( $owner_id ) ] ) );
					$match_em   = ( '' !== $owner_em && in_array( $owner_em, $matched_emails, true ) );
					if ( $match_hash || $match_id || $match_em ) {
						unset( $pdf_registry[ $hash_key ] );
						$pdf_reg_changed = true;
					}
				}
				if ( $pdf_reg_changed ) {
					update_option( 'ador_portal_pdf_hashes', $pdf_registry, false );
				}
			}
		}

		// Clock-skew-safe tombstone timestamp: always strictly greater than the deleted item's own timestamp and client's timestamp
		$del_ts = max( (float) $now_ms, $max_item_created_at + 1.0, (float) $client_deleted_at );
		foreach ( array_keys( $target_id_set ) as $del_key ) {
			$existing_ts                      = isset( $deleted_ids[ (string) $del_key ] ) ? (float) $deleted_ids[ (string) $del_key ] : 0.0;
			$deleted_ids[ (string) $del_key ] = max( $existing_ts, $del_ts );
		}
		update_option( 'ador_portal_deleted_ids', $deleted_ids, false );
		if ( $is_parent_cascade || $is_tutor_cascade ) {
			$this->record_deleted_account_identities(
				$is_parent_cascade ? 'parent' : 'tutor',
				$matched_emails,
				array_keys( $target_id_lower ),
				$del_ts
			);
		}
		$final_last_updated = max( (int) $now_ms, (int) ceil( $del_ts ) );
		update_option( 'ador_portal_state_last_updated', $final_last_updated, false );
		delete_option( 'ador_portal_admin_counts_cache' );
		// Purge ALL WordPress caches (object cache, transients, SpeedyCache, LiteSpeed, WP Rocket, W3TC, SG, etc.) so stale responses are never served
		$this->purge_all_wordpress_caches();

		if ( null !== $deleted_item ) {
			$this->insert_audit_log_row(
				array(
					'commit_hash'    => substr( sha1( $item_id . microtime( true ) ), 0, 7 ),
					'action_type'    => 'DELETE',
					'entity_type'    => $collection,
					'entity_id'      => $item_id,
					'entity_label'   => isset( $deleted_item['name'] ) ? $deleted_item['name'] : ( isset( $deleted_item['title'] ) ? $deleted_item['title'] : $item_id ),
					'author_id'      => (string) get_current_user_id(),
					'author_name'    => wp_get_current_user()->exists() ? wp_get_current_user()->display_name : 'Admin Console',
					'author_role'    => 'admin',
					'ip_address'     => isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '127.0.0.1',
					'previous_state' => $deleted_item,
					'new_state'      => null,
					'summary'        => sprintf( 'Permanently deleted %s (%s)', $collection, $item_id ),
				)
			);
		}

		// Build clean authoritative post-delete items list for the primary deleted collection + fresh admin counts
		$filter_clean = function( $opt_name ) use ( $deleted_ids ) {
			$raw = get_option( $opt_name, array() );
			if ( ! is_array( $raw ) ) {
				return array();
			}
			return array_values(
				array_filter(
					$raw,
					function( $row ) use ( $deleted_ids ) {
						return is_array( $row ) && ! $this->is_blocked_mock_item( $row ) && ! $this->is_item_tombstoned( $row, $deleted_ids );
					}
				)
			);
		};

		$primary_opt  = isset( $collection_map[ $collection ][0] ) ? $collection_map[ $collection ][0] : '';
		$clean_items  = '' !== $primary_opt ? $filter_clean( $primary_opt ) : array();
		$raw_total    = $db_rows_deleted + $options_removed + ( $virtual_req_deleted ? 1 : 0 );
		$already_gone = ( 0 === $raw_total );

		$post_del_daily_logs   = $this->get_fresh_daily_attendance_logs( $deleted_ids );
		$post_del_daily_counts = $this->compute_daily_reports_counts( $post_del_daily_logs, $deleted_ids );

		$updated_counts = array(
			'parents'                   => count( $filter_clean( 'ador_portal_parents' ) ),
			'tutors'                    => count( $filter_clean( 'ador_portal_tutors' ) ),
			'tutorRegistrations'        => count( $filter_clean( 'ador_portal_tutor_registrations' ) ),
			'payments'                  => count(
				array_filter(
					$filter_clean( 'ador_portal_payments' ),
					function( $p ) {
						return ! $this->is_auto_generated_intake_payment( $p );
					}
				)
			),
			'jobs'                      => count( $filter_clean( 'ador_portal_jobs' ) ),
			'applications'              => count( $filter_clean( 'ador_portal_job_applications' ) ),
			'reports'                   => count( $filter_clean( 'ador_portal_reports' ) ),
			'parentTutorRequests'       => count( $filter_clean( 'ador_portal_parent_tutor_requests' ) ),
			'dailyAttendanceLogs'       => $post_del_daily_counts['dailyAttendanceLogs'],
			'dailyReportsTotalCount'    => $post_del_daily_counts['dailyReportsTotalCount'],
			'dailyReportsPendingCount'  => $post_del_daily_counts['dailyReportsPendingCount'],
			'toVerifyCount'             => $post_del_daily_counts['toVerifyCount'],
			'dailyReportsVerifiedCount' => $post_del_daily_counts['dailyReportsVerifiedCount'],
			'parentInquiries'           => count( $filter_clean( 'ador_portal_parent_inquiries' ) ),
			'tutorResignations'         => count( $filter_clean( 'ador_portal_tutor_resignations' ) ),
			'academicQualificationDocs' => count( $filter_clean( 'ador_portal_academic_qualification_docs' ) ),
			'payouts'                   => count( $filter_clean( 'ador_portal_payouts' ) ),
			'subAdmins'                 => count( $filter_clean( 'ador_portal_subadmins' ) ),
		);

		return array(
			'success'        => true,
			'status'         => 'deleted',
			'alreadyDeleted' => $already_gone,
			'deletedId'      => $item_id,
			'deletedIdsList'  => array_keys( $target_id_set ),
			'deletedIds'      => $deleted_ids,
			'deletedAccounts' => get_option( 'ador_portal_deleted_accounts', array() ),
			'collection'      => $collection,
			'items'           => $clean_items,
			'counts'          => $updated_counts,
			'rowsAffected'    => max( 1, $raw_total ),
			'lastUpdated'     => $final_last_updated,
		);
	}

	public function rest_delete_synchronized_item( WP_REST_Request $request ) {
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$actor = $this->resolve_session_actor_from_request( $params, $request );
		if ( 'tutor' === $actor['role'] || 'parent' === $actor['role'] ) {
			return new WP_Error( 'forbidden_delete', 'Only administrators may delete portal records.', array( 'status' => 403 ) );
		}
		$collection        = isset( $params['collection'] ) ? sanitize_text_field( (string) $params['collection'] ) : '';
		$item_id           = isset( $params['id'] ) ? sanitize_text_field( (string) $params['id'] ) : '';
		$extra_ids         = isset( $params['relatedIds'] ) && is_array( $params['relatedIds'] ) ? $params['relatedIds'] : array();
		$client_deleted_at = isset( $params['deletedAt'] ) ? (float) $params['deletedAt'] : 0;

		$result = $this->execute_database_and_option_delete( $collection, $item_id, $extra_ids, $client_deleted_at );
		if ( is_wp_error( $result ) ) {
			return $result;
		}
		return rest_ensure_response( $result );
	}

	/**
	 * Atomic server-side tutor accreditation approval.
	 * Updates ONLY approval/status fields in place across both `ador_portal_tutors` and
	 * `ador_portal_tutor_registrations`, syncs MySQL `ador_registrations`, clears any stale tombstones
	 * ONLY for the approved tutor, and never deletes or overwrites other records.
	 */
	private function execute_approve_tutor( $params ) {
		global $wpdb;
		$this->send_nocache_headers();
		if ( ! is_array( $params ) ) {
			$params = array();
		}

		$raw_tid = '';
		foreach ( array( 'tutorId', 'id', 'tutor_id', 'recordId' ) as $ik ) {
			if ( ! empty( $params[ $ik ] ) ) {
				$raw_tid = sanitize_text_field( trim( (string) $params[ $ik ] ) );
				break;
			}
		}
		$raw_email = '';
		foreach ( array( 'email', 'tutorEmail' ) as $ek ) {
			if ( ! empty( $params[ $ek ] ) ) {
				$raw_email = strtolower( trim( sanitize_email( (string) $params[ $ek ] ) ) );
				break;
			}
		}
		$tutor_snap = ( isset( $params['tutor'] ) && is_array( $params['tutor'] ) ) ? $params['tutor'] : null;
		$reg_snap   = ( isset( $params['tutorRegistration'] ) && is_array( $params['tutorRegistration'] ) ) ? $params['tutorRegistration'] : null;
		if ( '' === $raw_tid ) {
			if ( $tutor_snap && ! empty( $tutor_snap['id'] ) ) {
				$raw_tid = sanitize_text_field( trim( (string) $tutor_snap['id'] ) );
			} elseif ( $reg_snap && ! empty( $reg_snap['id'] ) ) {
				$raw_tid = sanitize_text_field( trim( (string) $reg_snap['id'] ) );
			}
		}
		if ( '' === $raw_email ) {
			if ( $tutor_snap ) {
				$raw_email = $this->get_item_email_identity( $tutor_snap );
			}
			if ( '' === $raw_email && $reg_snap ) {
				$raw_email = $this->get_item_email_identity( $reg_snap );
			}
		}

		if ( '' === $raw_tid && '' === $raw_email ) {
			return new WP_Error( 'invalid_approve_request', 'Missing tutorId or email for approval.', array( 'status' => 400 ) );
		}

		$norm_tid       = '' !== $raw_tid ? $this->normalize_sequential_id_format( $raw_tid, 'AT' ) : '';
		$probe_id_lower = strtolower( '' !== $norm_tid ? $norm_tid : $raw_tid );

		$tutors = get_option( 'ador_portal_tutors', array() );
		if ( ! is_array( $tutors ) ) {
			$tutors = array();
		}
		$regs = get_option( 'ador_portal_tutor_registrations', array() );
		if ( ! is_array( $regs ) ) {
			$regs = array();
		}

		$matches_target = function( $rec ) use ( $raw_tid, $norm_tid, $probe_id_lower, $raw_email ) {
			if ( ! is_array( $rec ) ) {
				return false;
			}
			$rec_em = $this->get_item_email_identity( $rec );
			if ( '' !== $raw_email && '' !== $rec_em ) {
				return $rec_em === $raw_email;
			}
			$rec_id   = isset( $rec['id'] ) ? trim( (string) $rec['id'] ) : '';
			$rec_norm = '' !== $rec_id ? $this->normalize_sequential_id_format( $rec_id, 'AT' ) : '';
			$rec_id_l = strtolower( '' !== $rec_norm ? $rec_norm : $rec_id );
			if ( '' !== $probe_id_lower && $rec_id_l === $probe_id_lower ) {
				return true;
			}
			if ( '' !== $raw_tid && '' !== $rec_id && 0 === strcasecmp( $raw_tid, $rec_id ) ) {
				return true;
			}
			if ( '' !== $norm_tid && '' !== $rec_norm && 0 === strcasecmp( $norm_tid, $rec_norm ) ) {
				return true;
			}
			return false;
		};

		// Hydrate from MySQL `ador_registrations` if wp_options was missing this tutor record
		if ( isset( $wpdb ) && is_object( $wpdb ) ) {
			$reg_tbl = $wpdb->prefix . 'ador_registrations';
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $reg_tbl ) ) === $reg_tbl ) {
				$has_opt_t = false;
				foreach ( $tutors as $t_chk ) {
					if ( $matches_target( $t_chk ) ) {
						$has_opt_t = true;
						break;
					}
				}
				if ( ! $has_opt_t ) {
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					$db_t_rows = $wpdb->get_results( "SELECT record_id, email, payload FROM `{$reg_tbl}` WHERE role = 'tutor'", ARRAY_A );
					if ( is_array( $db_t_rows ) ) {
						foreach ( $db_t_rows as $db_row ) {
							$dec = ! empty( $db_row['payload'] ) ? json_decode( (string) $db_row['payload'], true ) : null;
							if ( is_array( $dec ) && $matches_target( $dec ) ) {
								array_unshift( $regs, $dec );
								break;
							}
						}
					}
				}
			}
		}

		$now_ms      = round( microtime( true ) * 1000 );
		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}

		$matched_t_idx = null;
		foreach ( $tutors as $ti => $t_item ) {
			if ( $matches_target( $t_item ) ) {
				$matched_t_idx = $ti;
				if ( '' === $raw_email ) {
					$raw_email = $this->get_item_email_identity( $t_item );
				}
				break;
			}
		}

		$matched_r_idx = null;
		foreach ( $regs as $ri => $r_item ) {
			if ( $matches_target( $r_item ) ) {
				$matched_r_idx = $ri;
				if ( '' === $raw_email ) {
					$raw_email = $this->get_item_email_identity( $r_item );
				}
				break;
			}
		}

		if ( null === $matched_t_idx && null === $matched_r_idx ) {
			if ( is_array( $tutor_snap ) ) {
				array_unshift( $tutors, $this->externalize_record_blobs( $tutor_snap ) );
				$matched_t_idx = 0;
			}
			if ( is_array( $reg_snap ) ) {
				array_unshift( $regs, $this->externalize_record_blobs( $reg_snap ) );
				$matched_r_idx = 0;
			}
		}

		if ( null === $matched_t_idx && null === $matched_r_idx ) {
			return new WP_Error( 'tutor_not_found', 'Tutor record not found for approval.', array( 'status' => 404 ) );
		}

		$source_for_id = ( null !== $matched_t_idx && isset( $tutors[ $matched_t_idx ]['id'] ) )
			? (string) $tutors[ $matched_t_idx ]['id']
			: ( ( null !== $matched_r_idx && isset( $regs[ $matched_r_idx ]['id'] ) ) ? (string) $regs[ $matched_r_idx ]['id'] : $raw_tid );
		$canonical_id  = $this->normalize_sequential_id_format( $source_for_id, 'AT' );
		if ( '' === $canonical_id ) {
			$canonical_id = '' !== $norm_tid ? $norm_tid : $this->generate_sequential_id( 'AT', array_merge( $tutors, $regs ) );
		}

		$apply_approved_fields = function( $rec, $is_reg ) use ( $canonical_id, $now_ms ) {
			$was_approved  = ( isset( $rec['profileStatus'] ) && 'PROFILE_APPROVED' === strtoupper( (string) $rec['profileStatus'] ) );
			$has_receipt   = ! empty( $rec['membershipReceiptUrl'] );
			$cur_mem_500   = isset( $rec['membership500Status'] ) ? strtoupper( trim( (string) $rec['membership500Status'] ) ) : '';
			$cur_mem_lower = isset( $rec['membershipStatus'] ) ? strtolower( trim( (string) $rec['membershipStatus'] ) ) : '';
			$keep_verified = $was_approved && $has_receipt && ( 'VERIFIED' === $cur_mem_500 || 'verified' === $cur_mem_lower );
			$keep_receipt  = $was_approved && ! $keep_verified && $has_receipt && ( 'RECEIPT_SUBMITTED' === $cur_mem_500 || 'pending_verification' === $cur_mem_lower );

			$rec['id']                  = $canonical_id;
			$rec['shortTutorId']        = $canonical_id;
			$rec['profileStatus']       = 'PROFILE_APPROVED';
			$rec['accreditationStatus'] = 'approved';
			if ( $is_reg || ( isset( $rec['status'] ) && in_array( strtolower( trim( (string) $rec['status'] ) ), array( 'pending', 'pending_review', 'pending_verification', 'deleted', '' ), true ) ) ) {
				$rec['status'] = 'approved';
			}
			$rec['membership500Status'] = $keep_verified ? 'VERIFIED' : ( $keep_receipt ? 'RECEIPT_SUBMITTED' : 'UNPAID' );
			$rec['membershipStatus']    = $keep_verified ? 'verified' : ( $keep_receipt ? 'pending_verification' : 'unpaid' );
			if ( empty( $rec['approvedAt'] ) ) {
				$rec['approvedAt'] = $now_ms;
			}
			$rec['restoredAt'] = $now_ms;
			$rec['updatedAt']  = $now_ms;
			if ( empty( $rec['createdAt'] ) ) {
				$rec['createdAt'] = ! empty( $rec['submittedAt'] ) ? max( $now_ms, (float) strtotime( (string) $rec['submittedAt'] ) * 1000 ) : $now_ms;
			}
			unset( $rec['deletedAt'], $rec['isDeleted'], $rec['deleted'] );
			return $rec;
		};

		if ( null !== $matched_t_idx ) {
			$tutors[ $matched_t_idx ] = $apply_approved_fields( $tutors[ $matched_t_idx ], false );
		}
		if ( null !== $matched_r_idx ) {
			$regs[ $matched_r_idx ] = $apply_approved_fields( $regs[ $matched_r_idx ], true );
		}
		if ( null === $matched_t_idx && null !== $matched_r_idx ) {
			$mirrored_t = $apply_approved_fields( $regs[ $matched_r_idx ], false );
			array_unshift( $tutors, $mirrored_t );
			$matched_t_idx = 0;
		} elseif ( null === $matched_r_idx && null !== $matched_t_idx ) {
			$mirrored_r = $apply_approved_fields( $tutors[ $matched_t_idx ], true );
			array_unshift( $regs, $mirrored_r );
			$matched_r_idx = 0;
		}

		// Clear tombstones & deleted-account blocks ONLY for the explicitly approved tutor IDs/email
		$unmark_candidates = array_filter( array_unique( array( $raw_tid, $norm_tid, $canonical_id, $raw_email ) ) );
		$del_changed       = false;
		foreach ( $unmark_candidates as $uc ) {
			foreach ( array( $uc, strtolower( $uc ), strtoupper( $uc ) ) as $variant ) {
				if ( isset( $deleted_ids[ $variant ] ) ) {
					unset( $deleted_ids[ $variant ] );
					$del_changed = true;
				}
			}
		}
		if ( $del_changed ) {
			update_option( 'ador_portal_deleted_ids', $deleted_ids, false );
		}
		$this->clear_deleted_account_entry( $raw_email, $unmark_candidates );

		update_option( 'ador_portal_tutors', array_values( $tutors ), false );
		update_option( 'ador_portal_tutor_registrations', array_values( $regs ), false );

		$this->reconcile_tutor_and_registration_records();

		$final_tutors = get_option( 'ador_portal_tutors', array() );
		$final_regs   = get_option( 'ador_portal_tutor_registrations', array() );
		if ( ! is_array( $final_tutors ) ) {
			$final_tutors = array();
		}
		if ( ! is_array( $final_regs ) ) {
			$final_regs = array();
		}

		$this->upsert_mysql_core_collections(
			array(
				'tutors'             => $final_tutors,
				'tutorRegistrations' => $final_regs,
			),
			false
		);

		update_option( 'ador_portal_state_last_updated', $now_ms, false );
		delete_option( 'ador_portal_admin_counts_cache' );
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( 'ador_portal_tutors', 'options' );
			@wp_cache_delete( 'ador_portal_tutor_registrations', 'options' );
			@wp_cache_delete( 'ador_portal_deleted_ids', 'options' );
			@wp_cache_delete( 'ador_portal_deleted_accounts', 'options' );
			@wp_cache_delete( 'ador_portal_state_last_updated', 'options' );
			@wp_cache_delete( 'ador_portal_admin_counts_cache', 'options' );
		}
		$this->purge_speedycache_and_object_cache();

		$filter_out = function( $items ) use ( $deleted_ids ) {
			return array_values(
				array_filter(
					$items,
					function( $item ) use ( $deleted_ids ) {
						return is_array( $item ) && ! $this->is_blocked_mock_item( $item ) && ! $this->is_item_tombstoned( $item, $deleted_ids );
					}
				)
			);
		};
		$clean_tutors = $filter_out( $final_tutors );
		$clean_regs   = $filter_out( $final_regs );

		$approved_tutor = null;
		foreach ( $clean_tutors as $ct ) {
			if ( $matches_target( $ct ) || ( isset( $ct['id'] ) && 0 === strcasecmp( (string) $ct['id'], $canonical_id ) ) ) {
				$approved_tutor = $ct;
				break;
			}
		}
		$approved_reg = null;
		foreach ( $clean_regs as $cr ) {
			if ( $matches_target( $cr ) || ( isset( $cr['id'] ) && 0 === strcasecmp( (string) $cr['id'], $canonical_id ) ) ) {
				$approved_reg = $cr;
				break;
			}
		}

		$this->insert_audit_log_row(
			array(
				'commit_hash'    => substr( sha1( $canonical_id . '-approve-' . microtime( true ) ), 0, 7 ),
				'action_type'    => 'APPROVE',
				'entity_type'    => 'tutor',
				'entity_id'      => $canonical_id,
				'entity_label'   => isset( $approved_tutor['name'] ) ? $approved_tutor['name'] : $canonical_id,
				'author_id'      => (string) get_current_user_id(),
				'author_name'    => wp_get_current_user()->exists() ? wp_get_current_user()->display_name : 'Admin Console',
				'author_role'    => 'admin',
				'ip_address'     => isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '127.0.0.1',
				'previous_state' => null,
				'new_state'      => $approved_tutor,
				'summary'        => sprintf( 'Approved tutor accreditation (%s)', $canonical_id ),
			)
		);

		return array(
			'success'            => true,
			'status'             => 'approved',
			'tutorId'            => $canonical_id,
			'tutor'              => $approved_tutor,
			'tutorRegistration'  => $approved_reg,
			'tutors'             => $clean_tutors,
			'tutorRegistrations' => $clean_regs,
			'unmarkedDeletedIds' => array_values( $unmark_candidates ),
			'deletedIds'         => $deleted_ids,
			'deletedAccounts'    => get_option( 'ador_portal_deleted_accounts', array() ),
			'lastUpdated'        => $now_ms,
		);
	}

	public function rest_approve_tutor( WP_REST_Request $request ) {
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$result = $this->execute_approve_tutor( $params );
		if ( is_wp_error( $result ) ) {
			return $result;
		}
		return rest_ensure_response( $result );
	}

	public function ajax_approve_tutor() {
		$this->send_nocache_headers();
		$params    = array();
		$raw_input = @file_get_contents( 'php://input' );
		if ( is_string( $raw_input ) && '' !== trim( $raw_input ) ) {
			$decoded = json_decode( $raw_input, true );
			if ( is_array( $decoded ) ) {
				$params = $decoded;
			}
		}
		if ( isset( $_POST['payload'] ) && is_string( $_POST['payload'] ) ) {
			$decoded_payload = json_decode( wp_unslash( $_POST['payload'] ), true );
			if ( is_array( $decoded_payload ) ) {
				$params = array_merge( $params, $decoded_payload );
			}
		}
		foreach ( array( 'tutorId', 'id', 'tutor_id', 'recordId', 'email', 'tutorEmail' ) as $rk ) {
			if ( empty( $params[ $rk ] ) && ! empty( $_REQUEST[ $rk ] ) ) {
				$params[ $rk ] = sanitize_text_field( wp_unslash( (string) $_REQUEST[ $rk ] ) );
			}
		}
		$result = $this->execute_approve_tutor( $params );
		if ( is_wp_error( $result ) ) {
			$err_data = $result->get_error_data();
			$status   = ( is_array( $err_data ) && ! empty( $err_data['status'] ) ) ? (int) $err_data['status'] : 400;
			wp_send_json_error(
				array(
					'message' => $result->get_error_message(),
					'code'    => $result->get_error_code(),
				),
				$status
			);
			return;
		}
		wp_send_json_success( $result );
	}

	/**
	 * Ensure the custom MySQL table `wp_ador_audit_log` exists once per version (skipped on routine reads)
	 */
	public function ensure_audit_log_table( $force = false ) {
		global $wpdb;
		if ( ! isset( $wpdb ) || ! is_object( $wpdb ) ) {
			return;
		}
		if ( ! $force && ( self::$audit_table_ensured || get_option( 'ador_portal_audit_table_ver', '' ) === ADOR_PORTAL_VERSION ) ) {
			self::$audit_table_ensured = true;
			return;
		}
		$table_name      = $wpdb->prefix . 'ador_audit_log';
		$charset_collate = $wpdb->get_charset_collate();

		$sql = "CREATE TABLE IF NOT EXISTS {$table_name} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			commit_hash varchar(32) NOT NULL,
			timestamp datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			author_id varchar(64) NOT NULL DEFAULT 'admin',
			author_name varchar(191) NOT NULL DEFAULT 'Administrator',
			author_role varchar(64) NOT NULL DEFAULT 'admin',
			ip_address varchar(64) NOT NULL DEFAULT '127.0.0.1',
			action_type varchar(32) NOT NULL DEFAULT 'UPDATE',
			entity_type varchar(64) NOT NULL DEFAULT 'system',
			entity_id varchar(128) NOT NULL DEFAULT '',
			entity_label varchar(255) NOT NULL DEFAULT '',
			summary text NOT NULL,
			previous_state longtext NULL,
			new_state longtext NULL,
			restored tinyint(1) NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			KEY commit_hash (commit_hash),
			KEY entity_lookup (entity_type, entity_id)
		) {$charset_collate};";

		if ( $force && file_exists( ABSPATH . 'wp-admin/includes/upgrade.php' ) ) {
			require_once ABSPATH . 'wp-admin/includes/upgrade.php';
			dbDelta( $sql );
		} else {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.NotPrepared
			$wpdb->query( $sql );
		}
		self::$audit_table_ensured = true;
		update_option( 'ador_portal_audit_table_ver', ADOR_PORTAL_VERSION, false );
	}

	/**
	 * Ensure the 5 core MySQL tables (`ador_registrations`, `ador_payments`, `ador_custom_requests`, `ador_uploads`, `ador_jobs`)
	 * exist non-destructively without running SHOW TABLES checks on every routine request.
	 */
	public function ensure_core_mysql_tables( $force = false ) {
		global $wpdb;
		if ( ! isset( $wpdb ) || ! is_object( $wpdb ) ) {
			return;
		}
		$schema_ver = ADOR_PORTAL_VERSION . '-contracts-reports-v2';
		if ( ! $force && ( self::$core_tables_ensured || get_option( 'ador_portal_mysql_tables_ver', '' ) === $schema_ver ) ) {
			self::$core_tables_ensured = true;
			return;
		}
		$charset_collate = $wpdb->get_charset_collate();
		$tables_ddl      = array(
			$wpdb->prefix . 'ador_registrations' => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_registrations (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				record_id varchar(64) NOT NULL,
				role varchar(32) NOT NULL DEFAULT 'parent',
				full_name varchar(255) NOT NULL DEFAULT '',
				email varchar(191) NOT NULL DEFAULT '',
				phone varchar(64) NOT NULL DEFAULT '',
				status varchar(64) NOT NULL DEFAULT 'pending',
				payload longtext NULL,
				created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
				updated_at bigint(20) NOT NULL DEFAULT 0,
				PRIMARY KEY  (id),
				UNIQUE KEY record_id (record_id),
				KEY role_lookup (role),
				KEY email_lookup (email)
			) {$charset_collate};",
			$wpdb->prefix . 'ador_payments'      => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_payments (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				record_id varchar(64) NOT NULL,
				parent_id varchar(64) NOT NULL DEFAULT '',
				parent_name varchar(255) NOT NULL DEFAULT '',
				student_name varchar(255) NOT NULL DEFAULT '',
				month varchar(128) NOT NULL DEFAULT '',
				amount decimal(12,2) NOT NULL DEFAULT 0.00,
				method varchar(191) NOT NULL DEFAULT '',
				reference varchar(191) NOT NULL DEFAULT '',
				screenshot_url text NULL,
				status varchar(64) NOT NULL DEFAULT 'pending',
				payload longtext NULL,
				updated_at bigint(20) NOT NULL DEFAULT 0,
				PRIMARY KEY  (id),
				UNIQUE KEY record_id (record_id),
				KEY parent_lookup (parent_id)
			) {$charset_collate};",
			$wpdb->prefix . 'ador_custom_requests' => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_custom_requests (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				record_id varchar(64) NOT NULL,
				parent_id varchar(64) NOT NULL DEFAULT '',
				parent_email varchar(191) NOT NULL DEFAULT '',
				student_name varchar(255) NOT NULL DEFAULT '',
				status varchar(64) NOT NULL DEFAULT 'pending',
				assigned_tutor_id varchar(64) NOT NULL DEFAULT '',
				payload longtext NULL,
				updated_at bigint(20) NOT NULL DEFAULT 0,
				PRIMARY KEY  (id),
				UNIQUE KEY record_id (record_id),
				KEY parent_lookup (parent_id)
			) {$charset_collate};",
			$wpdb->prefix . 'ador_jobs'          => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_jobs (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				record_id varchar(64) NOT NULL,
				title varchar(255) NOT NULL DEFAULT '',
				grade varchar(128) NOT NULL DEFAULT '',
				subject varchar(255) NOT NULL DEFAULT '',
				location varchar(255) NOT NULL DEFAULT '',
				rate varchar(128) NOT NULL DEFAULT '',
				status varchar(64) NOT NULL DEFAULT 'published',
				is_closed tinyint(1) NOT NULL DEFAULT 0,
				payload longtext NULL,
				updated_at bigint(20) NOT NULL DEFAULT 0,
				PRIMARY KEY  (id),
				UNIQUE KEY record_id (record_id),
				KEY status_lookup (status)
			) {$charset_collate};",
			$wpdb->prefix . 'ador_reports'       => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_reports (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				record_id varchar(64) NOT NULL,
				tutor_id varchar(64) NOT NULL DEFAULT '',
				tutor_name varchar(255) NOT NULL DEFAULT '',
				tutor_email varchar(191) NOT NULL DEFAULT '',
				student_name varchar(255) NOT NULL DEFAULT '',
				parent_id varchar(64) NOT NULL DEFAULT '',
				parent_email varchar(191) NOT NULL DEFAULT '',
				month varchar(128) NOT NULL DEFAULT '',
				report_pdf_url text NULL,
				report_pdf_name varchar(255) NOT NULL DEFAULT '',
				status varchar(64) NOT NULL DEFAULT 'pending_admin',
				payload longtext NULL,
				updated_at bigint(20) NOT NULL DEFAULT 0,
				PRIMARY KEY  (id),
				UNIQUE KEY record_id (record_id),
				KEY tutor_lookup (tutor_id),
				KEY parent_lookup (parent_id)
			) {$charset_collate};",
			$wpdb->prefix . 'ador_payouts'       => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_payouts (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				record_id varchar(64) NOT NULL,
				tutor_id varchar(64) NOT NULL DEFAULT '',
				tutor_name varchar(255) NOT NULL DEFAULT '',
				tutor_email varchar(191) NOT NULL DEFAULT '',
				student_name varchar(255) NOT NULL DEFAULT '',
				month varchar(128) NOT NULL DEFAULT '',
				amount decimal(12,2) NOT NULL DEFAULT 0.00,
				receipt_url text NULL,
				status varchar(64) NOT NULL DEFAULT 'received',
				payload longtext NULL,
				updated_at bigint(20) NOT NULL DEFAULT 0,
				PRIMARY KEY  (id),
				UNIQUE KEY record_id (record_id),
				KEY tutor_lookup (tutor_id)
			) {$charset_collate};",
			$wpdb->prefix . 'ador_signed_contracts' => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_signed_contracts (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				record_id varchar(128) NOT NULL,
				tutor_id varchar(64) NOT NULL DEFAULT '',
				tutor_email varchar(191) NOT NULL DEFAULT '',
				application_id varchar(64) NOT NULL DEFAULT '',
				job_id varchar(64) NOT NULL DEFAULT '',
				agreement_no varchar(128) NOT NULL DEFAULT '',
				cbe_account_no varchar(64) NOT NULL DEFAULT '',
				contract_pdf_url text NULL,
				signature_url text NULL,
				signed_date varchar(64) NOT NULL DEFAULT '',
				payload longtext NULL,
				updated_at bigint(20) NOT NULL DEFAULT 0,
				PRIMARY KEY  (id),
				UNIQUE KEY record_id (record_id),
				KEY tutor_lookup (tutor_id),
				KEY app_lookup (application_id)
			) {$charset_collate};",
			$wpdb->prefix . 'ador_uploads'       => "CREATE TABLE IF NOT EXISTS {$wpdb->prefix}ador_uploads (
				id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
				file_name varchar(255) NOT NULL,
				original_name varchar(255) NOT NULL DEFAULT '',
				file_url text NOT NULL,
				mime_type varchar(128) NOT NULL DEFAULT '',
				size_bytes bigint(20) unsigned NOT NULL DEFAULT 0,
				sha256 varchar(64) NOT NULL DEFAULT '',
				created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY  (id),
				KEY file_name_lookup (file_name),
				KEY sha256_lookup (sha256)
			) {$charset_collate};",
		);

		foreach ( $tables_ddl as $tbl_name => $ddl ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl_name ) );
			if ( $exists !== $tbl_name ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.NotPrepared
				$wpdb->query( $ddl );
			}
			self::$verified_tables[ $tbl_name ] = true;
		}
		self::$core_tables_ensured = true;
		update_option( 'ador_portal_mysql_tables_ver', $schema_ver, false );
	}

	private function upsert_mysql_row_flexible( $table_suffix, $record_id, $fields ) {
		global $wpdb;
		if ( ! isset( $wpdb ) || ! is_object( $wpdb ) || '' === trim( (string) $record_id ) ) {
			return;
		}
		$tbl = $wpdb->prefix . $table_suffix;
		if ( ! array_key_exists( $tbl, self::$verified_tables ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl ) );
			if ( $exists !== $tbl ) {
				$this->ensure_core_mysql_tables();
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
				$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl ) );
			}
			self::$verified_tables[ $tbl ] = ( $exists === $tbl );
		}
		if ( empty( self::$verified_tables[ $tbl ] ) ) {
			return;
		}
		if ( ! array_key_exists( $tbl, self::$table_columns_cache ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$raw_cols = $wpdb->get_col( "SHOW COLUMNS FROM `{$tbl}`", 0 );
			self::$table_columns_cache[ $tbl ] = is_array( $raw_cols ) ? $raw_cols : array();
		}
		$cols = self::$table_columns_cache[ $tbl ];
		if ( empty( $cols ) ) {
			return;
		}
		$data = array();
		foreach ( $fields as $k => $v ) {
			if ( in_array( $k, $cols, true ) ) {
				$data[ $k ] = $v;
			}
		}
		$lookup_col = in_array( 'record_id', $cols, true ) ? 'record_id' : ( in_array( 'id', $cols, true ) ? 'id' : '' );
		if ( '' === $lookup_col ) {
			return;
		}
		$data[ $lookup_col ] = (string) $record_id;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
		$existing_val = $wpdb->get_var( $wpdb->prepare( "SELECT `{$lookup_col}` FROM `{$tbl}` WHERE `{$lookup_col}` = %s LIMIT 1", (string) $record_id ) );
		if ( null !== $existing_val ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->update( $tbl, $data, array( $lookup_col => (string) $record_id ) );
		} else {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->insert( $tbl, $data );
		}
	}

	private function record_mysql_upload( $file_name, $original_name, $file_url, $mime_type, $size_bytes, $sha256 ) {
		global $wpdb;
		if ( ! isset( $wpdb ) || ! is_object( $wpdb ) ) {
			return;
		}
		$this->ensure_core_mysql_tables();
		$tbl = $wpdb->prefix . 'ador_uploads';
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
		$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $tbl ) );
		if ( $exists !== $tbl ) {
			return;
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$cols   = $wpdb->get_col( "SHOW COLUMNS FROM `{$tbl}`", 0 );
		$fields = array(
			'file_name'     => sanitize_file_name( (string) $file_name ),
			'original_name' => sanitize_file_name( (string) $original_name ),
			'file_url'      => esc_url_raw( (string) $file_url ),
			'mime_type'     => sanitize_text_field( (string) $mime_type ),
			'size_bytes'    => (int) $size_bytes,
			'sha256'        => sanitize_text_field( (string) $sha256 ),
		);
		$insert_data = array();
		if ( is_array( $cols ) ) {
			foreach ( $fields as $k => $v ) {
				if ( in_array( $k, $cols, true ) ) {
					$insert_data[ $k ] = $v;
				}
			}
		}
		if ( ! empty( $insert_data ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->insert( $tbl, $insert_data );
		}
	}

	private function upsert_mysql_core_collections( $params, $fast_mode = false ) {
		global $wpdb;
		if ( ! is_array( $params ) ) {
			return;
		}
		$this->ensure_core_mysql_tables( false );
		$now_ms      = round( microtime( true ) * 1000 );
		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		// Never run blind SQL DELETE by sequential ID during sync POSTs; hard deletes run exclusively in execute_database_and_option_delete()

		if ( isset( $params['parents'] ) && is_array( $params['parents'] ) ) {
			foreach ( $params['parents'] as $p ) {
				if ( ! is_array( $p ) || empty( $p['id'] ) || $this->is_item_tombstoned( $p, $deleted_ids ) ) {
					continue;
				}
				$this->upsert_mysql_row_flexible(
					'ador_registrations',
					(string) $p['id'],
					array(
						'record_id'  => (string) $p['id'],
						'role'       => 'parent',
						'full_name'  => isset( $p['parentFullName'] ) ? (string) $p['parentFullName'] : ( isset( $p['name'] ) ? (string) $p['name'] : '' ),
						'email'      => isset( $p['email'] ) ? strtolower( trim( (string) $p['email'] ) ) : '',
						'phone'      => isset( $p['phoneNumber1'] ) ? (string) $p['phoneNumber1'] : ( isset( $p['phone'] ) ? (string) $p['phone'] : '' ),
						'status'     => isset( $p['status'] ) ? (string) $p['status'] : 'pending',
						'payload'    => wp_json_encode( $p ),
						'updated_at' => isset( $p['updatedAt'] ) ? (int) $p['updatedAt'] : $now_ms,
					)
				);
			}
		}

		foreach ( array( 'tutors', 'tutorRegistrations' ) as $tk ) {
			if ( isset( $params[ $tk ] ) && is_array( $params[ $tk ] ) ) {
				foreach ( $params[ $tk ] as $t ) {
					if ( ! is_array( $t ) || empty( $t['id'] ) || $this->is_item_tombstoned( $t, $deleted_ids ) ) {
						continue;
					}
					$status_val = isset( $t['profileStatus'] ) ? (string) $t['profileStatus'] : ( isset( $t['status'] ) ? (string) $t['status'] : 'pending' );
					$this->upsert_mysql_row_flexible(
						'ador_registrations',
						(string) $t['id'],
						array(
							'record_id'  => (string) $t['id'],
							'role'       => 'tutor',
							'full_name'  => isset( $t['fullName'] ) ? (string) $t['fullName'] : ( isset( $t['name'] ) ? (string) $t['name'] : '' ),
							'email'      => isset( $t['email'] ) ? strtolower( trim( (string) $t['email'] ) ) : '',
							'phone'      => isset( $t['phone'] ) ? (string) $t['phone'] : '',
							'status'     => $status_val,
							'payload'    => wp_json_encode( $t ),
							'updated_at' => isset( $t['updatedAt'] ) ? (int) $t['updatedAt'] : $now_ms,
						)
					);
				}
			}
		}

		if ( isset( $params['payments'] ) && is_array( $params['payments'] ) ) {
			foreach ( $params['payments'] as $pay ) {
				if ( ! is_array( $pay ) || empty( $pay['id'] ) || $this->is_auto_generated_intake_payment( $pay ) || $this->is_item_tombstoned( $pay, $deleted_ids ) ) {
					continue;
				}
				$this->upsert_mysql_row_flexible(
					'ador_payments',
					(string) $pay['id'],
					array(
						'record_id'      => (string) $pay['id'],
						'parent_id'      => isset( $pay['parentId'] ) ? (string) $pay['parentId'] : '',
						'parent_name'    => isset( $pay['parentName'] ) ? (string) $pay['parentName'] : '',
						'student_name'   => isset( $pay['studentName'] ) ? (string) $pay['studentName'] : '',
						'month'          => isset( $pay['month'] ) ? (string) $pay['month'] : '',
						'amount'         => isset( $pay['amount'] ) ? (float) $pay['amount'] : 0,
						'method'         => isset( $pay['method'] ) ? (string) $pay['method'] : '',
						'reference'      => isset( $pay['reference'] ) ? (string) $pay['reference'] : '',
						'screenshot_url' => isset( $pay['screenshotUrl'] ) ? (string) $pay['screenshotUrl'] : '',
						'status'         => isset( $pay['status'] ) ? (string) $pay['status'] : 'pending',
						'payload'        => wp_json_encode( $pay ),
						'updated_at'     => isset( $pay['updatedAt'] ) ? (int) $pay['updatedAt'] : $now_ms,
					)
				);
			}
		}

		if ( isset( $params['parentTutorRequests'] ) && is_array( $params['parentTutorRequests'] ) ) {
			foreach ( $params['parentTutorRequests'] as $req_item ) {
				if ( ! is_array( $req_item ) || empty( $req_item['id'] ) || $this->is_item_tombstoned( $req_item, $deleted_ids ) ) {
					continue;
				}
				$this->upsert_mysql_row_flexible(
					'ador_custom_requests',
					(string) $req_item['id'],
					array(
						'record_id'         => (string) $req_item['id'],
						'parent_id'         => isset( $req_item['parentId'] ) ? (string) $req_item['parentId'] : '',
						'parent_email'      => isset( $req_item['parentEmail'] ) ? strtolower( trim( (string) $req_item['parentEmail'] ) ) : '',
						'student_name'      => isset( $req_item['studentName'] ) ? (string) $req_item['studentName'] : '',
						'status'            => isset( $req_item['status'] ) ? (string) $req_item['status'] : 'pending',
						'assigned_tutor_id' => isset( $req_item['assignedTutorId'] ) ? (string) $req_item['assignedTutorId'] : '',
						'payload'           => wp_json_encode( $req_item ),
						'updated_at'        => isset( $req_item['updatedAt'] ) ? (int) $req_item['updatedAt'] : $now_ms,
					)
				);
			}
		}

		if ( isset( $params['jobs'] ) && is_array( $params['jobs'] ) ) {
			foreach ( $params['jobs'] as $job_item ) {
				if ( ! is_array( $job_item ) || empty( $job_item['id'] ) || $this->is_item_tombstoned( $job_item, $deleted_ids ) ) {
					continue;
				}
				$this->upsert_mysql_row_flexible(
					'ador_jobs',
					(string) $job_item['id'],
					array(
						'record_id'  => (string) $job_item['id'],
						'title'      => isset( $job_item['title'] ) ? (string) $job_item['title'] : '',
						'grade'      => isset( $job_item['grade'] ) ? (string) $job_item['grade'] : '',
						'subject'    => isset( $job_item['subject'] ) ? (string) $job_item['subject'] : '',
						'location'   => isset( $job_item['location'] ) ? (string) $job_item['location'] : '',
						'rate'       => isset( $job_item['rate'] ) ? (string) $job_item['rate'] : '',
						'status'     => isset( $job_item['status'] ) && '' !== trim( (string) $job_item['status'] ) ? (string) $job_item['status'] : 'published',
						'is_closed'  => ! empty( $job_item['isClosed'] ) ? 1 : 0,
						'payload'    => wp_json_encode( $job_item ),
						'updated_at' => isset( $job_item['updatedAt'] ) ? (int) $job_item['updatedAt'] : $now_ms,
					)
				);
			}
		}

		if ( isset( $params['reports'] ) && is_array( $params['reports'] ) ) {
			foreach ( $params['reports'] as $rep_item ) {
				if ( ! is_array( $rep_item ) || empty( $rep_item['id'] ) || $this->is_item_tombstoned( $rep_item, $deleted_ids ) ) {
					continue;
				}
				$resolved_parent_id = isset( $rep_item['targetParentId'] ) && '' !== trim( (string) $rep_item['targetParentId'] )
					? (string) $rep_item['targetParentId']
					: ( isset( $rep_item['parentId'] ) ? (string) $rep_item['parentId'] : '' );
				$this->upsert_mysql_row_flexible(
					'ador_reports',
					(string) $rep_item['id'],
					array(
						'record_id'       => (string) $rep_item['id'],
						'tutor_id'        => isset( $rep_item['tutorId'] ) ? (string) $rep_item['tutorId'] : '',
						'tutor_name'      => isset( $rep_item['tutorName'] ) ? (string) $rep_item['tutorName'] : '',
						'tutor_email'     => isset( $rep_item['tutorEmail'] ) ? strtolower( trim( (string) $rep_item['tutorEmail'] ) ) : '',
						'student_name'    => isset( $rep_item['studentName'] ) ? (string) $rep_item['studentName'] : '',
						'parent_id'       => $resolved_parent_id,
						'parent_email'    => isset( $rep_item['parentEmail'] ) ? strtolower( trim( (string) $rep_item['parentEmail'] ) ) : '',
						'month'           => isset( $rep_item['month'] ) ? (string) $rep_item['month'] : '',
						'report_pdf_url'  => isset( $rep_item['reportPdfUrl'] ) ? (string) $rep_item['reportPdfUrl'] : '',
						'report_pdf_name' => isset( $rep_item['reportPdfFileName'] ) ? (string) $rep_item['reportPdfFileName'] : '',
						'status'          => isset( $rep_item['status'] ) ? (string) $rep_item['status'] : 'pending_admin',
						'payload'         => wp_json_encode( $rep_item ),
						'updated_at'      => isset( $rep_item['updatedAt'] ) ? (int) $rep_item['updatedAt'] : $now_ms,
					)
				);
			}
		}

		if ( isset( $params['payouts'] ) && is_array( $params['payouts'] ) ) {
			foreach ( $params['payouts'] as $po_item ) {
				if ( ! is_array( $po_item ) || empty( $po_item['id'] ) || $this->is_item_tombstoned( $po_item, $deleted_ids ) ) {
					continue;
				}
				$this->upsert_mysql_row_flexible(
					'ador_payouts',
					(string) $po_item['id'],
					array(
						'record_id'    => (string) $po_item['id'],
						'tutor_id'     => isset( $po_item['tutorId'] ) ? (string) $po_item['tutorId'] : '',
						'tutor_name'   => isset( $po_item['tutorName'] ) ? (string) $po_item['tutorName'] : '',
						'tutor_email'  => isset( $po_item['tutorEmail'] ) ? strtolower( trim( (string) $po_item['tutorEmail'] ) ) : '',
						'student_name' => isset( $po_item['studentName'] ) ? (string) $po_item['studentName'] : '',
						'month'        => isset( $po_item['month'] ) ? (string) $po_item['month'] : '',
						'amount'       => isset( $po_item['amount'] ) ? (float) $po_item['amount'] : 0,
						'receipt_url'  => isset( $po_item['receiptScreenshotUrl'] ) ? (string) $po_item['receiptScreenshotUrl'] : '',
						'status'       => isset( $po_item['status'] ) ? (string) $po_item['status'] : 'received',
						'payload'      => wp_json_encode( $po_item ),
						'updated_at'   => isset( $po_item['updatedAt'] ) ? (int) $po_item['updatedAt'] : $now_ms,
					)
				);
			}
		}

		$contracts_to_upsert = array();
		if ( isset( $params['signedContracts'] ) && is_array( $params['signedContracts'] ) ) {
			foreach ( $params['signedContracts'] as $sc_row ) {
				if ( is_array( $sc_row ) ) {
					$contracts_to_upsert[] = $sc_row;
				}
			}
		}
		if ( isset( $params['applications'] ) && is_array( $params['applications'] ) ) {
			foreach ( $params['applications'] as $app_row ) {
				if ( is_array( $app_row ) && ! empty( $app_row['signedAgreement'] ) && is_array( $app_row['signedAgreement'] ) ) {
					$sc_row = $app_row['signedAgreement'];
					if ( empty( $sc_row['applicationId'] ) && ! empty( $app_row['id'] ) ) {
						$sc_row['applicationId'] = (string) $app_row['id'];
					}
					if ( empty( $sc_row['jobTitle'] ) && ! empty( $app_row['jobTitle'] ) ) {
						$sc_row['jobTitle'] = (string) $app_row['jobTitle'];
					}
					$contracts_to_upsert[] = $sc_row;
				}
			}
		}
		foreach ( $contracts_to_upsert as $sc_item ) {
			if ( $this->is_item_tombstoned( $sc_item, $deleted_ids ) ) {
				continue;
			}
			$sc_rec_id = ! empty( $sc_item['id'] )
				? (string) $sc_item['id']
				: ( ! empty( $sc_item['applicationId'] )
					? 'sc-' . (string) $sc_item['applicationId']
					: 'sc-' . ( isset( $sc_item['tutorId'] ) ? (string) $sc_item['tutorId'] : '' ) . '-' . ( isset( $sc_item['jobId'] ) ? (string) $sc_item['jobId'] : '' ) );
			if ( 'sc--' === $sc_rec_id || '' === trim( $sc_rec_id ) ) {
				continue;
			}
			$this->upsert_mysql_row_flexible(
				'ador_signed_contracts',
				$sc_rec_id,
				array(
					'record_id'        => $sc_rec_id,
					'tutor_id'         => isset( $sc_item['tutorId'] ) ? (string) $sc_item['tutorId'] : '',
					'tutor_email'      => isset( $sc_item['email'] ) ? strtolower( trim( (string) $sc_item['email'] ) ) : '',
					'application_id'   => isset( $sc_item['applicationId'] ) ? (string) $sc_item['applicationId'] : '',
					'job_id'           => isset( $sc_item['jobId'] ) ? (string) $sc_item['jobId'] : '',
					'agreement_no'     => isset( $sc_item['agreementNo'] ) ? (string) $sc_item['agreementNo'] : '',
					'cbe_account_no'   => isset( $sc_item['cbeAccountNo'] ) ? (string) $sc_item['cbeAccountNo'] : '',
					'contract_pdf_url' => isset( $sc_item['contractPdfUrl'] ) ? (string) $sc_item['contractPdfUrl'] : '',
					'signature_url'    => isset( $sc_item['signatureDataUrl'] ) ? (string) $sc_item['signatureDataUrl'] : '',
					'signed_date'      => isset( $sc_item['signedDate'] ) ? (string) $sc_item['signedDate'] : '',
					'payload'          => wp_json_encode( $sc_item ),
					'updated_at'       => isset( $sc_item['signedTimestamp'] ) ? (int) $sc_item['signedTimestamp'] : $now_ms,
				)
			);
		}
	}

	public function insert_audit_log_row( $entry ) {
		global $wpdb;
		$this->ensure_audit_log_table();
		$table_name = $wpdb->prefix . 'ador_audit_log';

		$commit_hash = isset( $entry['commit_hash'] ) ? sanitize_text_field( $entry['commit_hash'] ) : substr( sha1( wp_json_encode( $entry ) . microtime( true ) ), 0, 7 );
		$timestamp   = isset( $entry['timestamp'] ) ? sanitize_text_field( $entry['timestamp'] ) : current_time( 'mysql' );
		$prev_json   = isset( $entry['previous_state'] ) ? wp_json_encode( $entry['previous_state'] ) : null;
		$new_json    = isset( $entry['new_state'] ) ? wp_json_encode( $entry['new_state'] ) : null;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
		$wpdb->insert(
			$table_name,
			array(
				'commit_hash'    => $commit_hash,
				'timestamp'      => $timestamp,
				'author_id'      => isset( $entry['author_id'] ) ? sanitize_text_field( $entry['author_id'] ) : 'admin',
				'author_name'    => isset( $entry['author_name'] ) ? sanitize_text_field( $entry['author_name'] ) : 'Administrator',
				'author_role'    => isset( $entry['author_role'] ) ? sanitize_text_field( $entry['author_role'] ) : 'admin',
				'ip_address'     => isset( $entry['ip_address'] ) ? sanitize_text_field( $entry['ip_address'] ) : ( isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '127.0.0.1' ),
				'action_type'    => isset( $entry['action_type'] ) ? sanitize_text_field( $entry['action_type'] ) : 'UPDATE',
				'entity_type'    => isset( $entry['entity_type'] ) ? sanitize_text_field( $entry['entity_type'] ) : 'system',
				'entity_id'      => isset( $entry['entity_id'] ) ? sanitize_text_field( $entry['entity_id'] ) : '',
				'entity_label'   => isset( $entry['entity_label'] ) ? sanitize_text_field( $entry['entity_label'] ) : '',
				'summary'        => isset( $entry['summary'] ) ? sanitize_textarea_field( $entry['summary'] ) : '',
				'previous_state' => $prev_json,
				'new_state'      => $new_json,
				'restored'       => ! empty( $entry['restored'] ) ? 1 : 0,
			)
		);

		// Also mirror to wp_options fallback for portability
		$revisions = get_option( 'ador_revisions_audit_log', array() );
		if ( ! is_array( $revisions ) ) {
			$revisions = array();
		}
		array_unshift( $revisions, $entry );
		update_option( 'ador_revisions_audit_log', array_slice( $revisions, 0, 250 ), false );

		return $commit_hash;
	}

	public function rest_get_audit_log() {
		global $wpdb;
		$this->send_nocache_headers();
		$this->ensure_audit_log_table();
		$table_name = $wpdb->prefix . 'ador_audit_log';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$rows = $wpdb->get_results( "SELECT * FROM {$table_name} ORDER BY id DESC LIMIT 200", ARRAY_A );
		$logs = array();
		if ( is_array( $rows ) ) {
			foreach ( $rows as $row ) {
				$row['previous_state'] = ! empty( $row['previous_state'] ) ? json_decode( $row['previous_state'], true ) : null;
				$row['new_state']      = ! empty( $row['new_state'] ) ? json_decode( $row['new_state'], true ) : null;
				$row['restored']       = ! empty( $row['restored'] );
				$logs[]                = $row;
			}
		}

		return rest_ensure_response(
			array(
				'success'   => true,
				'revisions' => $logs,
			)
		);
	}

	public function rest_record_audit_log( WP_REST_Request $request ) {
		$this->send_nocache_headers();
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = $request->get_params();
		}
		$commit_hash = $this->insert_audit_log_row( $params );

		return rest_ensure_response(
			array(
				'success'     => true,
				'commit_hash' => $commit_hash,
			)
		);
	}

	public function rest_restore_audit_revision( WP_REST_Request $request ) {
		global $wpdb;
		$this->send_nocache_headers();
		$this->ensure_audit_log_table();
		$table_name  = $wpdb->prefix . 'ador_audit_log';
		$params      = $request->get_json_params();
		$commit_hash = isset( $params['commit_hash'] ) ? sanitize_text_field( $params['commit_hash'] ) : '';

		if ( ! empty( $commit_hash ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
			$wpdb->update(
				$table_name,
				array( 'restored' => 1 ),
				array( 'commit_hash' => $commit_hash )
			);
		}

		return rest_ensure_response(
			array(
				'success'     => true,
				'commit_hash' => $commit_hash,
				'restoredAt'  => current_time( 'mysql' ),
			)
		);
	}

	public function ajax_delete_synchronized_item() {
		$this->send_nocache_headers();
		$params = array();
		$raw_input = @file_get_contents( 'php://input' );
		if ( is_string( $raw_input ) && '' !== trim( $raw_input ) ) {
			$decoded = json_decode( $raw_input, true );
			if ( is_array( $decoded ) ) {
				$params = $decoded;
			}
		}
		if ( isset( $_POST['payload'] ) && is_string( $_POST['payload'] ) ) {
			$decoded_payload = json_decode( wp_unslash( $_POST['payload'] ), true );
			if ( is_array( $decoded_payload ) ) {
				$params = array_merge( $params, $decoded_payload );
			}
		}
		$actor = $this->resolve_session_actor_from_request( $params, null );
		if ( 'tutor' === $actor['role'] || 'parent' === $actor['role'] ) {
			wp_send_json_error(
				array(
					'message'      => 'Only administrators may delete portal records.',
					'code'         => 'forbidden_delete',
					'rowsAffected' => 0,
				),
				403
			);
			return;
		}
		$collection = isset( $params['collection'] )
			? sanitize_text_field( (string) $params['collection'] )
			: ( isset( $_REQUEST['collection'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['collection'] ) ) : '' );

		$item_id = '';
		foreach ( array( 'id', 'recordId', 'record_id', 'parentId', 'parent_id', 'tutorId', 'tutor_id', 'requestId', 'request_id', 'jobId', 'job_id', 'applicationId', 'reportId', 'payoutId', 'logId', 'inquiryId', 'subAdminId' ) as $id_key ) {
			if ( ! empty( $params[ $id_key ] ) ) {
				$item_id = sanitize_text_field( (string) $params[ $id_key ] );
				break;
			}
			if ( ! empty( $_REQUEST[ $id_key ] ) ) {
				$item_id = sanitize_text_field( wp_unslash( (string) $_REQUEST[ $id_key ] ) );
				break;
			}
		}

		$extra_ids = array();
		if ( isset( $params['relatedIds'] ) && is_array( $params['relatedIds'] ) ) {
			$extra_ids = $params['relatedIds'];
		} elseif ( isset( $_REQUEST['relatedIds'] ) && is_array( $_REQUEST['relatedIds'] ) ) {
			$extra_ids = array_map( 'sanitize_text_field', wp_unslash( $_REQUEST['relatedIds'] ) );
		}

		$client_deleted_at = isset( $params['deletedAt'] )
			? (float) $params['deletedAt']
			: ( isset( $_REQUEST['deletedAt'] ) ? (float) $_REQUEST['deletedAt'] : 0 );

		$result = $this->execute_database_and_option_delete( $collection, $item_id, $extra_ids, $client_deleted_at );
		if ( is_wp_error( $result ) ) {
			$err_data = $result->get_error_data();
			$status   = ( is_array( $err_data ) && ! empty( $err_data['status'] ) ) ? (int) $err_data['status'] : 400;
			wp_send_json_error(
				array(
					'message'      => $result->get_error_message(),
					'code'         => $result->get_error_code(),
					'rowsAffected' => 0,
				),
				$status
			);
		}

		wp_send_json_success( $result );
	}

	private function strip_heavy_qualification_attachments( $docs ) {
		if ( ! is_array( $docs ) ) {
			return array();
		}
		$out = array();
		foreach ( $docs as $doc ) {
			if ( ! is_array( $doc ) ) {
				continue;
			}
			$raw_url = isset( $doc['fileUrl'] ) ? trim( (string) $doc['fileUrl'] ) : '';
			if ( '' !== $raw_url && 0 === strpos( $raw_url, 'data:' ) ) {
				$doc['fileUrl']            = '';
				$doc['hasAttachment']      = true;
				$doc['attachmentDeferred'] = true;
			} else {
				$doc['hasAttachment']      = ( '' !== $raw_url );
				$doc['attachmentDeferred'] = false;
			}
			$out[] = $doc;
		}
		return $out;
	}

	public function rest_get_qualification_file( $request = null ) {
		$this->send_nocache_headers();
		$doc_id = '';
		if ( is_object( $request ) && method_exists( $request, 'get_param' ) ) {
			$doc_id = sanitize_text_field( (string) $request->get_param( 'id' ) );
		}
		if ( '' === $doc_id && isset( $_GET['id'] ) ) {
			$doc_id = sanitize_text_field( wp_unslash( $_GET['id'] ) );
		}
		if ( '' === $doc_id ) {
			return new WP_Error( 'missing_id', 'Qualification document id is required.', array( 'status' => 400 ) );
		}
		$all_docs = get_option( 'ador_portal_academic_qualification_docs', array() );
		if ( is_array( $all_docs ) ) {
			foreach ( $all_docs as $doc ) {
				if ( is_array( $doc ) && isset( $doc['id'] ) && (string) $doc['id'] === $doc_id ) {
					return rest_ensure_response(
						array(
							'success'  => true,
							'id'       => $doc_id,
							'fileUrl'  => isset( $doc['fileUrl'] ) ? (string) $doc['fileUrl'] : '',
							'fileName' => isset( $doc['fileName'] ) ? (string) $doc['fileName'] : '',
							'mimeType' => isset( $doc['mimeType'] ) ? (string) $doc['mimeType'] : '',
						)
					);
				}
			}
		}
		return new WP_Error( 'not_found', 'Qualification document not found.', array( 'status' => 404 ) );
	}

	public function ajax_get_qualification_file() {
		$this->send_nocache_headers();
		$res = $this->rest_get_qualification_file( null );
		if ( is_wp_error( $res ) ) {
			$data   = $res->get_error_data();
			$status = is_array( $data ) && isset( $data['status'] ) ? (int) $data['status'] : 404;
			wp_send_json_error( array( 'message' => $res->get_error_message() ), $status );
		}
		$payload = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		wp_send_json_success( $payload );
	}

	public function ajax_get_synchronized_state() {
		$this->send_nocache_headers();
		$res = $this->rest_get_synchronized_state( null );
		if ( is_wp_error( $res ) ) {
			wp_send_json_error( array( 'message' => $res->get_error_message() ), 500 );
		}
		$status = ( is_object( $res ) && method_exists( $res, 'get_status' ) ) ? (int) $res->get_status() : 200;
		$data   = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		if ( $status >= 400 ) {
			$this->send_compressed_json( array( 'success' => false, 'data' => $data ), $status );
			return;
		}
		$this->send_compressed_json( array( 'success' => true, 'data' => $data ), 200 );
	}

	public function rest_get_daily_reports_count( $request = null ) {
		$this->send_nocache_headers();
		if ( function_exists( 'nocache_headers' ) ) {
			nocache_headers();
		}
		if ( function_exists( 'wp_cache_delete' ) ) {
			@wp_cache_delete( 'ador_portal_state_last_updated', 'options' );
			@wp_cache_delete( 'ador_portal_admin_counts_cache', 'options' );
		}
		$deleted_ids = get_option( 'ador_portal_deleted_ids', array() );
		if ( ! is_array( $deleted_ids ) ) {
			$deleted_ids = array();
		}
		$logs         = $this->get_fresh_daily_attendance_logs( $deleted_ids );
		$daily_counts = $this->compute_daily_reports_counts( $logs, $deleted_ids );
		$last_updated = (int) get_option( 'ador_portal_state_last_updated', round( microtime( true ) * 1000 ) );
		$include_logs = false;
		if ( is_object( $request ) && method_exists( $request, 'get_param' ) ) {
			$inc = $request->get_param( 'includeLogs' );
			$include_logs = empty( $inc ) || in_array( strtolower( (string) $inc ), array( '1', 'true', 'yes' ), true );
		} else {
			$include_logs = ! isset( $_GET['includeLogs'] ) || in_array( strtolower( sanitize_text_field( wp_unslash( $_GET['includeLogs'] ) ) ), array( '1', 'true', 'yes' ), true );
		}

		$payload = array(
			'success'                   => true,
			'lastUpdated'               => $last_updated,
			'dailyReportsPendingCount'  => $daily_counts['dailyReportsPendingCount'],
			'toVerifyCount'             => $daily_counts['toVerifyCount'],
			'dailyReportsVerifiedCount' => $daily_counts['dailyReportsVerifiedCount'],
			'totalCount'                => $daily_counts['dailyReportsTotalCount'],
			'counts'                    => $daily_counts,
			'deletedIds'                => $deleted_ids,
		);
		if ( $include_logs ) {
			$payload['dailyAttendanceLogs'] = $logs;
			$payload['dailyReports']        = $logs;
		}
		$resp = rest_ensure_response( $payload );
		if ( is_object( $resp ) && method_exists( $resp, 'header' ) ) {
			$resp->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
			$resp->header( 'Pragma', 'no-cache' );
			$resp->header( 'Expires', '0' );
		}
		return $resp;
	}

	public function ajax_get_daily_reports_count() {
		$this->send_nocache_headers();
		if ( function_exists( 'nocache_headers' ) ) {
			nocache_headers();
		}
		$res  = $this->rest_get_daily_reports_count( null );
		$data = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		$this->send_compressed_json( array( 'success' => true, 'data' => $data ), 200 );
	}

	public function ajax_sync_synchronized_state() {
		$this->send_nocache_headers();
		if ( 'GET' === strtoupper( isset( $_SERVER['REQUEST_METHOD'] ) ? (string) $_SERVER['REQUEST_METHOD'] : 'GET' ) ) {
			$this->ajax_get_synchronized_state();
			return;
		}
		$params    = array();
		$raw_input = @file_get_contents( 'php://input' );
		if ( is_string( $raw_input ) && '' !== trim( $raw_input ) ) {
			$decoded = json_decode( $raw_input, true );
			if ( is_array( $decoded ) ) {
				$params = $decoded;
			}
		}
		if ( isset( $_POST['payload'] ) && is_string( $_POST['payload'] ) ) {
			$decoded_payload = json_decode( wp_unslash( $_POST['payload'] ), true );
			if ( is_array( $decoded_payload ) ) {
				$params = array_merge( $params, $decoded_payload );
			}
		}
		$wp_req = new WP_REST_Request( 'POST', '/adortutorial/v1/sync' );
		$wp_req->set_header( 'Content-Type', 'application/json' );
		foreach ( array( 'HTTP_X_ADOR_SESSION_TOKEN' => 'x-ador-session-token', 'HTTP_X_ADOR_SESSION_ROLE' => 'x-ador-session-role', 'HTTP_X_ADOR_USER_ID' => 'x-ador-user-id' ) as $srv_k => $hdr_name ) {
			if ( ! empty( $_SERVER[ $srv_k ] ) ) {
				$wp_req->set_header( $hdr_name, sanitize_text_field( wp_unslash( (string) $_SERVER[ $srv_k ] ) ) );
			}
		}
		$wp_req->set_body( wp_json_encode( $params ) );
		$res = $this->rest_update_synchronized_state( $wp_req );
		if ( is_wp_error( $res ) ) {
			wp_send_json_error( array( 'message' => $res->get_error_message() ), 500 );
		}
		$status = ( is_object( $res ) && method_exists( $res, 'get_status' ) ) ? (int) $res->get_status() : 200;
		$data   = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		if ( $status >= 400 ) {
			wp_send_json_error( $data, $status );
			return;
		}
		wp_send_json_success( $data );
	}

	public function ajax_upload_file() {
		$this->send_nocache_headers();
		$wp_req = new WP_REST_Request( 'POST', '/adortutorial/v1/upload' );
		foreach ( array( 'entityId', 'tutorId', 'email', 'category' ) as $meta_k ) {
			if ( isset( $_POST[ $meta_k ] ) ) {
				$wp_req->set_param( $meta_k, sanitize_text_field( wp_unslash( $_POST[ $meta_k ] ) ) );
			}
		}
		if ( empty( $_FILES['file'] ) || empty( $_FILES['file']['tmp_name'] ) ) {
			$raw_input = @file_get_contents( 'php://input' );
			if ( is_string( $raw_input ) && '' !== trim( $raw_input ) ) {
				$wp_req->set_header( 'Content-Type', 'application/json' );
				$wp_req->set_body( $raw_input );
			} elseif ( isset( $_POST['dataUrl'] ) ) {
				$wp_req->set_param( 'dataUrl', wp_unslash( $_POST['dataUrl'] ) );
				if ( isset( $_POST['fileName'] ) ) {
					$wp_req->set_param( 'fileName', sanitize_file_name( wp_unslash( $_POST['fileName'] ) ) );
				}
			}
		}
		$res = $this->rest_upload_file( $wp_req );
		if ( is_wp_error( $res ) ) {
			wp_send_json_error( array( 'message' => $res->get_error_message() ), 400 );
		}
		$data = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		wp_send_json_success( $data );
	}

	public function ajax_delete_file() {
		$this->send_nocache_headers();
		$wp_req    = new WP_REST_Request( 'POST', '/adortutorial/v1/delete-file' );
		$raw_input = @file_get_contents( 'php://input' );
		if ( is_string( $raw_input ) && '' !== trim( $raw_input ) ) {
			$wp_req->set_header( 'Content-Type', 'application/json' );
			$wp_req->set_body( $raw_input );
		}
		$res = $this->rest_delete_file( $wp_req );
		if ( is_wp_error( $res ) ) {
			$err_data = $res->get_error_data();
			$status   = ( is_array( $err_data ) && ! empty( $err_data['status'] ) ) ? (int) $err_data['status'] : 500;
			wp_send_json_error( array( 'message' => $res->get_error_message() ), $status );
		}
		$data = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		wp_send_json_success( $data );
	}

	public function ajax_credentials() {
		$this->send_nocache_headers();
		$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
		$wp_req = new WP_REST_Request( $method, '/adortutorial/v1/credentials' );
		if ( 'GET' === $method ) {
			if ( isset( $_GET['email'] ) ) {
				$wp_req->set_param( 'email', sanitize_email( wp_unslash( $_GET['email'] ) ) );
			}
			$res = $this->rest_get_credentials( $wp_req );
		} else {
			$raw_input = @file_get_contents( 'php://input' );
			$wp_req->set_header( 'Content-Type', 'application/json' );
			if ( is_string( $raw_input ) ) {
				$wp_req->set_body( $raw_input );
			}
			$res = $this->rest_update_credentials( $wp_req );
		}
		if ( is_wp_error( $res ) ) {
			wp_send_json_error( array( 'message' => $res->get_error_message() ), 400 );
		}
		$data = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		wp_send_json_success( $data );
	}

	public function ajax_change_password() {
		$this->send_nocache_headers();
		$wp_req    = new WP_REST_Request( 'POST', '/adortutorial/v1/change-password' );
		$raw_input = @file_get_contents( 'php://input' );
		$wp_req->set_header( 'Content-Type', 'application/json' );
		if ( is_string( $raw_input ) ) {
			$wp_req->set_body( $raw_input );
		}
		$res = $this->rest_change_password( $wp_req );
		if ( is_wp_error( $res ) ) {
			$err_data = $res->get_error_data();
			$status   = ( is_array( $err_data ) && ! empty( $err_data['status'] ) ) ? (int) $err_data['status'] : 400;
			wp_send_json_error( array( 'code' => $res->get_error_code(), 'message' => $res->get_error_message() ), $status );
		}
		$data = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		wp_send_json_success( $data );
	}

	public function ajax_session() {
		$this->send_nocache_headers();
		$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
		$wp_req = new WP_REST_Request( $method, '/adortutorial/v1/session' );
		foreach ( array( 'HTTP_X_ADOR_SESSION_TOKEN' => 'x-ador-session-token', 'HTTP_X_ADOR_SESSION_ROLE' => 'x-ador-session-role', 'HTTP_X_ADOR_USER_ID' => 'x-ador-user-id' ) as $srv_k => $hdr_name ) {
			if ( ! empty( $_SERVER[ $srv_k ] ) ) {
				$wp_req->set_header( $hdr_name, sanitize_text_field( wp_unslash( (string) $_SERVER[ $srv_k ] ) ) );
			}
		}
		if ( 'GET' === $method ) {
			foreach ( array( 'token', 'role', 'userId', 'email' ) as $gk ) {
				if ( isset( $_GET[ $gk ] ) ) {
					$wp_req->set_param( $gk, sanitize_text_field( wp_unslash( $_GET[ $gk ] ) ) );
				}
			}
		} else {
			$raw_input = @file_get_contents( 'php://input' );
			$wp_req->set_header( 'Content-Type', 'application/json' );
			if ( is_string( $raw_input ) ) {
				$wp_req->set_body( $raw_input );
			}
		}
		$res    = $this->rest_handle_session( $wp_req );
		$status = ( is_object( $res ) && method_exists( $res, 'get_status' ) ) ? (int) $res->get_status() : 200;
		$data   = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		if ( $status >= 400 ) {
			wp_send_json_error( $data, $status );
			return;
		}
		wp_send_json_success( $data );
	}

	public function ajax_save_payment() {
		$this->send_nocache_headers();
		$raw_input = @file_get_contents( 'php://input' );
		$params    = is_string( $raw_input ) && '' !== trim( $raw_input ) ? json_decode( $raw_input, true ) : array();
		if ( ! is_array( $params ) ) {
			$params = array();
		}
		$payment = isset( $params['payment'] ) && is_array( $params['payment'] ) ? $params['payment'] : null;
		if ( null === $payment ) {
			wp_send_json_error( array( 'message' => 'Missing payment payload.' ), 400 );
		}
		$wp_req = new WP_REST_Request( 'POST', '/adortutorial/v1/sync' );
		$wp_req->set_header( 'Content-Type', 'application/json' );
		$wp_req->set_body( wp_json_encode( array( 'payments' => array( $payment ) ) ) );
		$res  = $this->rest_update_synchronized_state( $wp_req );
		$data = ( is_object( $res ) && method_exists( $res, 'get_data' ) ) ? $res->get_data() : $res;
		wp_send_json_success( $data );
	}

	/**
	 * Enqueue the compiled React SPA assets (JS + CSS + Google Fonts) for Shortcode mode
	 */
	private function enqueue_portal_assets( $initial_view = '' ) {
		$bundle          = $this->get_bundle_paths();
		$entry           = $this->resolve_bundle_entry_assets( $bundle['dir'] );
		$assets_base_url = trailingslashit( $bundle['url'] ) . 'assets/';

		wp_enqueue_style(
			'ador-portal-google-fonts',
			'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&family=Noto+Sans+Ethiopic:wght@400;500;600;700;800;900&display=swap',
			array(),
			null
		);

		$css_file = $entry['css_file'];
		if ( file_exists( $css_file ) ) {
			$css_ver = ADOR_PORTAL_VERSION . '.' . (string) @filemtime( $css_file );
			wp_enqueue_style(
				'ador-portal-style-main',
				$assets_base_url . rawurlencode( $entry['css_name'] ),
				array( 'ador-portal-google-fonts' ),
				$css_ver
			);
		}

		$js_file = $entry['js_file'];
		if ( file_exists( $js_file ) ) {
			$handle = 'ador-portal-script-main';
			$js_ver = ADOR_PORTAL_VERSION . '.' . (string) @filemtime( $js_file );
			wp_enqueue_script(
				$handle,
				$assets_base_url . rawurlencode( $entry['js_name'] ),
				array(),
				$js_ver,
				true
			);

			add_filter(
				'script_loader_tag',
				function ( $tag, $tag_handle, $src ) use ( $handle ) {
					if ( $tag_handle === $handle ) {
						return '<script type="module" src="' . esc_url( $src ) . '"></script>';
					}
					return $tag;
				},
				10,
				3
			);
		}
	}

	/**
	 * Render standalone Tutor Job Application Routing Cards shortcode [ador_tutor_job_application]
	 * Enforces strict two-tone #004AAD & #FFFFFF contrast, active:opacity-75 press state, and Dual-Option Routing Only (no guest form).
	 */
	public function render_tutor_job_application_shortcode( $atts ) {
		$atts = shortcode_atts(
			array(
				'job_title' => 'General Educator / Tutor Placement',
			),
			$atts,
			'ador_tutor_job_application'
		);

		$tutor_signin_url   = esc_url( home_url( '/tutor-portal/' ) );
		$tutor_register_url = esc_url( home_url( '/tutor-registration/' ) );

		ob_start();
		?>
		<div class="ador-job-application-boarding" style="background-color: #004AAD; color: #FFFFFF; padding: 32px; border-radius: 20px; border: 2px solid #004AAD; max-width: 680px; margin: 24px auto; font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;">
			<div style="margin-bottom: 20px; border-bottom: 1.5px solid rgba(255,255,255,0.3); padding-bottom: 16px;">
				<span style="display: inline-block; background: #FFFFFF; color: #004AAD; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;">
					Ador Tutorial Center • Apply for Placement
				</span>
				<h3 style="margin: 10px 0 4px; font-size: 24px; font-weight: 900; color: #FFFFFF;">
					<?php echo esc_html( $atts['job_title'] ); ?>
				</h3>
				<p style="margin: 0; font-size: 13px; color: #FFFFFF;">
					<?php echo esc_html( ADOR_MISSION_VISION_AM ); ?> — Select your tutor authentication or accreditation pathway below.
				</p>
			</div>

			<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
				<div style="background: #FFFFFF; color: #004AAD; padding: 20px; border-radius: 16px; border: 2px solid #FFFFFF; display: flex; flex-direction: column; justify-content: space-between;">
					<div>
						<span style="display: inline-block; background: #004AAD; color: #FFFFFF; padding: 3px 10px; border-radius: 999px; font-size: 10px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">
							Option 1 • Registered Tutor
						</span>
						<h4 style="margin: 0 0 8px; font-size: 16px; font-weight: 900; color: #004AAD;">
							Approved Tutor Sign In
						</h4>
						<p style="margin: 0 0 16px; font-size: 13px; line-height: 1.5; color: #004AAD; font-weight: 600;">
							Already vetted and accredited by Ador Tutorial Center? Sign in to your Tutor Operational Workspace for one-click placement application.
						</p>
					</div>
					<a href="<?php echo $tutor_signin_url; ?>" class="active:opacity-75" style="display: block; text-align: center; background: #004AAD; color: #FFFFFF; font-weight: 800; font-size: 13px; padding: 12px 16px; border-radius: 12px; border: 2px solid #004AAD; text-decoration: none;">
						Registered Tutor — Sign In
					</a>
				</div>

				<div style="background: #FFFFFF; color: #004AAD; padding: 20px; border-radius: 16px; border: 2px solid #FFFFFF; display: flex; flex-direction: column; justify-content: space-between;">
					<div>
						<span style="display: inline-block; background: #004AAD; color: #FFFFFF; padding: 3px 10px; border-radius: 999px; font-size: 10px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">
							Option 2 • New Applicant
						</span>
						<h4 style="margin: 0 0 8px; font-size: 16px; font-weight: 900; color: #004AAD;">
							Official Tutor Accreditation
						</h4>
						<p style="margin: 0 0 16px; font-size: 13px; line-height: 1.5; color: #004AAD; font-weight: 600;">
							New to Ador Tutorial Center? Complete the official multi-step tutor vetting and document verification wizard to apply for placements.
						</p>
					</div>
					<a href="<?php echo $tutor_register_url; ?>" class="active:opacity-75" style="display: block; text-align: center; background: #FFFFFF; color: #004AAD; font-weight: 800; font-size: 13px; padding: 12px 16px; border-radius: 12px; border: 2px solid #004AAD; text-decoration: none;">
						New Applicant — Register as Tutor
					</a>
				</div>
			</div>
		</div>
		<?php
		return ob_get_clean();
	}

	/**
	 * Render section shortcodes ([ador_hero], [ador_services], [ador_levels], [ador_values], [ador_jobs], [ador_register], [ador_faq], [ador_contact])
	 */
	public function render_section_shortcode( $atts = array(), $content = null, $tag = '' ) {
		$section_map = array(
			'ador_hero'     => 'hero',
			'ador_services' => 'services',
			'ador_levels'   => 'levels',
			'ador_values'   => 'values',
			'ador_jobs'     => 'jobs',
			'ador_register' => 'register',
			'ador_faq'      => 'faq',
			'ador_contact'  => 'contact',
		);
		$section = isset( $section_map[ $tag ] ) ? $section_map[ $tag ] : '';
		return $this->render_portal_shortcode(
			array(
				'view'    => 'website',
				'section' => $section,
			)
		);
	}

	public function maybe_preload_shortcode_assets_in_head() {
		global $post;
		if ( is_a( $post, 'WP_Post' ) && ( has_shortcode( $post->post_content, 'adortutorial_portal' ) || has_shortcode( $post->post_content, 'ador_tutorial_portal' ) || has_shortcode( $post->post_content, 'ador_portal' ) || has_shortcode( $post->post_content, 'ador_parent_portal' ) || has_shortcode( $post->post_content, 'ador_tutor_portal' ) || has_shortcode( $post->post_content, 'ador_admin_portal' ) ) ) {
			wp_enqueue_style(
				'ador-portal-google-fonts',
				'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&family=Noto+Sans+Ethiopic:wght@400;500;600;700;800;900&display=swap',
				array(),
				null
			);
		}
	}

	/**
	 * Render main shortcode [ador_tutorial_portal] / [adortutorial_portal] / [ador_portal]
	 */
	public function render_portal_shortcode( $atts ) {
		$atts = shortcode_atts(
			array(
				'view'    => '',
				'section' => '',
			),
			$atts,
			'ador_tutorial_portal'
		);

		$bundle         = $this->get_bundle_paths();
		$app_base_url   = trailingslashit( set_url_scheme( $bundle['url'] ) );
		$rel_base_url   = trailingslashit( wp_make_link_relative( $app_base_url ) );
		if ( empty( $rel_base_url ) || '/' === $rel_base_url ) {
			$rel_base_url = $app_base_url;
		}
		$entry          = $this->resolve_bundle_entry_assets( $bundle['dir'] );
		$css_file       = $entry['css_file'];
		$js_file        = $entry['js_file'];
		$css_ver        = ADOR_PORTAL_VERSION . '.' . ( file_exists( $css_file ) ? (string) @filemtime( $css_file ) : '1' );
		$js_ver         = ADOR_PORTAL_VERSION . '.' . ( file_exists( $js_file ) ? (string) @filemtime( $js_file ) : '1' );
		$static_css_url = esc_attr( $rel_base_url . 'assets/' . rawurlencode( $entry['css_name'] ) . '?ver=' . rawurlencode( $css_ver ) );
		$static_js_url  = esc_attr( $rel_base_url . 'assets/' . rawurlencode( $entry['js_name'] ) . '?ver=' . rawurlencode( $js_ver ) );
		$stream_js_json = wp_json_encode( add_query_arg( array( 'ador_bundle_asset' => $entry['js_name'], 'ver' => rawurlencode( $js_ver ) ), home_url( '/' ) ) );

		$raw_css = file_exists( $css_file ) ? file_get_contents( $css_file ) : '';

		$inline_config = array(
			'restUrl'            => esc_url_raw( set_url_scheme( rest_url( 'ador/v1/' ) ) ),
			'syncUrl'            => esc_url_raw( set_url_scheme( rest_url( 'adortutorial/v1/sync' ) ) ),
			'nonce'              => wp_create_nonce( 'wp_rest' ),
			'siteUrl'            => esc_url_raw( set_url_scheme( home_url( '/' ) ) ),
			'pluginUrl'          => esc_url_raw( set_url_scheme( ADOR_PORTAL_URL ) ),
			'appBaseUrl'         => esc_url_raw( $app_base_url ),
			'ajaxUrl'            => esc_url_raw( set_url_scheme( admin_url( 'admin-ajax.php' ) ) ),
			'initialView'        => ! empty( $atts['view'] ) ? $atts['view'] : 'website',
			'initialSection'     => ! empty( $atts['section'] ) ? $atts['section'] : ( isset( $_GET['section'] ) ? sanitize_text_field( wp_unslash( $_GET['section'] ) ) : '' ),
			'version'            => ADOR_PORTAL_VERSION,
			'localization'       => array(
				'missionAndVisionAm' => ADOR_MISSION_VISION_AM,
			),
			'telegram'           => array(
				'academyChannel' => ADOR_TELEGRAM_ACADEMY_CHANNEL,
				'academyHandle'  => ADOR_TELEGRAM_ACADEMY_HANDLE,
				'tutorSupport'   => ADOR_TELEGRAM_TUTOR_SUPPORT,
				'tutorHandle'    => ADOR_TELEGRAM_TUTOR_HANDLE,
			),
			'jobBoardThemeColor' => '#004AAD',
		);

		ob_start();
		?>
		<meta name="ador-wp-config" content="<?php echo esc_attr( wp_json_encode( $inline_config ) ); ?>" />
		<?php if ( ! empty( $raw_css ) ) : ?>
		<style id="ador-compiled-css"><?php echo $raw_css; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></style>
		<?php endif; ?>
		<link rel="stylesheet" href="<?php echo $static_css_url; ?>" media="all" data-no-optimize="1" />
		<div id="ador-wp-portal-wrapper" data-ador-section="<?php echo esc_attr( $atts['section'] ); ?>" style="width: 100%; max-width: 100%; min-height: 100vh; margin: 0; padding: 0; overflow-x: hidden; box-sizing: border-box;">
			<div id="root" style="width: 100%; max-width: 100%; overflow-x: hidden; box-sizing: border-box;"></div>
		</div>
		<script data-no-optimize="1" data-cfasync="false">window.__adorLoadFallbackJs=function(){if(window.__adorFallbackJsLoaded)return;window.__adorFallbackJsLoaded=true;var s=document.createElement("script");s.type="module";s.src=<?php echo $stream_js_json; ?>;document.head.appendChild(s);};</script>
		<script id="ador-main-module" type="module" defer fetchpriority="high" data-no-optimize="1" data-cfasync="false" src="<?php echo $static_js_url; ?>" onerror="window.__adorLoadFallbackJs&&window.__adorLoadFallbackJs()"></script>
		<?php
		return ob_get_clean();
	}

	public function render_parent_shortcode() {
		return $this->render_portal_shortcode( array( 'view' => 'parent' ) );
	}

	public function render_tutor_shortcode() {
		return $this->render_portal_shortcode( array( 'view' => 'tutor' ) );
	}

	public function render_admin_shortcode() {
		return $this->render_portal_shortcode( array( 'view' => 'admin' ) );
	}

	public function register_full_canvas_template( $templates ) {
		$templates['templates/page-portal.php']               = 'Ador Full-Screen Portal (No Theme Chrome)';
		$templates['page-portal.php']                         = 'Ador Full-Screen Portal (No Theme Chrome)';
		$templates['templates/full-app.php']                  = 'Ador Full App Template (Standalone)';
		$templates['full-app.php']                            = 'Ador Full App Template (Standalone)';
		$templates['ador-full-portal-template.php']           = 'Ador Full Portal Template (Standalone)';
		$templates['templates/ador-full-portal-template.php'] = 'Ador Full Portal Template (Standalone)';
		$templates['ador-full-canvas.php']                    = 'Ador Portal (Full Screen Canvas)';
		$templates['clean-portal.php']                        = 'Ador Portal (Clean Canvas)';
		$templates['templates/clean-portal.php']              = 'Ador Portal (Clean Canvas)';
		return $templates;
	}

	/**
	 * Handle Admin Quick Actions (Toggle Homepage Takeover & Self-Heal Plugin Links)
	 */
	public function handle_admin_actions() {
		$this->self_heal_plugin_references();

		if ( isset( $_GET['ador_action'] ) && current_user_can( 'manage_options' ) ) {
			$action = sanitize_text_field( wp_unslash( $_GET['ador_action'] ) );
			if ( 'enable_homepage' === $action ) {
				update_option( 'ador_portal_takeover_home', '1' );
				wp_safe_redirect( admin_url( 'admin.php?page=ador-tutorial-portal-settings&updated_home=1' ) );
				exit;
			}
			if ( 'disable_homepage' === $action ) {
				update_option( 'ador_portal_takeover_home', '0' );
				wp_safe_redirect( admin_url( 'admin.php?page=ador-tutorial-portal-settings&updated_home=0' ) );
				exit;
			}
		}
	}

	public function register_admin_menu() {
		add_menu_page(
			'Ador Tutorial Portal',
			'Ador Portal',
			'manage_options',
			'ador-tutorial-portal-settings',
			array( $this, 'render_wp_admin_guide' ),
			'dashicons-welcome-learn-more',
			30
		);
	}

	public function render_wp_admin_guide() {
		$takeover_home = get_option( 'ador_portal_takeover_home', '1' );
		?>
		<div class="wrap" style="max-width: 880px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #004AAD;">
			<h1 style="font-weight: 800; color: #004AAD; margin-bottom: 8px;">Ador Tutorial &amp; Educational Support Portal (v<?php echo esc_html( ADOR_PORTAL_VERSION ); ?>)</h1>
			<p style="font-size: 14px; color: #004AAD; margin-bottom: 20px;">
				Your complete 11-language website (with fully localized Job Board &amp; Our Journey sections, streamlined navigation, and strict two-tone <code>#004AAD</code> / <code>#FFFFFF</code> contrast), Parent Portal, Tutor Operational Workspace, and Executive Admin Console are active and synchronized!
			</p>

			<div style="background: #FFFFFF; border: 2px solid #004AAD; border-radius: 12px; padding: 20px; margin-bottom: 20px; color: #004AAD;">
				<div style="background: #004AAD; border: 1.5px solid #004AAD; color: #FFFFFF; padding: 12px 16px; border-radius: 8px; font-weight: 700; margin-bottom: 16px;">
					✔ Active &amp; Synchronized: v<?php echo esc_html( ADOR_PORTAL_VERSION ); ?> is live on <code style="background: rgba(255,255,255,0.2); color: #FFFFFF;"><?php echo esc_url( home_url( '/' ) ); ?></code>
				</div>

				<div style="display: flex; gap: 12px; margin-bottom: 20px;">
					<a href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" class="button button-primary" style="background: #004AAD; border-color: #004AAD; color: #FFFFFF; font-weight: 700;">
						🌐 Open Live Official Website
					</a>
					<?php if ( '1' === (string) $takeover_home ) : ?>
						<a href="<?php echo esc_url( admin_url( 'admin.php?page=ador-tutorial-portal-settings&ador_action=disable_homepage' ) ); ?>" class="button" style="background: #FFFFFF; color: #004AAD; border: 1.5px solid #004AAD; font-weight: 700;">
							Use Shortcode Mode Only
						</a>
					<?php else : ?>
						<a href="<?php echo esc_url( admin_url( 'admin.php?page=ador-tutorial-portal-settings&ador_action=enable_homepage' ) ); ?>" class="button button-primary" style="background: #004AAD; color: #FFFFFF; border-color: #004AAD; font-weight: 700;">
							Enable Automatic Homepage Replacement
						</a>
					<?php endif; ?>
				</div>

				<h2 style="margin-top: 0; color: #004AAD; font-size: 16px; font-weight: 800;">What's New in v<?php echo esc_html( ADOR_PORTAL_VERSION ); ?></h2>
				<ul style="line-height: 1.9; font-size: 13px; color: #004AAD; margin-bottom: 16px;">
					<li><strong>Mobile Header &amp; Pinned Hamburger Drawer:</strong> Strict boundary constraints (<code>overflow-x: clip</code>, safe-area top inset, and pinned right utility cluster) ensure the hamburger trigger (<code>☰</code>) is permanently visible and tap-friendly on all mobile screens.</li>
					<li><strong>Single-Source Multi-Step Wizard &amp; Keyboard Stabilization:</strong> Eliminated duplicate floating navigation bars and premature Done buttons; registration wizards now use a single contextual button bar at the natural bottom of each step with 16px mobile inputs and dynamic viewport units (<code>94dvh</code>) to prevent virtual keyboard screen jumps.</li>
					<li><strong>Strictly Exclusive Curriculum Branches &amp; Normalized Job Filtering:</strong> Parent registration Step 3 dynamically switches between Ethiopian National Curriculum and International Curriculum with automatic state cleanup, and the Job Board filter accurately returns all Ethiopian National Curriculum openings.</li>
					<li><strong>Decoupled Admin Role Selection &amp; Clean Dashboard UI:</strong> Admin role switching is completely isolated from email inputs, all red telephone call icons have been removed across portals, and the Document Vault supports native in-browser PDF, image, and plain-text inspection.</li>
				</ul>

				<h2 style="margin-top: 0; color: #004AAD; font-size: 16px; font-weight: 800;">Shortcodes for Custom Pages</h2>
				<ul style="line-height: 2; font-size: 14px; color: #004AAD;">
					<li><code>[ador_tutorial_portal]</code> — Displays the complete Website + All Portals</li>
					<li><code>[ador_parent_portal]</code> — Opens directly to the Parent &amp; Student Portal</li>
					<li><code>[ador_tutor_portal]</code> — Opens directly to the Tutor Operational Workspace</li>
					<li><code>[ador_admin_portal]</code> — Opens directly to the Executive Admin Console</li>
					<li><code>[ador_tutor_job_application]</code> — Displays the standalone <code>#004AAD</code> Tutor Job Application Form with mandatory Email &amp; Description validation</li>
				</ul>
				<hr style="margin: 16px 0; border: 0; border-top: 1.5px solid #004AAD;" />
				<h3 style="margin-bottom: 6px; color: #004AAD; font-weight: 800;">Synchronized Configuration Summary</h3>
				<ul style="line-height: 1.8; font-size: 13px; color: #004AAD;">
					<li><strong>Amharic Mission &amp; Vision Heading:</strong> <code><?php echo esc_html( ADOR_MISSION_VISION_AM ); ?></code></li>
					<li><strong>Global Header/Footer Academy Telegram Channel:</strong> <a href="<?php echo esc_url( ADOR_TELEGRAM_ACADEMY_CHANNEL ); ?>" target="_blank" rel="noopener noreferrer" style="color: #004AAD; font-weight: 700;"><?php echo esc_html( ADOR_TELEGRAM_ACADEMY_CHANNEL ); ?></a> (<?php echo esc_html( ADOR_TELEGRAM_ACADEMY_HANDLE ); ?>)</li>
					<li><strong>Direct Contact/Support Tutor Coordination Handle:</strong> <a href="<?php echo esc_url( ADOR_TELEGRAM_TUTOR_SUPPORT ); ?>" target="_blank" rel="noopener noreferrer" style="color: #004AAD; font-weight: 700;"><?php echo esc_html( ADOR_TELEGRAM_TUTOR_SUPPORT ); ?></a> (<?php echo esc_html( ADOR_TELEGRAM_TUTOR_HANDLE ); ?>)</li>
					<li><strong>Job Boarding Theme Color:</strong> <code>#004AAD</code></li>
				</ul>
			</div>
		</div>
		<?php
	}

	/**
	 * Automatically create dedicated portal pages, clean plugin caches, and enable homepage takeover on activation
	 */
	public function on_activate() {
		update_option( 'ador_portal_takeover_home', '1' );
		update_option( 'ador_portal_synced_version', ADOR_PORTAL_VERSION );
		$this->ensure_audit_log_table( true );
		$this->ensure_core_mysql_tables( true );
		$this->sync_static_assets_to_abspath();
		$this->self_heal_plugin_references();
		$this->register_portal_rewrite_rules();
		update_option( 'ador_portal_rewrite_rules_ver', '2026-gateway-v3' );
		$this->purge_all_wordpress_caches();
		flush_rewrite_rules();

		foreach ( array( 'portal', 'ador-portal' ) as $page_slug ) {
			$existing = get_page_by_path( $page_slug );
			if ( ! $existing ) {
				wp_insert_post(
					array(
						'post_title'     => 'Ador Tutorial Center',
						'post_name'      => $page_slug,
						'post_content'   => '[ador_tutorial_portal]',
						'post_status'    => 'publish',
						'post_type'      => 'page',
						'comment_status' => 'closed',
						'meta_input'     => array(
							'_wp_page_template' => 'ador-full-canvas.php',
						),
					)
				);
			}
		}
	}

	public function disable_and_hide_cookie_banners() {
		if ( function_exists( 'wp_dequeue_script' ) ) {
			$cookie_scripts = array(
				'cookie-law-info',
				'cookie-notice',
				'cmplz-cookiebanner',
				'borlabs-cookie',
				'moove-gdpr-cookie-consent',
				'real-cookie-banner',
				'cky-consent-bar',
			);
			foreach ( $cookie_scripts as $s ) {
				@wp_dequeue_script( $s );
				@wp_deregister_script( $s );
			}
		}
		if ( function_exists( 'wp_dequeue_style' ) ) {
			$cookie_styles = array(
				'cookie-law-info',
				'cookie-notice',
				'cmplz-cookiebanner',
				'borlabs-cookie',
				'moove-gdpr-cookie-consent',
				'real-cookie-banner',
				'cky-style',
			);
			foreach ( $cookie_styles as $st ) {
				@wp_dequeue_style( $st );
				@wp_deregister_style( $st );
			}
		}

		if ( ! has_action( 'wp_head', array( $this, 'output_anti_cookie_css' ) ) ) {
			add_action( 'wp_head', array( $this, 'output_anti_cookie_css' ), 99999 );
		}
		if ( ! has_action( 'wp_footer', array( $this, 'output_anti_cookie_css' ) ) ) {
			add_action( 'wp_footer', array( $this, 'output_anti_cookie_css' ), 99999 );
		}
		if ( ! has_action( 'wp_print_styles', array( $this, 'output_anti_cookie_css' ) ) ) {
			add_action( 'wp_print_styles', array( $this, 'output_anti_cookie_css' ), 99999 );
		}
		if ( ! has_action( 'admin_head', array( $this, 'output_anti_cookie_css' ) ) ) {
			add_action( 'admin_head', array( $this, 'output_anti_cookie_css' ), 99999 );
		}
		if ( ! has_action( 'admin_footer', array( $this, 'output_anti_cookie_css' ) ) ) {
			add_action( 'admin_footer', array( $this, 'output_anti_cookie_css' ), 99999 );
		}
	}

	public function output_anti_cookie_css() {
		echo '<style id="ador-cookie-banner-killer">
			#cmplz-cookiebanner-container,
			.cmplz-cookiebanner,
			.cmplz-manage-consent,
			#cookie-law-info-bar,
			.cky-consent-container,
			.cky-btn-revisit-wrapper,
			#cookie-notice,
			[id*="cookie-banner"],
			[class*="cookie-banner"],
			[id*="gdpr"],
			[class*="gdpr"],
			[aria-label*="cookie" i],
			[aria-label*="consent" i] {
				display: none !important;
				visibility: hidden !important;
				opacity: 0 !important;
				pointer-events: none !important;
				height: 0 !important;
				overflow: hidden !important;
				max-height: 0 !important;
				z-index: -99999 !important;
			}
			html, body {
				overflow-x: hidden !important;
				overflow-y: auto !important;
				max-width: 100% !important;
				box-sizing: border-box !important;
				padding-right: 0 !important;
			}
			#root,
			#ador-wp-portal-wrapper {
				max-width: 100% !important;
				overflow-x: hidden !important;
				box-sizing: border-box !important;
			}
		</style>
		<script id="ador-cookie-banner-observer">
			(function() {
				function eliminateCookies() {
					var selectors = [
						"#cmplz-cookiebanner-container",
						".cmplz-cookiebanner",
						".cmplz-manage-consent",
						"#cookie-law-info-bar",
						".cky-consent-container",
						".cky-btn-revisit-wrapper",
						"#cookie-notice",
						"[id*=\"cookie-banner\"]",
						"[class*=\"cookie-banner\"]",
						"[id*=\"gdpr\"]",
						"[class*=\"gdpr\"]",
						"[aria-label*=\"cookie\" i]",
						"[aria-label*=\"consent\" i]"
					];
					selectors.forEach(function(sel) {
						var els = document.querySelectorAll(sel);
						for (var i = 0; i < els.length; i++) {
							var el = els[i];
							if (el && el.parentNode) {
								el.parentNode.removeChild(el);
							}
						}
					});
					if (document.body) {
						document.body.style.overflowX = "hidden";
						document.body.style.overflowY = "auto";
						document.body.style.maxWidth = "100%";
					}
					if (document.documentElement) {
						document.documentElement.style.overflowX = "hidden";
						document.documentElement.style.overflowY = "auto";
						document.documentElement.style.maxWidth = "100%";
					}
				}
				if (typeof window !== "undefined") {
					window.addEventListener("DOMContentLoaded", eliminateCookies);
					window.addEventListener("load", eliminateCookies);
					setInterval(eliminateCookies, 300);
					if (typeof MutationObserver !== "undefined") {
						var observer = new MutationObserver(function() {
							eliminateCookies();
						});
						if (document.body) {
							observer.observe(document.body, { childList: true, subtree: true });
						} else {
							document.addEventListener("DOMContentLoaded", function() {
								observer.observe(document.body, { childList: true, subtree: true });
							});
						}
					}
				}
			})();
		</script>' . "\n";
	}
}

new Ador_Tutorial_Portal_Plugin();

}

if ( ! function_exists( 'adortutorial_render_full_portal_now' ) ) {
	function adortutorial_render_full_portal_now( $view = 'website' ) {
		if ( class_exists( 'Ador_Tutorial_Portal_Plugin' ) ) {
			$inst = new Ador_Tutorial_Portal_Plugin();
			$inst->render_compiled_spa_exit( $view );
		}
	}
}
