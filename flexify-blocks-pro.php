<?php
/**
 * Plugin Name: Flexify Blocks Pro
 * Description: Extends Flexify Blocks with Advanced Marquee and its track and playback controls.
 * Version: 1.0.0
 * Author: WpFlexify
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Requires Plugins: flexify-blocks
 * Text Domain: flexify-blocks-pro
 * License: GPLv3
 */

defined( 'ABSPATH' ) || exit;

// Delay exposing Pro classes until Free advertises its extension API. Older
// Free versions used class_exists() alone to decide whether Pro was running.
add_action( 'flexify_blocks/ready', static function ( $version, $api ) {
	require_once __DIR__ . '/vendor/autoload.php';
	FlexifyBlocksPro\App::init( $version, $api );
}, 10, 2 );

add_action( 'plugins_loaded', static function () {
	require_once __DIR__ . '/vendor/autoload.php';
	FlexifyBlocksPro\App::check_dependency();
}, 20 );
