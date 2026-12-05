import { __ } from '@wordpress/i18n';
import registerNavigation from '../../shared/marquee/editor/register-navigation';
import metadata from './block.json';

registerNavigation(
	metadata,
	'previous',
	'Previous marquee item',
	__( 'Move marquee toward the start', 'flexify-blocks-pro' )
);
