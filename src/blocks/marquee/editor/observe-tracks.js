const ROOTS = '[data-flbl-advanced-marquee], [data-flbl-marquee]';
const COPY = '[data-flbl-clone]';
const TRACKS_AND_CONTROLS =
	'.flbl_advanced_marquee__track, .flbl_advanced_marquee__toggle, button[data-flbl-nav]';

export default function observeTracks( root, instance ) {
	const Observer = root.ownerDocument.defaultView?.MutationObserver;
	const tracks = root.querySelector( '.flbl_advanced_marquee__tracks' );
	if ( ! Observer || ! tracks ) {
		return undefined;
	}

	const observer = new Observer( ( records ) => {
		let settingsChanged = false;
		for ( const { target, type, addedNodes, removedNodes } of records ) {
			if ( target.closest( ROOTS ) !== root || target.closest( COPY ) ) {
				continue;
			}
			if ( type === 'attributes' ) {
				settingsChanged = true;
			} else if (
				[ ...addedNodes, ...removedNodes ].some(
					( node ) =>
						node.nodeType === 1 &&
						! node.matches( COPY ) &&
						( node.matches( TRACKS_AND_CONTROLS ) ||
							node.querySelector( TRACKS_AND_CONTROLS ) )
				)
			) {
				instance.configure( true );
				instance.updateToggles();
				instance.updateControlsAvailability( true );
				return;
			}
		}
		if ( settingsChanged ) {
			instance.configure( false );
		}
	} );
	observer.observe( tracks, {
		childList: true,
		subtree: true,
		attributeFilter: [ 'data-flbl-track' ],
	} );
	return () => observer.disconnect();
}
