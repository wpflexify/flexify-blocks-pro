const config = require( '@wordpress/scripts/config/webpack.config' );
const path = require( 'path' );
const core = path.resolve( __dirname, '../flexify-blocks' );

module.exports = {
	...config,
	resolve: {
		...config.resolve,
		alias: {
			...config.resolve.alias,
			'@marquee-core': path.join( core, 'src/shared/marquee' ),
		},
	},
	plugins: require( '../flexify-blocks/bin/marquee-externals' )( config.plugins ),
};
