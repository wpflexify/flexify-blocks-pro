// Run on a disposable WordPress site. Opening the editor creates an auto-draft.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const { WP_TEST_URL: base, WP_TEST_USER: user, WP_TEST_PASSWORD: password, CHROME_BIN: executablePath } = process.env;
if ( ! base || ! user || ! password || ! executablePath ) {
	throw new Error( 'Set WP_TEST_URL, WP_TEST_USER, WP_TEST_PASSWORD and CHROME_BIN.' );
}
const pro = ! process.argv.includes( '--free' );
const browser = await puppeteer.launch( { executablePath, headless: true } );
try {
	const page = await browser.newPage();
	await page.goto( new URL( 'wp-login.php', base ).href );
	await page.type( '#user_login', user );
	await page.type( '#user_pass', password );
	await Promise.all( [ page.waitForNavigation(), page.click( '#wp-submit' ) ] );
	await page.goto( new URL( 'wp-admin/post-new.php', base ).href );
	await page.waitForSelector( 'iframe[name="editor-canvas"]' );
	const checks = await page.evaluate( ( expectPro ) => {
		const { createBlock, getBlockType, parse, serialize, switchToBlockType } = wp.blocks;
		const simpleName = 'flexify-blocks/marquee';
		const advancedName = 'flexify-blocks/advanced-marquee';
		const item = createBlock( 'flexify-blocks/marquee-item', { className: 'customer-item' },
			[ createBlock( 'core/paragraph', { content: 'Customer content' } ) ] );
		const simple = createBlock( simpleName, { align: 'full', anchor: 'logos', speed: 104, className: 'brand' }, [ item ] );
		const result = {
			freeRegistered: !! getBlockType( simpleName ),
			proRegistration: !! getBlockType( advancedName ) === expectPro,
			sharedItemValid: parse( serialize( item ) )[ 0 ].isValid,
		};
		if ( ! expectPro ) {
			result.noUpgrade = ! wp.hooks.hasFilter( 'flexifyBlocks.marquee.inspector', 'flexify-blocks-pro/upgrade' );
			return result;
		}
		const [ advanced ] = switchToBlockType( simple, advancedName );
		const reverse = ( block ) => switchToBlockType( block, simpleName );
		result.preservesContent = serialize( reverse( advanced ) ) === serialize( simple );
		result.wrapsItems = advanced.innerBlocks[ 0 ].innerBlocks[ 0 ].clientId === item.clientId;
		result.protectsVertical = ! reverse( createBlock( advancedName, { direction: { desktop: 'up' } }, advanced.innerBlocks ) );
		result.protectsResponsive = ! reverse( createBlock( advancedName, { speed: { desktop: 60, mobile: 32 } }, advanced.innerBlocks ) );
		result.protectsNavigation = ! reverse( createBlock( advancedName, {}, [ ...advanced.innerBlocks, createBlock( 'flexify-blocks/marquee-next' ) ] ) );
		const [ withoutButton ] = switchToBlockType( createBlock( simpleName, { showPauseButton: false }, [ item ] ), advancedName );
		result.optionalPlayback = withoutButton.innerBlocks.length === 1 && ! reverse( withoutButton )[ 0 ].attributes.showPauseButton;
		return result;
	}, pro );
	for ( const [ name, passed ] of Object.entries( checks ) ) {
		assert.ok( passed, name );
		console.log( 'PASS', name );
	}
} finally {
	await browser.close();
}
