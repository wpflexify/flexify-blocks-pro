import { Path, SVG } from '@wordpress/primitives';
import { CONTROL_PATHS, controlIconNames } from '@flexify/marquee-engine';

export default function ControlIcon( { icon } ) {
	return (
		<SVG
			width="24"
			height="24"
			viewBox="0 0 24 24"
			aria-hidden="true"
			focusable="false"
		>
			{ controlIconNames( icon ).map( ( name ) => (
				<Path
					key={ name }
					data-flbl-icon={ name }
					d={ CONTROL_PATHS[ name ] }
				/>
			) ) }
		</SVG>
	);
}
