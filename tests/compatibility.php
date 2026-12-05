<?php
/**
 * Run with: php tests/compatibility.php [missing|old|incompatible|supported|newer]
 * Exercises the production bootstrap against WordPress's actual hooks without a database.
 */
if ( 'cli' !== PHP_SAPI ) {
	exit;
}

define( 'ABSPATH', getenv( 'WP_CORE_DIR' ) ?: dirname( __DIR__, 4 ) . '/' );
require_once rtrim( ABSPATH, '/' ) . '/wp-includes/plugin.php';
define( 'FLBL_URL', '/wp-content/plugins/flexify-blocks/' );

$versions = [
	'missing'      => [],
	'old'          => [ '1.2.3', 1 ],
	'incompatible' => [ '2.0.0', 2 ],
	'supported'    => [ '1.2.4', 1 ],
	'newer'        => [ '1.8.2', 1 ],
];
$scenario = $argv[1] ?? 'supported';
if ( ! isset( $versions[ $scenario ] ) ) {
	throw new InvalidArgumentException( 'Unknown scenario.' );
}
require dirname( __DIR__ ) . '/flexify-blocks-pro.php';
if ( class_exists( 'FlexifyBlocksPro\App' ) ) {
	throw new RuntimeException( 'Pro must wait for Free before exposing its classes.' );
}
if ( $versions[ $scenario ] ) {
	do_action( 'flexify_blocks/ready', ...$versions[ $scenario ] );
}
do_action( 'plugins_loaded' );
$catalog   = apply_filters( 'flexify_blocks/block_registry', [ 'existing' => [] ] );
$supported = in_array( $scenario, [ 'supported', 'newer' ], true );
if ( ! isset( $catalog['existing'] ) || isset( $catalog['marquee'] ) !== $supported ||
	( defined( 'FLBL_PRO_ACTIVE' ) && FLBL_PRO_ACTIVE ) !== $supported ||
	has_action( 'admin_notices' ) === $supported || has_action( 'network_admin_notices' ) === $supported ) {
	throw new RuntimeException( 'Unexpected extension or notice registration.' );
}
echo "PASS $scenario\n";
