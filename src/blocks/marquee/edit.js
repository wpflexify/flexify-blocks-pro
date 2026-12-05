import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	BlockControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { ToolbarGroup, ToolbarButton } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { useEffect, useMemo } from '@wordpress/element';
import { play, pause, plus } from '@flexify/marquee-editor';
import {
	BLOCK_MARQUEE,
	BLOCK_TRACK,
	BLOCK_PLAY_PAUSE,
} from '../../shared/marquee/constants';
import {
	buildConfig,
	buildRootClasses,
	buildRootStyle,
	axisProps,
} from '../../shared/marquee/config';
import { useMarqueePreview } from '@flexify/marquee-editor';
import { createTrack, advancedTemplate } from '../../shared/marquee/editor/templates';
import Inspector from './editor/inspector';
import observeTracks from './editor/observe-tracks';
import metadata from './block.json';

const { allowedBlocks } = metadata;

function describeChildren( blocks ) {
	let trackCount = 0;
	let hasPlayback = false;
	const visit = ( block ) => {
		if ( block.name === BLOCK_MARQUEE ) {
			return;
		}
		if ( block.name === BLOCK_TRACK ) {
			trackCount++;
		} else if ( block.name === BLOCK_PLAY_PAUSE ) {
			hasPlayback = true;
		}
		block.innerBlocks.forEach( visit );
	};
	blocks.forEach( visit );
	return { trackCount, hasPlayback };
}

export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		trackCount,
		stackRow,
		hasPlayback,
		canAddPlayback,
		hasSelection,
		selectedId,
	} = useSelect(
		( select ) => {
			const store = select( blockEditorStore );
			const selectedInside =
				store.isBlockSelected( clientId ) ||
				store.hasSelectedInnerBlock( clientId, true );
			const children = store.getBlocks( clientId );
			const summary = describeChildren( children );
			const firstTrack = children.findIndex(
				( block ) => block.name === BLOCK_TRACK
			);
			return {
				...summary,
				stackRow: firstTrack > 0 ? firstTrack + 1 : 1,
				canAddPlayback:
					! summary.hasPlayback &&
					store.canInsertBlockType( BLOCK_PLAY_PAUSE, clientId ),
				hasSelection: selectedInside,
				selectedId: selectedInside
					? store.getSelectedBlockClientId()
					: null,
			};
		},
		[ clientId ]
	);
	const { insertBlock } = useDispatch( blockEditorStore );

	const addTrack = () =>
		insertBlock( createTrack(), undefined, clientId, true );

	useEffect( () => {
		const savedRow = attributes.trackLayout === 'stack' ? stackRow : 1;
		if ( attributes.stackRow !== savedRow ) {
			setAttributes( { stackRow: savedRow } );
		}
	}, [
		attributes.stackRow,
		attributes.trackLayout,
		stackRow,
		setAttributes,
	] );

	const configJson = useMemo(
		() => JSON.stringify( buildConfig( attributes ) ),
		[ attributes ]
	);
	const template = useMemo( advancedTemplate, [] );
	const { rootRef, playing, canPlay, playbackLabel, togglePlayback } =
		useMarqueePreview( {
			clientId,
			configJson,
			hasSelection,
			selectedId,
			childCount: trackCount,
			observeStructure: observeTracks,
		} );

	const blockProps = useBlockProps( {
		ref: rootRef,
		onClickCapture: ( event ) => {
			const toggle = event.target.closest(
				'.flbl_advanced_marquee__toggle'
			);
			if (
				toggle &&
				toggle.closest( '[data-flbl-advanced-marquee]' ) ===
					event.currentTarget
			) {
				togglePlayback();
			}
		},
		className: [
			...buildRootClasses( attributes ),
			'flbl_advanced_marquee--editor',
			playing ? 'is-playing' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
		style: buildRootStyle( attributes ),
		'data-flbl-advanced-marquee': configJson,
		...axisProps( attributes ),
		'data-flbl-gpu': attributes.optimize === false ? 'false' : 'true',
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: 'flbl_advanced_marquee__tracks',
			style:
				stackRow > 1
					? { '--flbl-stack-row': String( stackRow ) }
					: undefined,
		},
		{
			allowedBlocks,
			template,
			templateLock: false,
			orientation: 'vertical',
			renderAppender: false,
		}
	);

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						icon={ playing ? pause : play }
						label={ playbackLabel }
						isPressed={ playing }
						disabled={ ! canPlay }
						onClick={ togglePlayback }
					/>
					<ToolbarButton
						icon={ plus }
						label={ __( 'Add track', 'flexify-blocks-pro' ) }
						onClick={ addTrack }
					/>
					{ ! hasPlayback && canAddPlayback && (
						<ToolbarButton
							icon={ pause }
							label={ __( 'Add Play / Pause', 'flexify-blocks-pro' ) }
							onClick={ () =>
								insertBlock(
									createBlock( BLOCK_PLAY_PAUSE ),
									undefined,
									clientId,
									true
								)
							}
						/>
					) }
				</ToolbarGroup>
			</BlockControls>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
				clientId={ clientId }
				addTrack={ addTrack }
				trackCount={ trackCount }
			/>
			<div { ...blockProps }>
				<div className="flbl_advanced_marquee__frame">
					<div className="flbl_advanced_marquee__viewport">
						<div { ...innerBlocksProps } />
					</div>
				</div>
			</div>
		</>
	);
}
