import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	BlockControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToolbarGroup,
	ToolbarButton,
	SelectControl,
	RangeControl,
	ToggleControl,
	TextControl,
	Button,
} from '@wordpress/components';
import { plus } from '@flexify/marquee-editor';
import { createItem } from '@flexify/marquee-editor';
import { useSelect, useDispatch } from '@wordpress/data';
import { DuplicateButton } from '@flexify/marquee-editor';
import { BLOCK_ITEM, BLOCK_MARQUEE } from '../../shared/marquee/constants';
import {
	buildTrackClasses,
	buildTrackConfig,
	buildTrackStyle,
} from '../../shared/marquee/config';
import {
	ResponsiveField,
	ResponsiveInspector,
	ResponsiveLength,
	ResponsiveRotation,
	inheritedValue,
} from '../../shared/marquee/editor/responsive';
import { COMMON, GAP_UNITS } from '@flexify/marquee-editor';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const a = attributes;

	const parent = useSelect(
		( select ) => {
			const store = select( blockEditorStore );
			const [ rootId ] = store.getBlockParentsByBlockName(
				clientId,
				BLOCK_MARQUEE,
				true
			);
			const pa = rootId ? store.getBlockAttributes( rootId ) : null;
			return {
				itemCount: store.getBlockCount( clientId ),
				canAddItem: store.canInsertBlockType( BLOCK_ITEM, clientId ),
				vertical:
					!! pa &&
					( pa.direction?.desktop === 'up' ||
						pa.direction?.desktop === 'down' ),
				speedMode: pa?.speedMode || 'speed',
				speed: pa?.speed,
				duration: pa?.duration,
				gap: pa?.gap,
			};
		},
		[ clientId ]
	);

	const { insertBlock } = useDispatch( blockEditorStore );

	const blockProps = useBlockProps( {
		className: buildTrackClasses( a ).join( ' ' ),
		style: buildTrackStyle( a ),
		'data-flbl-track': JSON.stringify( buildTrackConfig( a ) ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'flbl_advanced_marquee__set' },
		{
			allowedBlocks: [ BLOCK_ITEM ],
			orientation: parent.vertical ? 'vertical' : 'horizontal',
			// Keep the toolbar control outside the repeating strip.
			renderAppender: false,
		}
	);

	const tilt = ( deg ) =>
		setAttributes( {
			rotation: { ...( a.rotation || {} ), desktop: deg },
			bleed: { ...( a.bleed || {} ), desktop: a.bleed?.desktop || '6%' },
		} );

	const durationMode = parent.speedMode === 'duration';

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						icon={ plus }
						label={ __( 'Add item', 'flexify-blocks-pro' ) }
						disabled={ ! parent.canAddItem }
						onClick={ () =>
							insertBlock(
								createItem( parent.itemCount + 1 ),
								undefined,
								clientId,
								true
							)
						}
					/>
					<DuplicateButton
						clientId={ clientId }
						label={ __( 'Duplicate Track', 'flexify-blocks-pro' ) }
					/>
				</ToolbarGroup>
			</BlockControls>
			<ResponsiveInspector>
				<PanelBody
					title={ __( 'Track settings', 'flexify-blocks-pro' ) }
					initialOpen
				>
					<SelectControl
						{ ...COMMON }
						label={ __( 'Direction', 'flexify-blocks-pro' ) }
						value={ a.directionMode }
						options={ [
							{
								value: 'auto',
								label: __(
									'Automatic (alternate per track)',
									'flexify-blocks-pro'
								),
							},
							{
								value: 'same',
								label: __(
									'Same as marquee',
									'flexify-blocks-pro'
								),
							},
							{
								value: 'opposite',
								label: __(
									'Opposite of marquee',
									'flexify-blocks-pro'
								),
							},
						] }
						onChange={ ( v ) =>
							setAttributes( { directionMode: v } )
						}
					/>

					<ResponsiveField
						label={
							durationMode
								? __( 'Loop duration (s)', 'flexify-blocks-pro' )
								: __( 'Speed (px/s)', 'flexify-blocks-pro' )
						}
						name={ durationMode ? 'duration' : 'speed' }
						attributes={ a }
						setAttributes={ setAttributes }
					>
						{ ( { value, inherited, onChange, device } ) => (
							<RangeControl
								{ ...COMMON }
								label={ __( 'Override', 'flexify-blocks-pro' ) }
								hideLabelFromVision
								value={ value }
								initialPosition={
									inherited ??
									inheritedValue(
										durationMode
											? parent.duration
											: parent.speed,
										device
									)
								}
								min={ durationMode ? 1 : 5 }
								max={ durationMode ? 180 : 600 }
								allowReset
								onChange={ onChange }
								help={ __(
									'Leave empty to use the marquee value.',
									'flexify-blocks-pro'
								) }
							/>
						) }
					</ResponsiveField>

					<ResponsiveLength
						label={ __( 'Item gap', 'flexify-blocks-pro' ) }
						name="gap"
						attributes={ a }
						setAttributes={ setAttributes }
						units={ GAP_UNITS }
						fallback={ parent.gap }
					/>

					<SelectControl
						{ ...COMMON }
						label={ __( 'Pause on hover', 'flexify-blocks-pro' ) }
						value={ a.hoverPause }
						options={ [
							{
								value: 'inherit',
								label: __(
									'Same as marquee',
									'flexify-blocks-pro'
								),
							},
							{
								value: 'on',
								label: __( 'Always', 'flexify-blocks-pro' ),
							},
							{
								value: 'off',
								label: __( 'Never', 'flexify-blocks-pro' ),
							},
						] }
						onChange={ ( v ) => setAttributes( { hoverPause: v } ) }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Rotation & Overlap', 'flexify-blocks-pro' ) }
					initialOpen={ false }
				>
					<p className="flbl_advanced_marquee-panel__hint">
						{ __(
							'Tilt this track so it crosses its neighbours. Set the marquee to Stack tracks for a shared centre, or use Overlap to pull this track over the previous one.',
							'flexify-blocks-pro'
						) }
					</p>
					<div
						style={ { display: 'flex', gap: 8, marginBottom: 16 } }
					>
						<Button
							variant="secondary"
							onClick={ () => tilt( -3 ) }
						>
							{ __( 'Tilt −3°', 'flexify-blocks-pro' ) }
						</Button>
						<Button variant="secondary" onClick={ () => tilt( 3 ) }>
							{ __( 'Tilt +3°', 'flexify-blocks-pro' ) }
						</Button>
					</div>
					<ResponsiveRotation
						attributes={ a }
						setAttributes={ setAttributes }
					/>
					<SelectControl
						{ ...COMMON }
						label={ __( 'Rotate around', 'flexify-blocks-pro' ) }
						value={ a.rotateOrigin }
						options={ [
							{
								value: 'center',
								label: __( 'Center', 'flexify-blocks-pro' ),
							},
							{
								value: 'left',
								label: __( 'Left edge', 'flexify-blocks-pro' ),
							},
							{
								value: 'right',
								label: __( 'Right edge', 'flexify-blocks-pro' ),
							},
							{
								value: 'top',
								label: __( 'Top edge', 'flexify-blocks-pro' ),
							},
							{
								value: 'bottom',
								label: __( 'Bottom edge', 'flexify-blocks-pro' ),
							},
						] }
						onChange={ ( v ) =>
							setAttributes( { rotateOrigin: v } )
						}
					/>
					<ToggleControl
						{ ...COMMON }
						label={ __( 'Keep items upright', 'flexify-blocks-pro' ) }
						checked={ a.itemsUpright }
						onChange={ ( v ) =>
							setAttributes( { itemsUpright: v } )
						}
					/>
					{ [
						[
							'bleed',
							__( 'Bleed (extend past edges)', 'flexify-blocks-pro' ),
						],
						[
							'overlap',
							__(
								'Overlap (pull over previous track)',
								'flexify-blocks-pro'
							),
						],
						[
							'offset',
							__(
								'Offset (shift across the track)',
								'flexify-blocks-pro'
							),
						],
					].map( ( [ name, label ] ) => (
						<ResponsiveLength
							key={ name }
							label={ label }
							name={ name }
							attributes={ a }
							setAttributes={ setAttributes }
						/>
					) ) }
					<TextControl
						{ ...COMMON }
						type="number"
						label={ __(
							'Stacking order (z-index)',
							'flexify-blocks-pro'
						) }
						help={ __(
							'Higher numbers sit on top of lower ones.',
							'flexify-blocks-pro'
						) }
						value={ a.zIndex }
						onChange={ ( v ) => setAttributes( { zIndex: v } ) }
					/>
				</PanelBody>
			</ResponsiveInspector>
			<div { ...blockProps }>
				<div className="flbl_advanced_marquee__rail">
					<div { ...innerBlocksProps } />
				</div>
			</div>
		</>
	);
}
