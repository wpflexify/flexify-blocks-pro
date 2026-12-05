import { createBlock, getBlockType } from '@wordpress/blocks';
import { BLOCK_ITEM, BLOCK_MARQUEE, BLOCK_PLAY_PAUSE, BLOCK_TRACK } from '../../shared/marquee/constants';

const SIMPLE = 'flexify-blocks/marquee';

function toAdvanced( attributes, items ) {
	const { direction, speed, gap, height, showPauseButton, align, ...shared } = attributes;
	const wide = align === 'wide' || align === 'full';
	const children = [ createBlock( BLOCK_TRACK, {}, items ) ];
	if ( showPauseButton ) {
		children.push( createBlock( BLOCK_PLAY_PAUSE ) );
	}
	return createBlock( BLOCK_MARQUEE, {
		...shared,
		direction: { desktop: direction },
		speed: { desktop: speed },
		gap: { desktop: gap },
		height: height ? { desktop: height } : {},
		align: wide ? align : undefined,
		alignY: wide ? 'center' : align,
	}, children );
}

function toSimple( attributes, children ) {
	const { direction, speed, gap, height, alignY, align, ...shared } = attributes;
	return createBlock( SIMPLE, {
		...shared,
		direction: direction.desktop,
		speed: speed.desktop,
		gap: gap.desktop,
		height: height.desktop || '',
		align: align || alignY,
		showPauseButton: children.length === 2,
	}, children[ 0 ].innerBlocks );
}

// Compare actual schemas (including Gutenberg supports and third-party attributes).
// A reverse transform is available only if rebuilding the original loses nothing.
function same( a, b ) {
	if ( a === b ) return true;
	if ( ! a || ! b || typeof a !== 'object' || typeof b !== 'object' ) return false;
	return Object.keys( a ).length === Object.keys( b ).length &&
		Object.keys( a ).every( ( key ) => Object.prototype.hasOwnProperty.call( b, key ) && same( a[ key ], b[ key ] ) );
}

function canSimplify( attrs, block ) {
	if ( ! getBlockType( SIMPLE ) || ! block ||
		! [ 'left', 'right' ].includes( attrs.direction?.desktop ) ) {
		return false;
	}
	const children = block.innerBlocks;
	const [ track, playback ] = children;
	if ( track?.name !== BLOCK_TRACK || children.length > 2 ||
		( playback && ( playback.name !== BLOCK_PLAY_PAUSE || playback.innerBlocks.length ) ) ||
		! track.innerBlocks.every( ( child ) => child.name === BLOCK_ITEM ) ) return false;
	const simple = toSimple( attrs, children );
	const restored = toAdvanced( simple.attributes, simple.innerBlocks );
	return same( attrs, restored.attributes ) && children.every(
		( child, i ) => same( child.attributes, restored.innerBlocks[ i ].attributes )
	);
}

export default {
	from: [ {
		type: 'block', blocks: [ SIMPLE ],
		isMatch: ( attrs, block ) => !! block && block.innerBlocks.every( ( item ) => item.name === BLOCK_ITEM ) &&
			!! getBlockType( BLOCK_TRACK ) && ( ! attrs.showPauseButton || !! getBlockType( BLOCK_PLAY_PAUSE ) ),
		transform: toAdvanced,
	} ],
	to: [ { type: 'block', blocks: [ SIMPLE ], isMatch: canSimplify, transform: toSimple } ],
};
