# Playable homepage rooms

Run `npm run dev` and open `/` to see the rooms in the homepage opening panel. The same playable scene remains available at `/preview/rooms` for isolated development; that preview route returns **404 in production**, has `noindex, nofollow`, is disallowed in robots.txt, and is absent from the sitemap.

The homepage begins with the approved rooms. `FirstPanel` fills the visible browser viewport and scrolls upward over one continuous pinned content layer: Projects, Blog and contact/footer. After one viewport of scrolling, the content continues normally. CSS sizes the opening, negative overlap and equal spacer together, including before hydration. No JavaScript scroll interception or measured-height state drives the reveal. Reduced motion uses ordinary document flow. Space Invaders is temporarily unmounted; its implementation is retained. The overlaid navigation retains a reveal-aware Projects link and the humans/machines toggle. The standalone preview keeps its existing controls and layout.

Homepage spacing uses an 8px rhythm with 16/24/32px responsive outer margins, a 1200px content limit, 24px heading-to-content gaps and 48/64px section separation. Section and contact heights follow their contents. The embedded canvas fills the viewport edge to edge, with compact navigation and controls overlaid inside safe-area margins. Loading skeletons use the same section containers. This follows Material layout principles without changing the project cards, blog entries or approved artwork.

Click/tap the floor to walk. Clicking an object routes to its approach point; clicking a door walks there and changes rooms. Arrow keys/WASD work only while the canvas has focus. Enter/E activates the nearest object, Escape stops movement. Tab also exposes keyboard destination buttons. Vertical touch gestures remain native page scrolling. Room positions persist until the page is reloaded or unmounted.

Only one nearby prompt is shown. Object activation is a lightweight acknowledgement for this movement checkpoint. It does not open finished content or work scenarios. CV access via the office remains deferred: validate its password **on the server** when that interaction is built. The existing distributed direct CV URL continues to work without a password and remains unindexed. Do not move the avatar into the CV or footer yet.

## Files and assets

- `lib/rooms/definitions.ts`: artwork dimensions, room floor boundaries, approach points and hotspots.
- `lib/rooms/{office,home}-objects.ts`: independent props, each with its own floor footprint, silhouette parts, transparent gaps and sloped front edge. The rug, mat, whiteboard and wall-mounted TV are explicitly ground/wall objects.
- `lib/rooms/object-layer.ts`: builds each prop's transparent texture directly from the approved artwork.
- `lib/rooms/objects.ts`: depth interpolation, foliage alpha and frame sizing.
- `lib/rooms/navigation.ts`: grid A*, collision checks, route smoothing, nearest-reachable fallback, normalized keyboard movement.
- `lib/rooms/session.ts`: independent room positions and movement state.
- `lib/rooms/camera.ts`: cover sizing and player-follow targets for every cropped viewport axis.
- `lib/rooms/scene.ts`: Canvas 2D rendering, foreground compositing, camera, input, visibility lifecycle.
- `components/rooms/RoomsPreview.*`: shared playable scene with standalone and embedded homepage presentations; all new styles remain scoped.
- `components/layout/HomeContent.tsx`: embeds the rooms inside the original opening panel.
- `docs/design/rooms/office-approved.png`: original approved office, copied from the existing generated artwork.
- `docs/design/rooms/home-v3-chess-3d.png`: existing approved home; preserved unchanged.
- `public/avatar/marek-pixel-portrait-v2.png`: existing approved portrait; preserved unchanged.
- `docs/design/marek-movement-source.png`: generated movement-sheet original, based on the approved portrait.
- `docs/design/marek-movement.json`: extraction bounds and atlas metadata.
- `public/rooms/{office,home}.webp`: full-resolution runtime backgrounds, approximately 226 KB each.
- `public/rooms/*-poster.webp`: 480px loading posters, approximately 25 KB each.
- `public/rooms/marek-movement.webp`: lossless transparent atlas, approximately 694 KB.

The atlas has four 128×256 frames per direction and eight rows: N, NE, E, SE, S, SW, W, NW. Feet are anchored at (64, 242). Frame 0 is idle; walking uses 1, 2, 3, 2. Frames are selected by distance travelled. Directions are individually drawn, not mirrored, to retain the left-thigh patch. The generated frames retain dark hair, full beard, grey raglan sweatshirt, light-blue regular jeans, circular patch and white low sneakers with black swooshes/orange detail. Idle is intentionally still; reduced motion uses the idle pose while moving.

The original room artwork remains the base plate. Each furniture item and tabletop prop has an independent transparent display layer and an explicit floor footprint. Occlusion uses the object's sloped front edge at the avatar's feet; the wall-mounted TV and floor objects never cover the avatar. Separate silhouette parts and cutouts preserve gaps between legs and shelves. Foliage has an alpha pass to remove warm floor/wall pixels visible between leaves. No approved artwork is regenerated. This remains a layered 2.5D scene, not a 3D mesh simulation.

On the homepage, the frame fills the dynamic viewport (`100dvh`). A hidden `100lvh` reference supplies a stable camera scale, so browser-toolbar height changes resize the canvas without repeatedly zooming the artwork. The camera follows the avatar on every cropped axis, including portrait tablets and ultrawide desktops, and stays clamped to the artwork edges. Interaction prompts remain between the overlaid header and controls. The standalone preview retains its artwork-sized frame. No room geometry, artwork or avatar assets change.

## CV scroll implementation

Following the user's review, the mobile photo is a **static square**, matching the previous animation's final crop and dimensions. It has no scroll listeners, animation frames, measurements, transforms or scroll interception. Portrait, phone landscape and coarse-pointer devices all use this native-scroll layout. The existing desktop morph/hold experience remains, with its listeners installed only in desktop mode. Reduced motion disables that desktop animation. The photograph, content and pre-existing uncommitted global CSS edits are retained.

## Verification

The automated suite covers pathfinding, unreachable destinations, interrupted movement, proximity, independent room state, and visibility pause/resume. Type checking and the production build pass. The later layout correction changes homepage section wrappers and contact spacing at the user’s request. Project cards, blog entries, form behavior, game implementation, room geometry/artwork and global CSS are preserved. Browser checks and captures were stopped at the user's request; the user will perform the remaining visual and physical-phone review. The final static-square mobile CV change follows that review request.

Next checkpoint: design one complete immersive office interaction, then extend it to the remaining work scenarios and content. Homepage integration is now in place at the user's request; immersive object content and office CV password validation remain deferred. Project and blog content, card styling and contact/form behavior remain protected; homepage spacing and the temporary hiding of Space Invaders are explicitly authorized.
