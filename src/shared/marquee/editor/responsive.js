/* eslint-disable no-nested-ternary, jsdoc/require-param, jsdoc/require-param-type */
import { useSelect, useDispatch } from '@wordpress/data';
import { InspectorControls } from '@wordpress/block-editor';
import { Button, RangeControl } from '@wordpress/components';
import { createContext, useContext } from '@wordpress/element';
import { desktop, tablet, mobile } from './icons';
import { __ } from '@wordpress/i18n';
import { DEVICES } from '../constants';
import { COMMON, LENGTH_UNITS, UnitControl } from '@flexify/marquee-editor';

const DeviceContext = createContext();

const DEVICE_META = {
	desktop: {
		label: __( 'Desktop', 'flexify-blocks-pro' ),
		icon: desktop,
		editor: 'Desktop',
	},
	tablet: {
		label: __( 'Tablet', 'flexify-blocks-pro' ),
		icon: tablet,
		editor: 'Tablet',
	},
	mobile: {
		label: __( 'Mobile', 'flexify-blocks-pro' ),
		icon: mobile,
		editor: 'Mobile',
	},
};

const isSet = ( v ) => v !== undefined && v !== null && v !== '';

/**
 * Value for a device, cascading desktop -> tablet -> mobile.
 * @param values
 * @param device
 */
export function inheritedValue( values, device ) {
	const order =
		device === 'mobile'
			? [ 'mobile', 'tablet', 'desktop' ]
			: device === 'tablet'
			? [ 'tablet', 'desktop' ]
			: [ 'desktop' ];
	for ( const k of order ) {
		if ( values && isSet( values[ k ] ) ) {
			return values[ k ];
		}
	}
	return undefined;
}

/**
 * Shares the editor's own device preview (Desktop / Tablet / Mobile) so the
 * canvas, the inspector and the CSS media queries always agree.
 */
function useDevice() {
	const current = useSelect( ( select ) => {
		const editor = select( 'core/editor' );
		if ( editor && editor.getDeviceType ) {
			return editor.getDeviceType();
		}
		const post = select( 'core/edit-post' );
		if ( post && post.__experimentalGetPreviewDeviceType ) {
			return post.__experimentalGetPreviewDeviceType();
		}
		const site = select( 'core/edit-site' );
		if ( site && site.__experimentalGetPreviewDeviceType ) {
			return site.__experimentalGetPreviewDeviceType();
		}
		return 'Desktop';
	}, [] );

	const editorActions = useDispatch( 'core/editor' );
	const postActions = useDispatch( 'core/edit-post' );
	const siteActions = useDispatch( 'core/edit-site' );

	const setDevice = ( name ) => {
		const type = DEVICE_META[ name ].editor;
		if ( editorActions && editorActions.setDeviceType ) {
			editorActions.setDeviceType( type );
		} else if (
			postActions &&
			postActions.__experimentalSetPreviewDeviceType
		) {
			postActions.__experimentalSetPreviewDeviceType( type );
		} else if (
			siteActions &&
			siteActions.__experimentalSetPreviewDeviceType
		) {
			siteActions.__experimentalSetPreviewDeviceType( type );
		}
	};

	const device =
		DEVICES.find( ( d ) => DEVICE_META[ d ].editor === current ) ||
		'desktop';
	return { device, setDevice };
}

/**
 * Small icon button that cycles the current device.
 * @param root0
 * @param root0.device
 * @param root0.setDevice
 */
function DeviceButton( { device, setDevice } ) {
	const next = DEVICES[ ( DEVICES.indexOf( device ) + 1 ) % DEVICES.length ];
	return (
		<Button
			size="small"
			icon={ DEVICE_META[ device ].icon }
			label={
				DEVICE_META[ device ].label +
				' – ' +
				__( 'click to switch device', 'flexify-blocks-pro' )
			}
			onClick={ () => setDevice( next ) }
		/>
	);
}

/**
 * Wraps a control for one responsive attribute ({desktop,tablet,mobile}).
 * `children` receives { value, inherited, onChange, device }.
 * @param root0
 * @param root0.label
 * @param root0.name
 * @param root0.attributes
 * @param root0.setAttributes
 * @param root0.children
 */
export function ResponsiveField( {
	label,
	name,
	attributes,
	setAttributes,
	children,
} ) {
	const { device, setDevice } = useContext( DeviceContext );
	const values = attributes[ name ] || {};
	const own = values[ device ];
	const inherited = inheritedValue( values, device );

	const onChange = ( next ) => {
		const copy = { ...values };
		if ( isSet( next ) ) {
			copy[ device ] = next;
		} else {
			delete copy[ device ];
		}
		setAttributes( { [ name ]: copy } );
	};

	return (
		<div className="flbl_marquee_field">
			<div className="flbl_marquee_field__head">
				<span>{ label }</span>
				<DeviceButton device={ device } setDevice={ setDevice } />
			</div>
			{ children( {
				value: isSet( own ) ? own : undefined,
				inherited,
				onChange,
				device,
			} ) }
		</div>
	);
}

function DeviceFields( { children } ) {
	return (
		<DeviceContext.Provider value={ useDevice() }>
			{ children }
		</DeviceContext.Provider>
	);
}

export function ResponsiveInspector( { children } ) {
	return (
		<InspectorControls>
			<DeviceFields>{ children }</DeviceFields>
		</InspectorControls>
	);
}

export function ResponsiveLength( {
	label,
	name,
	attributes,
	setAttributes,
	units = LENGTH_UNITS,
	fallback,
} ) {
	return (
		<ResponsiveField
			label={ label }
			name={ name }
			attributes={ attributes }
			setAttributes={ setAttributes }
		>
			{ ( { value, inherited, onChange, device } ) => (
				<UnitControl
					{ ...COMMON }
					label={ label }
					hideLabelFromVision
					value={ value ?? '' }
					units={ units }
					placeholder={ String(
						inherited ?? inheritedValue( fallback, device ) ?? ''
					) }
					onChange={ ( v ) => onChange( v === '' ? undefined : v ) }
				/>
			) }
		</ResponsiveField>
	);
}

export function ResponsiveRotation( { attributes, setAttributes } ) {
	return (
		<ResponsiveField
			label={ __( 'Rotation (deg)', 'flexify-blocks-pro' ) }
			name="rotation"
			attributes={ attributes }
			setAttributes={ setAttributes }
		>
			{ ( { value, inherited, onChange } ) => (
				<RangeControl
					{ ...COMMON }
					label={ __( 'Rotation', 'flexify-blocks-pro' ) }
					hideLabelFromVision
					value={ value }
					initialPosition={ inherited ?? 0 }
					min={ -90 }
					max={ 90 }
					step={ 0.5 }
					allowReset
					onChange={ onChange }
				/>
			) }
		</ResponsiveField>
	);
}
