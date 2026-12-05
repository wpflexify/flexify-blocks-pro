import { __ } from '@wordpress/i18n';
import { store as blockEditorStore } from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	RangeControl,
	Button,
	BaseControl,
	TextControl,
} from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { BLOCK_TRACK } from '../../../shared/marquee/constants';
import {
	ResponsiveField,
	ResponsiveInspector,
	ResponsiveLength,
	ResponsiveRotation,
} from '../../../shared/marquee/editor/responsive';
import {
	ToggleGroupControl,
	ToggleGroupControlOption,
	COMMON,
	GAP_UNITS,
} from '@flexify/marquee-editor';

const DIRECTION_OPTIONS = [
	{ value: 'left', label: __( 'Right to left (←)', 'flexify-blocks-pro' ) },
	{ value: 'right', label: __( 'Left to right (→)', 'flexify-blocks-pro' ) },
	{ value: 'up', label: __( 'Bottom to top (↑)', 'flexify-blocks-pro' ) },
	{ value: 'down', label: __( 'Top to bottom (↓)', 'flexify-blocks-pro' ) },
];

const ALIGN_OPTIONS = [
	{ value: 'start', label: __( 'Start', 'flexify-blocks-pro' ) },
	{ value: 'center', label: __( 'Center', 'flexify-blocks-pro' ) },
	{ value: 'end', label: __( 'End', 'flexify-blocks-pro' ) },
	{ value: 'stretch', label: __( 'Stretch', 'flexify-blocks-pro' ) },
];

export default function Inspector( {
	attributes,
	setAttributes,
	clientId,
	addTrack,
	trackCount,
} ) {
	const a = attributes;
	const set = setAttributes;
	const durationMode = a.speedMode === 'duration';
	const trackIds = useSelect(
		( select ) => {
			const editor = select( blockEditorStore );
			return editor
				.getBlockOrder( clientId )
				.filter( ( id ) => editor.getBlockName( id ) === BLOCK_TRACK );
		},
		[ clientId ]
	);
	const { updateBlockAttributes } = useDispatch( blockEditorStore );

	// Two tracks tilted in opposite directions that share one centre.
	const crossTracks = () => {
		set( { trackLayout: 'stack' } );
		[ -3, 3 ].forEach( ( deg, i ) => {
			if ( trackIds[ i ] ) {
				updateBlockAttributes( trackIds[ i ], {
					rotation: { desktop: deg },
					bleed: { desktop: '6%' },
					zIndex: String( i + 1 ),
				} );
			}
		} );
	};

	const applyTilt = ( deg ) =>
		set( {
			rotation: { ...( a.rotation || {} ), desktop: deg },
			bleed: { ...( a.bleed || {} ), desktop: a.bleed?.desktop || '6%' },
			clipSideways: true,
		} );

	return (
		<ResponsiveInspector>
			{ /* ------------------------------ General ------------------------------ */ }
			<PanelBody title={ __( 'General', 'flexify-blocks-pro' ) } initialOpen>
				<ResponsiveField
					label={ __( 'Direction', 'flexify-blocks-pro' ) }
					name="direction"
					attributes={ a }
					setAttributes={ set }
				>
					{ ( { value, onChange, device: d } ) => (
						<SelectControl
							{ ...COMMON }
							label={ __( 'Direction', 'flexify-blocks-pro' ) }
							hideLabelFromVision
							value={ value ?? '' }
							options={
								d === 'desktop'
									? DIRECTION_OPTIONS
									: [
											{
												value: '',
												label: __(
													'Inherit',
													'flexify-blocks-pro'
												),
											},
											...DIRECTION_OPTIONS,
									  ]
							}
							onChange={ ( v ) => onChange( v || undefined ) }
						/>
					) }
				</ResponsiveField>

				<ToggleGroupControl
					{ ...COMMON }
					isBlock
					label={ __( 'Speed is set by', 'flexify-blocks-pro' ) }
					value={ a.speedMode }
					onChange={ ( v ) => set( { speedMode: v } ) }
				>
					<ToggleGroupControlOption
						value="speed"
						label={ __( 'Speed', 'flexify-blocks-pro' ) }
					/>
					<ToggleGroupControlOption
						value="duration"
						label={ __( 'Duration', 'flexify-blocks-pro' ) }
					/>
				</ToggleGroupControl>

				<ResponsiveField
					label={
						durationMode
							? __( 'Loop duration (s)', 'flexify-blocks-pro' )
							: __( 'Speed (px/s)', 'flexify-blocks-pro' )
					}
					name={ durationMode ? 'duration' : 'speed' }
					attributes={ a }
					setAttributes={ set }
				>
					{ ( { value, inherited, onChange } ) => (
						<RangeControl
							{ ...COMMON }
							label={
								durationMode
									? __( 'Loop duration', 'flexify-blocks-pro' )
									: __( 'Speed', 'flexify-blocks-pro' )
							}
							hideLabelFromVision
							value={ value }
							initialPosition={ inherited }
							min={ durationMode ? 1 : 5 }
							max={ durationMode ? 180 : 600 }
							allowReset
							onChange={ onChange }
							help={
								durationMode
									? __(
											'Seconds for one full pass of the content.',
											'flexify-blocks-pro'
									  )
									: undefined
							}
						/>
					) }
				</ResponsiveField>

				<ResponsiveLength
					label={ __( 'Item gap', 'flexify-blocks-pro' ) }
					name="gap"
					attributes={ a }
					setAttributes={ set }
					units={ GAP_UNITS }
				/>

				<ToggleControl
					{ ...COMMON }
					label={ __( 'Pause on hover', 'flexify-blocks-pro' ) }
					checked={ a.pauseOnHover }
					onChange={ ( v ) => set( { pauseOnHover: v } ) }
				/>
				{ a.pauseOnHover && (
					<>
						<SelectControl
							{ ...COMMON }
							label={ __( 'On hover', 'flexify-blocks-pro' ) }
							value={ a.hoverBehavior }
							options={ [
								{
									value: 'pause',
									label: __( 'Pause', 'flexify-blocks-pro' ),
								},
								{
									value: 'slow',
									label: __( 'Slow down', 'flexify-blocks-pro' ),
								},
								{
									value: 'reverse',
									label: __(
										'Reverse direction',
										'flexify-blocks-pro'
									),
								},
							] }
							onChange={ ( v ) => set( { hoverBehavior: v } ) }
						/>
						{ a.hoverBehavior === 'slow' && (
							<RangeControl
								{ ...COMMON }
								label={ __(
									'Speed while hovering (%)',
									'flexify-blocks-pro'
								) }
								value={ a.hoverSlow }
								min={ 5 }
								max={ 90 }
								onChange={ ( v ) => set( { hoverSlow: v } ) }
							/>
						) }
						{ trackCount > 1 && (
							<SelectControl
								{ ...COMMON }
								label={ __(
									'Hover affects',
									'flexify-blocks-pro'
								) }
								value={ a.hoverScope }
								options={ [
									{
										value: 'track',
										label: __(
											'Only the hovered track',
											'flexify-blocks-pro'
										),
									},
									{
										value: 'all',
										label: __(
											'All tracks',
											'flexify-blocks-pro'
										),
									},
								] }
								onChange={ ( v ) => set( { hoverScope: v } ) }
							/>
						) }
						<ToggleControl
							{ ...COMMON }
							label={ __(
								'Smooth start / stop',
								'flexify-blocks-pro'
							) }
							checked={ a.smoothHover }
							onChange={ ( v ) => set( { smoothHover: v } ) }
						/>
					</>
				) }
			</PanelBody>

			{ /* ------------------------------ Layout ------------------------------- */ }
			<PanelBody
				title={ __( 'Layout', 'flexify-blocks-pro' ) }
				initialOpen={ false }
			>
				<BaseControl
					id="flbl-tracks"
					label={ __( 'Tracks', 'flexify-blocks-pro' ) }
					help={ __(
						'A track is one independent row (or column). Most marquees need only one.',
						'flexify-blocks-pro'
					) }
					__nextHasNoMarginBottom
				>
					<div>
						<Button variant="secondary" onClick={ addTrack }>
							{ __( 'Add track', 'flexify-blocks-pro' ) }
						</Button>
						<span style={ { marginLeft: 8, fontSize: 12 } }>
							{ trackCount }
						</span>
					</div>
				</BaseControl>
				{ trackCount > 1 && (
					<>
						<ToggleControl
							{ ...COMMON }
							label={ __(
								'Alternate direction per track',
								'flexify-blocks-pro'
							) }
							checked={ a.alternateRows }
							onChange={ ( v ) => set( { alternateRows: v } ) }
						/>
						<SelectControl
							{ ...COMMON }
							label={ __( 'Track layout', 'flexify-blocks-pro' ) }
							value={ a.trackLayout }
							options={ [
								{
									value: 'flow',
									label: __(
										'Flow (one after another)',
										'flexify-blocks-pro'
									),
								},
								{
									value: 'stack',
									label: __(
										'Stack (all share one box, to cross)',
										'flexify-blocks-pro'
									),
								},
							] }
							help={ __(
								'Stack puts every track in the same place; tilt them (Track settings › Rotation & Overlap) to make them cross.',
								'flexify-blocks-pro'
							) }
							onChange={ ( v ) => set( { trackLayout: v } ) }
						/>
						<Button variant="secondary" onClick={ crossTracks }>
							{ __(
								'Cross the first two tracks',
								'flexify-blocks-pro'
							) }
						</Button>
						<ResponsiveLength
							label={ __( 'Track spacing', 'flexify-blocks-pro' ) }
							name="trackGap"
							attributes={ a }
							setAttributes={ set }
						/>
					</>
				) }

				<hr />
				<ResponsiveLength
					label={ __( 'Width', 'flexify-blocks-pro' ) }
					name="width"
					attributes={ a }
					setAttributes={ set }
				/>
				<ResponsiveLength
					label={ __( 'Height', 'flexify-blocks-pro' ) }
					name="height"
					attributes={ a }
					setAttributes={ set }
				/>
				<ResponsiveLength
					label={ __( 'Min height', 'flexify-blocks-pro' ) }
					name="minHeight"
					attributes={ a }
					setAttributes={ set }
				/>
				<ResponsiveLength
					label={ __( 'Max height', 'flexify-blocks-pro' ) }
					name="maxHeight"
					attributes={ a }
					setAttributes={ set }
				/>
				<SelectControl
					{ ...COMMON }
					label={ __( 'Horizontal alignment', 'flexify-blocks-pro' ) }
					value={ a.alignX }
					options={ ALIGN_OPTIONS }
					onChange={ ( v ) => set( { alignX: v } ) }
				/>
				<SelectControl
					{ ...COMMON }
					label={ __( 'Vertical alignment', 'flexify-blocks-pro' ) }
					value={ a.alignY }
					options={ ALIGN_OPTIONS }
					onChange={ ( v ) => set( { alignY: v } ) }
				/>
				<SelectControl
					{ ...COMMON }
					label={ __( 'Overflow', 'flexify-blocks-pro' ) }
					value={ a.overflow }
					options={ [
						{
							value: 'hidden',
							label: __( 'Clip everything', 'flexify-blocks-pro' ),
						},
						{
							value: 'cross',
							label: __(
								'Clip travel axis only (allow shadows / scale)',
								'flexify-blocks-pro'
							),
						},
					] }
					onChange={ ( v ) => set( { overflow: v } ) }
				/>
			</PanelBody>

			{ /* ------------------------ Rotation & Overlap ------------------------ */ }
			<PanelBody
				title={ __( 'Rotation & Overlap', 'flexify-blocks-pro' ) }
				initialOpen={ false }
			>
				<p className="flbl_advanced_marquee-panel__hint">
					{ __(
						'For a crossing band: add two marquees, tilt them in opposite directions, then pull the second one up by its own height so both share a centre.',
						'flexify-blocks-pro'
					) }
				</p>
				<div style={ { display: 'flex', gap: 8, marginBottom: 16 } }>
					<Button
						variant="secondary"
						onClick={ () => applyTilt( -3 ) }
					>
						{ __( 'Tilt −3°', 'flexify-blocks-pro' ) }
					</Button>
					<Button
						variant="secondary"
						onClick={ () => applyTilt( 3 ) }
					>
						{ __( 'Tilt +3°', 'flexify-blocks-pro' ) }
					</Button>
				</div>
				<ResponsiveRotation attributes={ a } setAttributes={ set } />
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
					onChange={ ( v ) => set( { rotateOrigin: v } ) }
				/>
				<ToggleControl
					{ ...COMMON }
					label={ __( 'Keep items upright', 'flexify-blocks-pro' ) }
					help={ __(
						'Counter-rotates every item so content stays level while the band is tilted.',
						'flexify-blocks-pro'
					) }
					checked={ a.itemsUpright }
					onChange={ ( v ) => set( { itemsUpright: v } ) }
				/>
				<ResponsiveLength
					label={ __(
						'Bleed (extend past edges)',
						'flexify-blocks-pro'
					) }
					name="bleed"
					attributes={ a }
					setAttributes={ set }
				/>
				<ResponsiveLength
					label={ __(
						'Overlap (pull up over previous)',
						'flexify-blocks-pro'
					) }
					name="overlap"
					attributes={ a }
					setAttributes={ set }
				/>
				<TextControl
					{ ...COMMON }
					type="number"
					label={ __( 'Stacking order (z-index)', 'flexify-blocks-pro' ) }
					help={ __(
						'Higher numbers sit on top. Give the second band of a cross a higher value.',
						'flexify-blocks-pro'
					) }
					value={ a.zIndex }
					onChange={ ( v ) => set( { zIndex: v } ) }
				/>
				<ToggleControl
					{ ...COMMON }
					label={ __( 'Clip sideways overflow', 'flexify-blocks-pro' ) }
					help={ __(
						'Prevents tilted or bleeding bands from adding a horizontal page scrollbar.',
						'flexify-blocks-pro'
					) }
					checked={ a.clipSideways }
					onChange={ ( v ) => set( { clipSideways: v } ) }
				/>
			</PanelBody>

			{ /* ------------------------------ Advanced ----------------------------- */ }
			<PanelBody
				title={ __( 'Advanced', 'flexify-blocks-pro' ) }
				initialOpen={ false }
			>
				<SelectControl
					{ ...COMMON }
					label={ __( 'Movement', 'flexify-blocks-pro' ) }
					value={ a.moveMode }
					options={ [
						{
							value: 'continuous',
							label: __( 'Continuous loop', 'flexify-blocks-pro' ),
						},
						{
							value: 'alternate',
							label: __(
								'Alternate (back and forth)',
								'flexify-blocks-pro'
							),
						},
					] }
					help={
						a.moveMode === 'alternate'
							? __(
									'Travels from the first to the last item and back. Nothing moves when all items already fit.',
									'flexify-blocks-pro'
							  )
							: undefined
					}
					onChange={ ( v ) => set( { moveMode: v } ) }
				/>
				<SelectControl
					{ ...COMMON }
					label={ __( 'Timing function', 'flexify-blocks-pro' ) }
					value={ a.timing }
					options={ [
						{
							value: 'linear',
							label: __(
								'Linear (constant speed)',
								'flexify-blocks-pro'
							),
						},
						{
							value: 'ease-in',
							label: __( 'Ease in', 'flexify-blocks-pro' ),
						},
						{
							value: 'ease-out',
							label: __( 'Ease out', 'flexify-blocks-pro' ),
						},
						{
							value: 'ease-in-out',
							label: __( 'Ease in-out', 'flexify-blocks-pro' ),
						},
					] }
					help={
						a.timing !== 'linear'
							? __(
									'Easing is applied to every loop, so speed pulses. Keep Linear for a steady marquee.',
									'flexify-blocks-pro'
							  )
							: undefined
					}
					onChange={ ( v ) => set( { timing: v } ) }
				/>
				<RangeControl
					{ ...COMMON }
					label={ __( 'Start delay (s)', 'flexify-blocks-pro' ) }
					value={ a.startDelay }
					min={ 0 }
					max={ 10 }
					step={ 0.5 }
					onChange={ ( v ) => set( { startDelay: v ?? 0 } ) }
				/>
				<ToggleControl
					{ ...COMMON }
					label={ __(
						'Pause while focused (keyboard)',
						'flexify-blocks-pro'
					) }
					checked={ a.pauseOnFocus }
					onChange={ ( v ) => set( { pauseOnFocus: v } ) }
				/>
				<ToggleControl
					{ ...COMMON }
					label={ __( 'Pause when out of view', 'flexify-blocks-pro' ) }
					checked={ a.pauseOutOfView }
					onChange={ ( v ) => set( { pauseOutOfView: v } ) }
				/>
				<ToggleControl
					{ ...COMMON }
					label={ __(
						'GPU optimisation (will-change)',
						'flexify-blocks-pro'
					) }
					checked={ a.optimize }
					onChange={ ( v ) => set( { optimize: v } ) }
				/>
				<ToggleControl
					{ ...COMMON }
					label={ __(
						'Respect reduced-motion setting',
						'flexify-blocks-pro'
					) }
					checked={ a.respectReducedMotion }
					onChange={ ( v ) => set( { respectReducedMotion: v } ) }
					help={ __(
						'Visitors who ask for reduced motion see all items, static.',
						'flexify-blocks-pro'
					) }
				/>
				<TextControl
					{ ...COMMON }
					label={ __( 'Accessible label', 'flexify-blocks-pro' ) }
					value={ a.ariaLabel }
					onChange={ ( v ) => set( { ariaLabel: v } ) }
				/>
			</PanelBody>
		</ResponsiveInspector>
	);
}
