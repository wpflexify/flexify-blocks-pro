import { registerBlockType } from '@wordpress/blocks';
import { pause } from '@flexify/marquee-editor';
import metadata from './block.json';
import Edit from './edit';
import save from './save';

registerBlockType( metadata.name, {
	icon: pause,
	edit: Edit,
	save,
} );
