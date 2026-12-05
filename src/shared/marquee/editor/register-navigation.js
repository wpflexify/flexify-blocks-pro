import { useBlockProps } from '@wordpress/block-editor';
import { registerBlockType } from '@wordpress/blocks';
import { createElement } from '@wordpress/element';
import ControlIcon from './control-icon';

const className = 'flbl_advanced_marquee__navigation';

function NavigationButton( { blockProps, direction, label, children } ) {
	return (
		<button
			{ ...blockProps }
			type="button"
			data-flbl-nav={ direction }
			aria-label={ label }
		>
			{ children }
		</button>
	);
}

export default function registerNavigation(
	metadata,
	direction,
	savedLabel,
	editorLabel
) {
	registerBlockType( metadata.name, {
		icon: createElement( ControlIcon, { icon: direction } ),
		edit: function Edit() {
			return (
				<NavigationButton
					blockProps={ useBlockProps( { className } ) }
					direction={ direction }
					label={ editorLabel }
				>
					<ControlIcon icon={ direction } />
				</NavigationButton>
			);
		},
		save: () => (
			<NavigationButton
				blockProps={ useBlockProps.save( { className } ) }
				direction={ direction }
				label={ savedLabel }
			/>
		),
	} );
}
