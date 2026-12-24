<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
require_once __DIR__ . '/adortutorial.php';
if ( function_exists( 'adortutorial_render_full_portal_now' ) && ! is_admin() ) {
	adortutorial_render_full_portal_now( 'website' );
}
