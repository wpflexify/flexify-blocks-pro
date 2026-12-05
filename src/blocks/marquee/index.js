import transforms from './transforms';
import './editor/upgrade';
import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import edit from './edit';
import save from './save';
import { marqueeIcon } from '@flexify/marquee-editor';
import './style.scss';
import './editor.scss';

registerBlockType( metadata.name, {
	icon: marqueeIcon,
	transforms,
	edit,
	save,
} );
