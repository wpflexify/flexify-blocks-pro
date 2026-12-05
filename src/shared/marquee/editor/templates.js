import { createBlock } from '@wordpress/blocks';
import { createItem, itemTemplates } from '@flexify/marquee-editor';
import { BLOCK_TRACK, BLOCK_PLAY_PAUSE } from '../constants';

export const advancedTemplate = () => [
	[ BLOCK_TRACK, {}, itemTemplates() ],
	[ BLOCK_PLAY_PAUSE ],
];

export const createTrack = () =>
	createBlock(
		BLOCK_TRACK,
		{},
		Array.from( { length: 4 }, ( _, i ) => createItem( i + 1 ) )
	);
