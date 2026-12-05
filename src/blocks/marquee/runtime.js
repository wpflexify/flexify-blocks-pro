import { registerVariant, addControlIcon } from '@flexify/marquee-engine';

// The core engine owns measurement, animation and cleanup for both editions.
registerVariant( {
	attribute: 'data-flbl-advanced-marquee',
	prefix: 'flbl_advanced_marquee',
	statePrefix: 'data-flbl-',
	trackSelector: '.flbl_advanced_marquee__track',
	trackAttribute: 'data-flbl-track',
	controls: 'button[data-flbl-nav], .flbl_advanced_marquee__toggle',
	editorControls: 'button[data-flbl-nav]',
	rampSeconds: 0.3,
	readConfig( json ) {
		try {
			return JSON.parse( json ) || {};
		} catch {
			return {};
		}
	},
	detectDevice( { win, root } ) {
		return win.getComputedStyle( root ).getPropertyValue( '--flbl-device' ).trim();
	},
	updateAxis( { root, axis } ) {
		root.setAttribute( 'data-flbl-axis', axis );
	},
	updateTracks( { tracks, root } ) {
		if ( tracks.some( ( track ) => track.cfg.tilt ) ) {
			root.setAttribute( 'data-flbl-tilt', 'true' );
		} else {
			root.removeAttribute( 'data-flbl-tilt' );
		}
	},
	cleanup( { root } ) {
		root.removeAttribute( 'data-flbl-axis' );
		root.removeAttribute( 'data-flbl-tilt' );
	},
	handleControl( marquee, button ) {
		const direction = button.dataset.flblNav;
		if ( direction !== 'previous' && direction !== 'next' ) return false;
		marquee.setNavigationDirection( direction );
		return true;
	},
	renderControls( marquee ) {
		marquee.root
			.querySelectorAll( marquee.controlSelector )
			.forEach( ( button ) => {
				if ( ! marquee.ownsControl( button ) ) {
					return;
				}
				const direction = button.dataset.flblNav;
				if ( direction === 'previous' || direction === 'next' ) {
					addControlIcon( button, direction );
					button.setAttribute(
						'aria-label',
						direction === 'previous'
							? 'Move marquee toward the start'
							: 'Move marquee toward the end'
					);
				} else {
					addControlIcon( button, 'playback' );
				}
			} );
	},
} );
