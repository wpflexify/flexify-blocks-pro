=== Flexify Blocks Pro ===
Contributors: wpflexify
Tags: block editor, gutenberg blocks, marquee, animation, ticker
Requires at least: 6.3
Requires PHP: 7.4
Requires Plugins: flexify-blocks
Stable tag: 1.0.0
License: GPLv3
License URI: https://opensource.org/licenses/GPL-3.0

Build responsive, multi-track marquees with native WordPress blocks and visitor playback controls.

== Description ==

Flexify Blocks Pro adds Advanced Marquee to the WordPress Block Editor. Build scrolling logo strips, announcements, and galleries from native blocks. Arrange content in one or more tracks, give each track its own motion and spacing, and preview the animation directly in the editor.

Flexify Blocks Pro is an add-on for [Flexify Blocks](https://wordpress.org/plugins/flexify-blocks/). It requires Flexify Blocks Free 1.2.4 or later with extension API 1. Keep both plugins active to use Advanced Marquee.

== Features ==

* Advanced Marquee — Build horizontal or vertical marquees with continuous looping or back-and-forth motion. Set direction, speed, spacing, and height for desktop, tablet, and mobile.
* Marquee Track — Arrange Marquee Items in separate tracks. Adjust individual track speed, direction, spacing, and tilt. Marquee Item is shared with the Free Marquee block.
* Play/Pause — Give visitors a button to pause and resume playback.
* Previous and Next — Let visitors steer the marquee toward its start or end.
* Motion settings — Control playback timing, initial delay, hover and focus behavior, and off-screen pausing. Respect the visitor's reduced-motion preference.
* Editor preview — Play and pause the marquee in the editor while arranging items and controls.
* Block conversion — Convert an existing Free Marquee to Advanced Marquee and carry over its items and compatible settings. Convert back when the layout and settings can be represented by the Free block.

== Installation ==

1. Install or update Flexify Blocks Free to version 1.2.4 or later, then activate it.
2. In WordPress, go to Plugins > Add New Plugin > Upload Plugin. Upload your Flexify Blocks Pro ZIP, select Install Now, then Activate.
3. Open Flexify Blocks > Blocks and check that Advanced Marquee is enabled.
4. Edit a post or page. In the block inserter, open the Flexify Blocks Pro category and insert Advanced Marquee.
5. Add Marquee Tracks and Marquee Items. Place Play/Pause, Previous, or Next controls inside the Advanced Marquee as needed.
6. Preview the layout at desktop, tablet, and mobile sizes before publishing.

== Frequently Asked Questions ==

= Why is Advanced Marquee locked in the Blocks Manager? =
Activate a compatible version of Flexify Blocks Pro alongside Flexify Blocks Free. The card keeps its Pro badge and the toggle becomes available.

= How do I convert an existing Free Marquee? =
Select the Marquee block and choose Convert to Advanced Marquee in its settings sidebar. You can also use Gutenberg's block transform menu.

= When can I convert an Advanced Marquee back to Free Marquee? =
The reverse transform is available for compatible layouts with one direct, unmodified track and optional standard playback. Layouts with vertical motion, responsive overrides, navigation controls, or settings that would be lost stay Advanced.

= Can I migrate from the standalone Flexify Advanced Marquee plugin? =
Activate current versions of Flexify Blocks Free and Pro, then deactivate the standalone Flexify Advanced Marquee plugin. The integrated plugins recognize existing content saved by standalone version 4.4.2.

= What happens to published content if I deactivate Pro? =
WordPress retains the saved block content. Advanced Marquee editing and interactive playback resume when compatible Pro is active again.

== Changelog ==

= 1.0.0 =
* Initial release of Flexify Blocks Pro.
* Added Advanced Marquee, Marquee Track, Play/Pause, Previous, and Next.
* Added the Flexify Blocks Pro inserter category and integrated Advanced Marquee into the existing Blocks Manager.
* Added Free-to-Pro conversion and reverse conversion for compatible layouts.
