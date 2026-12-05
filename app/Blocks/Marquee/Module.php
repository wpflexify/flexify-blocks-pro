<?php
namespace FlexifyBlocksPro\Blocks\Marquee;

use FlexifyBlocks\Blocks\Marquee\Module as CoreMarquee;

defined( 'ABSPATH' ) || exit;

final class Module {
	public static function extend_catalog( array $blocks ): array {
		$blocks['marquee'] = [
			'title' => 'Advanced Marquee', 'category' => 'content', 'package' => 'pro',
			'badge' => 'pro', 'icon' => FLBL_URL . 'assets/icons/slider.svg',
			'enabled' => true, 'complete' => true, 'child' => false,
			'module' => self::class, 'docs' => '', 'demo' => '',
		];
		return $blocks;
	}

	public static function register_blocks(): void {
		$directory = dirname( __DIR__, 3 ) . '/build/blocks/';
		$family = [ 'marquee', 'marquee-track', 'marquee-play-pause', 'marquee-previous', 'marquee-next' ];
		foreach ( $family as $slug ) {
			if ( ! is_readable( $directory . $slug . '/block.json' ) ) {
				return;
			}
		}
		if ( CoreMarquee::register_shared() ) {
			foreach ( $family as $slug ) {
				register_block_type( $directory . $slug );
			}
		}
	}
}
