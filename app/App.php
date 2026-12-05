<?php
namespace FlexifyBlocksPro;

use FlexifyBlocksPro\Blocks\Marquee\Module;

defined( 'ABSPATH' ) || exit;

final class App {
	private static $ready = false;

	public static function init( string $version, int $api ): void {
		if ( self::$ready || 1 !== $api || version_compare( $version, '1.2.4', '<' ) ) {
			return;
		}

		self::$ready = true;
		define( 'FLBL_PRO_ACTIVE', true );
		add_filter( 'flexify_blocks/block_registry', [ Module::class, 'extend_catalog' ] );
		add_filter( 'block_categories_all', [ self::class, 'block_top_categories' ], PHP_INT_MAX );
	}

	public static function block_top_categories( array $categories ): array {
		$pro_categories = [
			[
				'slug'  => 'flexify-blocks-pro',
				'title' => __( 'Flexify Blocks Pro', 'flexify-blocks-pro' ),
			],
		];

		return array_merge( $pro_categories, $categories );
	}

	public static function check_dependency(): void {
		if ( ! self::$ready ) {
			add_action( 'admin_notices', [ self::class, 'dependency_notice' ] );
			add_action( 'network_admin_notices', [ self::class, 'dependency_notice' ] );
		}
	}

	public static function dependency_notice(): void {
		echo '<div class="notice notice-warning"><p>';
		esc_html_e( 'Flexify Blocks Pro requires active Flexify Blocks 1.2.4 or later with extension API 1. Install compatible versions of both plugins to enable Pro features.', 'flexify-blocks-pro' );
		echo '</p></div>';
	}
}
