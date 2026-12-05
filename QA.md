# Marquee integration verification

The tests used disposable WordPress installations, PHP 8.2.29 and headless Google Chrome. The main test site ran WordPress 7.2-RC5. A second installation ran WordPress 6.3, and a separate two-site network exercised multisite registration and settings.

| Area | Result |
| --- | --- |
| Dependency lifecycle | Passed the missing-Free, old-Free, incompatible API, supported and newer-compatible version tests. Both plugin load orders registered the expected blocks. Forcing Pro to load alone left its features inactive. |
| Free independently | Registered Marquee and Item. The inspector omitted the upgrade control. A plain page made zero engine requests and a Simple page made one. |
| Free and Pro | Simple, Advanced and mixed pages each requested one shared engine. A plain page requested none. Mixed playback controls acted on their own root. |
| Saved content | Opened content serialized by standalone 4.4.2 with both integrated plugins and reproduced its markup. WordPress can normalize whitespace around unregistered block comments on a Free-only save. Reopening that saved content after Pro reactivation validated the nested blocks and reproduced the original canonical markup. |
| Conversions | Verified wide alignment, anchor, custom class, speed, label, nested item content and optional playback through a round trip. Vertical motion, responsive overrides and navigation prevented a lossy reverse transform. The checked-in editor contract passed on both tested WordPress versions. |
| Browser regression suites | Simple and mixed editor assertions passed 38/38. Advanced editor assertions passed 27/27. Frontend motion suites passed 32/32 for Simple and 62/62 for Advanced. Empty-state checks passed 4/4. The editor tests included editing, duplicating, saving, reopening and validating nested blocks. |
| Rendering and accessibility | Verified no-script content, keyboard controls, reduced motion, RTL motion and seam gaps, delayed script startup, media clone handling, responsive layouts from 320 to 1440 pixels, nested tracks and independent controls. Eight engine unit tests passed. |
| Multisite and coexistence | Network activated both plugins, tested different parent toggles on two sites, disabled Simple while Advanced retained Item, and disabled both parents. Also tested Pro deactivation/reactivation and handing registration from standalone to the integrated plugins. |
| Builds | Both production webpack builds completed. Free reported an asset-size warning for its existing CodeMirror chunk. |

The standalone browser fixtures were exercised against the integrated asset paths. The test harness needed to wait for the Gutenberg canvas and insertion permissions after navigation and foreground the tab under test. The nested playback test timed out intermittently during setup or preview. In its successful rerun all three tracks were moving and nested playback passed at three frontend widths.

PHP 7.4, Firefox, Safari, assistive-technology sessions and production hosting were outside this run. The WordPress 6.3 run covered registration and the conversion contract. The broader editor, frontend and multisite checks ran on 7.2-RC5.
