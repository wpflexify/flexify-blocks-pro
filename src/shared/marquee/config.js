/* eslint-disable no-nested-ternary, jsdoc/require-param, jsdoc/require-param-type */
/**
 * Attribute -> runtime config / CSS variables.
 *
 * Shared by the editor and saved frontend markup.
 */
import { DEVICE_KEY } from './constants';
import { cssValue } from '@flexify/marquee-editor';

const isSet = ( v ) => v !== undefined && v !== null && v !== '';
const oneOf = ( v, list, def ) => ( list.includes( v ) ? v : def );
export const num = ( v, min, max, def ) => {
	const n = Number( v );
	return Number.isFinite( n ) && isSet( v )
		? Math.min( max, Math.max( min, n ) )
		: def;
};

const ORIGINS = {
	center: 'center',
	left: 'left center',
	right: 'right center',
	top: 'center top',
	bottom: 'center bottom',
};

// A length counts unless it is empty or a literal zero (0, 0px, 0.0%).
const nonZeroLength = ( v ) =>
	isSet( v ) && ! /^\s*[-+]?0*\.?0*[a-z%]*\s*$/i.test( String( v ) );

const hasRotation = ( a ) =>
	Object.values( a.rotation || {} ).some(
		( v ) => isSet( v ) && Number( v ) !== 0
	);
const hasBleed = ( a ) => Object.values( a.bleed || {} ).some( nonZeroLength );
const hasOffset = ( a ) =>
	Object.values( a.offset || {} ).some( nonZeroLength );
const hasOverlap = ( a ) =>
	Object.values( a.overlap || {} ).some( nonZeroLength );

const ALIGN = {
	start: 'flex-start',
	center: 'center',
	end: 'flex-end',
	stretch: 'stretch',
};

/**
 * {desktop,tablet,mobile} -> {d,t,m} (null when unset).
 * @param obj
 * @param fn
 */
export const dev3 = ( obj, fn = ( v ) => v ) => {
	const out = {};
	Object.keys( DEVICE_KEY ).forEach( ( name ) => {
		const v = obj?.[ name ];
		out[ DEVICE_KEY[ name ] ] = isSet( v ) ? fn( v ) : null;
	} );
	return out;
};

export const DIRECTIONS = [ 'left', 'right', 'up', 'down' ];

export function buildConfig( a ) {
	return {
		v: 1,
		dir: dev3( a.direction, ( v ) => oneOf( v, DIRECTIONS, 'left' ) ),
		mode: oneOf( a.moveMode, [ 'continuous', 'alternate' ], 'continuous' ),
		speedMode: oneOf( a.speedMode, [ 'speed', 'duration' ], 'speed' ),
		speed: dev3( a.speed, ( v ) => num( v, 1, 2000, 60 ) ),
		dur: dev3( a.duration, ( v ) => num( v, 0.5, 3600, 30 ) ),
		delay: num( a.startDelay, 0, 60, 0 ),
		ease: oneOf(
			a.timing,
			[ 'linear', 'ease-in', 'ease-out', 'ease-in-out' ],
			'linear'
		),
		hover: {
			on: !! a.pauseOnHover,
			behavior: oneOf(
				a.hoverBehavior,
				[ 'pause', 'slow', 'reverse' ],
				'pause'
			),
			slow: num( a.hoverSlow, 0, 100, 25 ) / 100,
			scope: oneOf( a.hoverScope, [ 'track', 'all' ], 'track' ),
			smooth: a.smoothHover !== false,
			focus: a.pauseOnFocus !== false,
		},
		alt: a.alternateRows !== false,
		inView: a.pauseOutOfView !== false,
		reduced: a.respectReducedMotion !== false,
	};
}

export function buildTrackConfig( a ) {
	return {
		flip: oneOf( a.directionMode, [ 'auto', 'same', 'opposite' ], 'auto' ),
		speed: dev3( a.speed, ( v ) => num( v, 1, 2000, 60 ) ),
		dur: dev3( a.duration, ( v ) => num( v, 0.5, 3600, 30 ) ),
		hover: oneOf( a.hoverPause, [ 'inherit', 'on', 'off' ], 'inherit' ),
		tilt: hasRotation( a ) || hasBleed( a ) || hasOffset( a ),
	};
}

export function axisProps( attributes ) {
	const direction = attributes.direction || {};
	const desktop = direction.desktop || 'left';
	const tablet = direction.tablet || desktop;
	const mobile = direction.mobile || tablet;
	const axis = ( value ) =>
		value === 'up' || value === 'down' ? 'y' : 'x';
	return {
		'data-flbl-axis': axis( desktop ),
		'data-flbl-axis-desktop': axis( desktop ),
		'data-flbl-axis-tablet': axis( tablet ),
		'data-flbl-axis-mobile': axis( mobile ),
	};
}

const setDeviceVars = ( out, name, obj, fmt = cssValue, isGap = false ) => {
	Object.keys( DEVICE_KEY ).forEach( ( dev ) => {
		const v = obj?.[ dev ];
		if ( ! isSet( v ) || ( isGap && String( v ).includes( '%' ) ) ) {
			return;
		}
		const value = fmt( v );
		if ( value !== '' ) {
			out[ '--flbl-' + name + '-' + DEVICE_KEY[ dev ] ] = value;
		}
	} );
};

export function buildRootStyle( a ) {
	const s = {};
	setDeviceVars( s, 'gap', a.gap, cssValue, true );
	setDeviceVars( s, 'tgap', a.trackGap );
	setDeviceVars( s, 'w', a.width );
	setDeviceVars( s, 'h', a.height );
	setDeviceVars( s, 'minh', a.minHeight );
	setDeviceVars( s, 'maxh', a.maxHeight );
	setDeviceVars( s, 'bleed', a.bleed );
	setDeviceVars( s, 'overlap', a.overlap );
	setDeviceVars(
		s,
		'rot',
		a.rotation,
		( v ) => num( v, -180, 180, 0 ) + 'deg'
	);
	s[ '--flbl-origin' ] =
		ORIGINS[ oneOf( a.rotateOrigin, Object.keys( ORIGINS ), 'center' ) ];
	const z = parseInt( a.zIndex, 10 );
	if ( Number.isFinite( z ) && String( a.zIndex ).trim() !== '' ) {
		s[ '--flbl-z' ] = String( Math.max( -1000, Math.min( 9999, z ) ) );
	}
	s[ '--flbl-align-x' ] =
		ALIGN[ oneOf( a.alignX, Object.keys( ALIGN ), 'center' ) ];
	s[ '--flbl-align-y' ] =
		ALIGN[ oneOf( a.alignY, Object.keys( ALIGN ), 'center' ) ];

	return s;
}

export function buildRootClasses( a ) {
	const c = [ 'flbl_advanced_marquee' ];
	if ( a.overflow === 'cross' ) {
		c.push( 'is-overflow-cross' );
	}
	if ( hasRotation( a ) && a.itemsUpright ) {
		c.push( 'is-items-upright' );
	}
	if ( a.trackLayout === 'stack' ) {
		c.push( 'is-stacked' );
	}
	if ( hasOverlap( a ) ) {
		c.push( 'has-overlap' );
	}
	if ( ( hasRotation( a ) || hasBleed( a ) ) && a.clipSideways !== false ) {
		c.push( 'is-clip-x' );
	}
	return c;
}

export function buildTrackStyle( a ) {
	const s = {};
	setDeviceVars( s, 'tg', a.gap, cssValue, true );
	setDeviceVars(
		s,
		'trot',
		a.rotation,
		( v ) => num( v, -180, 180, 0 ) + 'deg'
	);
	setDeviceVars( s, 'tbleed', a.bleed );
	setDeviceVars( s, 'toverlap', a.overlap );
	setDeviceVars( s, 'toff', a.offset );
	if ( hasRotation( a ) ) {
		s[ '--flbl-torigin' ] =
			ORIGINS[
				oneOf( a.rotateOrigin, Object.keys( ORIGINS ), 'center' )
			];
	}
	const z = parseInt( a.zIndex, 10 );
	if ( Number.isFinite( z ) && String( a.zIndex ).trim() !== '' ) {
		s[ '--flbl-tz' ] = String( Math.max( -1000, Math.min( 9999, z ) ) );
	}
	return s;
}

export function buildTrackClasses( a ) {
	const c = [ 'flbl_advanced_marquee__track' ];
	if ( hasOverlap( a ) ) {
		c.push( 'has-overlap' );
	}
	if ( hasRotation( a ) && a.itemsUpright ) {
		c.push( 'is-items-upright' );
	}
	return c;
}
