import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import {
	buildConfig,
	buildRootClasses,
	buildRootStyle,
	axisProps,
} from '../../shared/marquee/config';

export default function save( { attributes } ) {
	const { ariaLabel, stackRow, trackLayout } = attributes;
	const blockProps = useBlockProps.save( {
		className: buildRootClasses( attributes ).join( ' ' ),
		style: buildRootStyle( attributes ),
		'data-flbl-advanced-marquee': JSON.stringify(
			buildConfig( attributes )
		),
		...axisProps( attributes ),
		'data-flbl-ignore-reduced-motion':
			attributes.respectReducedMotion === false ? '' : undefined,
		'data-flbl-gpu': attributes.optimize === false ? 'false' : 'true',
		role: 'group',
		'aria-label': ariaLabel?.trim() || undefined,
	} );
	const tracksStyle =
		trackLayout === 'stack' && stackRow > 1
			? { '--flbl-stack-row': String( stackRow ) }
			: undefined;

	return (
		<div { ...blockProps }>
			<div className="flbl_advanced_marquee__frame">
				<div className="flbl_advanced_marquee__viewport">
					<div
						className="flbl_advanced_marquee__tracks"
						style={ tracksStyle }
					>
						<InnerBlocks.Content />
					</div>
				</div>
			</div>
		</div>
	);
}
