import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import ControlIcon from '../../shared/marquee/editor/control-icon';

export default function Edit() {
	const blockProps = useBlockProps( {
		className: 'flbl_advanced_marquee__toggle',
	} );
	const playLabel = __( 'Play marquee animation', 'flexify-blocks-pro' );
	return (
		<button
			{ ...blockProps }
			type="button"
			aria-label={ playLabel }
			aria-pressed="true"
			data-label-play={ playLabel }
			data-label-pause={ __(
				'Pause marquee animation',
				'flexify-blocks-pro'
			) }
		>
			<ControlIcon icon="playback" />
		</button>
	);
}
