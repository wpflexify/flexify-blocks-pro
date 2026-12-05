# Flexify Blocks Pro

See [readme.txt](readme.txt) for release information and installation instructions. This guide covers development, packaging, and the Free extension API.

Pro 1.0.0 extends Flexify Blocks 1.2.4 and the version 1 extension API. Install the two plugin directories side by side and keep Free active. Free blocks use the **Flexify Blocks** inserter category, and premium blocks use **Flexify Blocks Pro**. Both plugins use the existing block settings dashboard. The minimum declared platform is WordPress 6.3 and PHP 7.4.

## Startup and registration

Free initializes its constants and fires `flexify_blocks/ready` with its version string and integer API version before any core module reads the block catalog. Pro subscribes at plugin file load, checks both arguments, then adds a filter to `flexify_blocks/block_registry`. WordPress installations that support the `Requires Plugins` header also enforce the Free dependency in the plugins screen. On other installations the runtime check and admin notice apply. A future breaking change to the extension contract must increment the API version.

For another premium block family, place its source under `src/blocks/<folder>/`, add a module under `app/Blocks/<Family>/Module.php`, and attach its catalog filter in `app/App.php`. Return a catalog entry with its unique settings slug, package, display metadata, and module class. Free’s existing BlockLoader invokes the module’s static `register_blocks()` at WordPress init when the entry is enabled. The module registers its own metadata from `build/blocks/`. Register child blocks with their parent family. Reuse Free’s shared dependencies when either family needs them.

## Marquee ownership

| Source folder | Serialized block name | Owner |
| --- | --- | --- |
| marquee-simple | flexify-blocks/marquee | Free |
| marquee-item | flexify-blocks/marquee-item | Free |
| marquee | flexify-blocks/advanced-marquee | Pro |
| marquee-track | flexify-blocks/marquee-track | Pro |
| marquee-play-pause | flexify-blocks/marquee-play-pause | Pro |
| marquee-previous | flexify-blocks/marquee-previous | Pro |
| marquee-next | flexify-blocks/marquee-next | Pro |

Advanced retains the standalone responsive thresholds of 767px and 1024px to preserve existing layouts.

Simple accepts Items directly. Advanced accepts Tracks, playback controls and supported layout wrappers. Tracks accept the same Free Item. The Free module registers the Item when either parent is enabled. Free owns the rail engine, clone reconciliation, animation scheduler, editor preview hook, shared controls and Sass mixins. Pro’s runtime registers the Advanced markup, controls and responsive behavior with the engine. The frontend loads the Pro adapter with the Advanced block. The editor uses its registered script handle as a dependency. Webpack writes the Free handles into the dependency manifests for `@flexify/marquee-editor` and `@flexify/marquee-engine`.

For premium inspector additions, attach a WordPress JavaScript filter at the point where the Free component renders the extension. The Marquee inspector passes the current element and client ID to `flexifyBlocks.marquee.inspector`. Return the previous element alongside the addition so multiple extensions can compose. Save compatible attributes on the existing block type and keep existing save markup valid.

### Where to work on Marquee

| Source | Responsibility |
| --- | --- |
| Free `src/blocks/marquee-simple/` and `src/blocks/marquee-item/` | Block metadata, editor and saved markup for the two Free blocks. |
| Free `src/shared/marquee/` | `editor.js` exports shared editor controls, item templates, and preview behavior. `view.js` starts the public runtime. `engine.js` manages Marquee instances, tracks, and the shared animation loop. The Sass mixins and saved playback markup live alongside these files. |
| Pro `src/blocks/marquee/` | Advanced metadata, markup, transforms, and runtime adapter. `editor/` holds inspector controls, the upgrade action, and track observation. |
| Pro `src/shared/marquee/` | Advanced configuration and reusable editor controls, navigation registration, and responsive styles. |

In the editor, the preview hook mounts the same engine used on published pages. The Advanced adapter supplies the selectors, configuration, and controls for Pro. Both variants use the same instance registry, animation scheduler, and cleanup paths.

## Content and conversions

The serialized names, attributes and save markup from standalone Marquee 4.4.2 carry over. While the standalone plugin is active it owns its registrations. Activate the integrated plugins, then deactivate the standalone plugin to switch ownership. Existing posts require no migration. A site using standalone Advanced needs Pro for continued editing and animation.

Simple can convert through its inspector or the Gutenberg transform menu. Conversion wraps its existing items in a Track and adds Play/Pause when enabled. Advanced offers the reverse transform for one direct, unmodified Track with compatible settings and an optional trailing default Play/Pause. Responsive overrides, navigation, nested wrappers, customized tracks, and other settings that fail the round-trip check keep the block Advanced. WordPress retains saved HTML and block comments when Pro is deactivated. Advanced editing and interactive behavior resume when compatible Pro is active again.

## Development and packaging

Use sibling Free and Pro development checkouts. Install each checkout’s npm dependencies. Run `npm run build` in each directory, and `composer dump-autoload --no-dev` in Pro after changing its namespace map. Pro’s build consumes Free’s dependency-extraction configuration and Sass mixins at build time. Production needs the compiled assets and PHP autoloader. Ship `flexify-blocks-pro.php`, `readme.txt`, `app/`, `vendor/`, and `build/` together inside the `flexify-blocks-pro/` plugin folder.

Run `node tests/marquee-engine.test.mjs` in Free for the shared animation regression suite. Before shipping independent updates, verify both plugin file orders, both parent toggles, a post saved by standalone, a Simple → Advanced → Simple round trip, and the behavior when Pro is deactivated. On multisite, check network activation with different block settings on two sites.

In Pro, run `php tests/compatibility.php <scenario>` for each of `missing`, `old`, `incompatible`, `supported`, and `newer`. Set `WP_CORE_DIR` when the checkout is outside a WordPress plugins directory. Run `node tests/marquee-editor.mjs` on a disposable site with both plugins active, or add `--free` with only Free active. Set `WP_TEST_URL`, `WP_TEST_USER`, `WP_TEST_PASSWORD` and `CHROME_BIN` for that test.

See [QA.md](QA.md) for the integration test results and remaining coverage limits.
