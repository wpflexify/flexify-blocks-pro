import { store as editorStore } from '@wordpress/block-editor';
import { getPossibleBlockTransformations, switchToBlockType } from '@wordpress/blocks';
import { Button } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { BLOCK_MARQUEE } from '../../../shared/marquee/constants';

function Upgrade( { clientId } ) {
	const block = useSelect( ( select ) => {
		const editor = select( editorStore );
		const current = editor.getBlock( clientId );
		return current && editor.canRemoveBlock( clientId ) &&
			editor.canInsertBlockType( BLOCK_MARQUEE, editor.getBlockRootClientId( clientId ) ) &&
			getPossibleBlockTransformations( [ current ] ).some( ( type ) => type.name === BLOCK_MARQUEE )
			? current : null;
	}, [ clientId ] );
	const { replaceBlocks } = useDispatch( editorStore );
	if ( ! block ) return null;
	return <div className="flbl_marquee__upgrade"><Button variant="secondary" onClick={ () => {
		const replacement = switchToBlockType( block, BLOCK_MARQUEE );
		if ( replacement ) replaceBlocks( [ clientId ], replacement );
	} }>{ __( 'Convert to Advanced Marquee', 'flexify-blocks-pro' ) }</Button></div>;
}

addFilter( 'flexifyBlocks.marquee.inspector', 'flexify-blocks-pro/upgrade',
	( controls, clientId ) => <>{ controls }<Upgrade clientId={ clientId } /></>
);
