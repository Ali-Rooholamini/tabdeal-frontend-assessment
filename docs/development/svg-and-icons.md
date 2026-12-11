# SVG and Icon Standards

Check existing icons in `app/assets/icons/` before adding another. The scaffold's `nuxt-svg-sprite-icon` module generates a sprite and exposes `SvgIcon` to components. Give reusable icons a descriptive filename and preserve the SVG's `viewBox`.

- Use `stroke="currentColor"` for outline UI icons and `fill="currentColor"` for solid ones. Apply semantic color and size classes at the usage site. Keep intrinsic colors for assets whose identity depends on them, such as the logo.
- Clean unused editor metadata and definitions from exports. Use gradients in individual assets when present in the design. Keep IDs unique when the SVG needs to reference a definition.
- Mark decorative icons as hidden from assistive technology where appropriate. Give an icon-only button or link its own accessible name.

See [Design System](./design-system.md) for palette and token usage.
