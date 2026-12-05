import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import {
	buildTrackClasses,
	buildTrackConfig,
	buildTrackStyle,
} from '../../shared/marquee/config';

export default function save( { attributes } ) {
	const blockProps = useBlockProps.save( {
		className: buildTrackClasses( attributes ).join( ' ' ),
		style: buildTrackStyle( attributes ),
		'data-flbl-track': JSON.stringify( buildTrackConfig( attributes ) ),
	} );

	return (
		<div { ...blockProps }>
			<div className="flbl_advanced_marquee__rail">
				<div className="flbl_advanced_marquee__set">
					<InnerBlocks.Content />
				</div>
			</div>
		</div>
	);
}
