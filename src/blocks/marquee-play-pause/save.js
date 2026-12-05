import { useBlockProps } from '@wordpress/block-editor';

export default function save() {
	return (
		<button
			{ ...useBlockProps.save( {
				className: 'flbl_advanced_marquee__toggle',
			} ) }
			type="button"
			aria-label="Pause marquee"
			data-label-pause="Pause marquee"
			data-label-play="Play marquee"
		/>
	);
}
