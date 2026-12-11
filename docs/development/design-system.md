# Design System

> **Status:** Active
> **Scope:** Visual foundations (Tailwind/DaisyUI theme, colors, typography, breakpoints, base CSS classes) and the catalog of design-system components: new structure (`global/`, `common/`, `template/`) and legacy `P*`.
> **Related:** [Project Structure → Component Structure](../architecture/project-structure.md#component-structure), [Components](./components.md), [SVG and Icon Standards](./svg-and-icons.md), [Page Architecture](../architecture/page-architecture.md), [Figma Design Context](./figma.md) (the Figma library is ahead of this catalog in places)

This is the reference for **what the UI is built from**. Where components live and which generation to use is owned by [Project Structure](../architecture/project-structure.md#component-structure). This document lists what exists, so you **reuse before creating**.

---

## 1. Foundations

### 1.1 Stack and Theme

* **Tailwind CSS 3** + **DaisyUI 4** (`4.12.x`), configured in `tailwind.config.js`. Use DaisyUI 4 docs (`v4.daisyui.com`) only. DaisyUI 5 classes (e.g. `btn-soft`) do nothing here.
* **One theme:** the customized DaisyUI `light` theme. `index.html` fixes `data-theme="light"`. A `dark` theme is registered (DaisyUI default) but is **not used**. Do not build dark-mode variants.
* **RTL Persian UI:** `<html lang="fa" dir="rtl">`. Use logical utilities (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`), and set `dir="ltr"` (or the `.ltr` class) on LTR values such as IBAN, card numbers, codes, URLs, and numbers in Latin digits.
* Global styles: `src/assets/styles/main.css` (Tailwind layers, fonts, globals) and `src/assets/styles/custom.css` (base classes).

### 1.2 Colors

Always use theme tokens, never raw hex/rgb values. All tokens support Tailwind opacity modifiers (`bg-primary/10`, `text-black/70`, `border-black/10`), and opacity variants are the main way the UI builds tints. Avoid Tailwind's default palette (`gray-200`, `gray-500`, …) in new code.

#### Brand and semantic colors (DaisyUI theme)

| Token | Value | Use for |
| --- | --- | --- |
| `primary` | `rgb(21, 51, 255)` — PayStar blue | primary actions, links, focus outlines, active states (most used color after `black`) |
| `secondary` | `rgb(252, 175, 11)` — amber | rare accents |
| `error` | `rgb(254, 70, 87)` | errors, destructive actions, invalid fields |
| `success` | `rgb(0, 193, 164)` | success states, confirmations |
| `warning`, `info` | DaisyUI `light` defaults | warning / info messages (e.g. `AlertMessage` types) |
| `neutral`, `accent`, `base-*` | DaisyUI `light` defaults | effectively unused. Prefer the tokens above. |

#### Custom tokens (`theme.extend.colors`, backed by CSS variables)

| Token | Value | Use for |
| --- | --- | --- |
| `black` | `rgb(18, 44, 52)` | **Overrides Tailwind's black.** Default text color and dark surfaces. `text-black` is this brand dark color, not `#000`. Text shades come from opacity: `text-black/70`, `text-black/50`. |
| `lighter-black` | `rgb(89, 87, 113)` | secondary/muted text; occasionally tinted backgrounds (`bg-lighter-black/5`) |
| `darker-primary` | `rgb(0, 0, 131)` | hover state of primary buttons (`.base-button`) |
| `brand-midnight` | `rgb(0, 0, 131)` (same variable as `darker-primary`) | app shell background (the layouts) and the `body` background (`main.css`). Its hex `#000083` is also hard-coded in the `theme-color` meta (`index.html`) and in `public/manifest.webmanifest`; change all three together. |
| `light-blue` | `rgb(249, 252, 253)` | very light blue surfaces |
| `light-gray` | `rgb(246, 247, 250)` | light surfaces (used through the safelist) |
| `gray-1` | `rgb(243, 244, 248)` | main page background inside the shell |
| `gray-2` | `rgb(231, 233, 237)` | very light neutral; suited to fills and borders (too light for text on white) |
| `gray-3` | `rgb(229, 229, 229)` | borders and dividers (most common), neutral fills |
| `gray-4` | `rgb(243, 243, 243)` | light borders (most common) and subtle fills |
| `hover-gray` | `rgb(89, 87, 113)` | hover tint (defined, currently unused) |
| `border-gray-1` | `rgb(213, 219, 224)` | input/card borders |

#### Safelist

`tailwind.config.js` safelists a few classes (`bg-primary/10`, `text-light-gray`, `bg-error/10`, …) because they are built dynamically. If you build a class name from strings, add it to the safelist. Prefer static class maps (e.g. the `presetMap` in `AlertMessage`) so Tailwind can detect the classes.

### 1.3 Typography

| Font | Weights loaded | Use |
| --- | --- | --- |
| `IRANYekanXFaNum` | 400, 600, 700 | **default** for `body`, headings, inputs, toasts. Renders digits as **Persian** digits. |
| `IRANYekanX` | 400, 600, 700 | via the `.en-num` class: renders digits as **Latin** digits (codes, IBAN, amounts where Latin digits are required) |

* Weights: `font-normal` (400), `font-semibold` (600), `font-bold` (700).
* ⚠️ **No 500 weight is loaded**, so `font-medium` renders as the nearest loaded weight and looks like `font-normal`. Prefer `font-normal` or `font-semibold` in new code.
* Common sizes: `text-xs`, `text-sm` (most UI text), `text-base` (inputs), `text-xl`–`text-[28px]` (page titles).

### 1.4 Breakpoints

| Prefix | Min width |
| --- | --- |
| `sm`, `md`, `lg` | **1024px** (all three are equal) |
| `xl` | 1280px |
| `2xl` | 1536px |

* There is effectively **one** layout breakpoint: mobile `< 1024px`, desktop `≥ 1024px`. Write mobile-first classes and use `lg:` (or `max-lg:` for mobile-only). Do not rely on `sm:` / `md:` meaning smaller screens.
* In script, use `useCurrentDevice()` → `isMobile` / `isDesktop`, which use the same 1024px split.

**Mobile bottom navigation spacing.** Fixed UI at the bottom of the screen (below 1024px) uses these spacing tokens (`tailwind.config.js` → `spacing`), built from CSS variables in `src/assets/styles/main.css` (`--safe-bottom` = `env(safe-area-inset-bottom)`, `--mobile-nav-gap`, `--mobile-nav-height`). They include the device safe area (iPhone home indicator; `index.html` sets `viewport-fit=cover`), so never hard-code a bottom offset next to the nav.

| Token | Value | Use |
| --- | --- | --- |
| `mobile-nav-offset` | safe area + 8px | `bottom-mobile-nav-offset` on `TheMobileNavigation` |
| `mobile-nav-height` | 76px | `h-mobile-nav-height`, the nav bar height |
| `above-mobile-nav` | safe area + 8px + 76px + 12px (96px without a safe area) | `bottom-above-mobile-nav` for UI floating above the nav (`#fixed-button`), `mb-above-mobile-nav` to keep content clear of it |

### 1.5 Shape and Elevation Conventions

* Radius: `rounded-2xl` for inputs and cards, `rounded-xl` / `rounded-[12px]` for buttons, `rounded-[20px]`–`rounded-[30px]` for large containers and the shell, `rounded-full` for avatars, icon buttons, and badges.
* Shadows: the UI is mostly flat (`shadow-none` is the most common shadow class). Use borders (`border-black/10`, `border-border-gray-1`) for separation rather than shadows.
* Focus: inputs show a `primary` outline (`outline-2 outline-offset-[3px]`), and `error` when invalid (see `BaseFormTextInput`).

### 1.6 Base CSS Classes

Defined globally in `src/assets/styles/`. They are plain classes, so use them directly in `class="..."`.

| Class | File | What it does | Use |
| --- | --- | --- | --- |
| `.base-button` | `custom.css` | `bg-primary`, `hover:bg-darker-primary`, white text, `rounded-[12px]`, no shadow | standard primary button. Usually combined with `PButton` or DaisyUI `btn`. |
| `.base-button_dark-button` | `custom.css` | full width, `text-sm font-semibold`, white on `black`, `rounded-2xl`, light hover | dark full-width action button |
| `.base-button_gray` | `custom.css` | black text on `gray-1`, `black/10` hover, no shadow | gray secondary action button |
| `.base-button_none` | `custom.css` | transparent, no shadow/border/outline | icon-only / text-like buttons (e.g. copy, clear, password toggle inside inputs) |
| `.button-white-tonal` | `custom.css` | `bg-white/10`, white text, `hover:bg-white/15` | buttons on dark backgrounds (header) |
| `.en-num` | `main.css` | switches to `IRANYekanX` (Latin digits) | numbers/codes that must show Latin digits |
| `.ltr` / `.rtl` | `main.css` | sets `direction` | direction override when a `dir` attribute is not practical |
| `.layout-shell` | `main.css` | marker: while present, `html` / `body` get `overscroll-behavior-y: none` (via `html:has(.layout-shell)`) | root element of a layout that scrolls inside an inner container (`default`, `onboarding`, `wizzard`); not for layouts where the document scrolls (`auth`) |

### 1.7 DaisyUI Components in Use

DaisyUI component classes are used directly, mostly inside the design-system components:

* `skeleton`: loading placeholders (by far the most used DaisyUI class; `isLoading` props render skeletons).
* `btn` (+ `btn-sm`, `btn-square`, `btn-circle`, `btn-link`, `btn-primary`), `loading` (`loading-spinner`, `loading-dots`, `loading-xs`), `tooltip`, `divider`, `collapse`, `card`, `select`, `checkbox`, `input`, `tabs`/`tab`, `dropdown`, `carousel`, `modal` / `modal-box`.

When a design-system component exists for the need (e.g. `BaseModal` for modals, `BaseFormSelectBox` for selects), use the component instead of the raw DaisyUI class.

**Tooltip layering:** `custom.css` sets `z-index: 1200` on `.tooltip::before` / `.tooltip::after` (DaisyUI's default is `1`), so every tooltip is above the page, drawers, and the offline screen (`z-[1100]`) but below toasts (`9999`). Do not put `z-*`, `transform`, or `isolate` on the `.tooltip` element itself: that makes it a stacking context and caps the tooltip at that level. A tooltip is still clipped by an ancestor with `overflow-hidden` / `overflow-auto` (z-index cannot change that).

### 1.8 Known Issues

| Issue | Effect | Status |
| --- | --- | --- |
| `btn-soft` used in `PHeader` and `TheOnboardingHeader` | DaisyUI 5 class, no effect in DaisyUI 4; the look comes from `.button-white-tonal` | harmless; remove when touching those files |
| `font-medium` used with no 500-weight font | renders like regular | prefer `font-normal` / `font-semibold` |

---

## 2. New-Structure Components (use these for new UI)

Auto-registered (`global/`, `common/`). `template/` components must be imported explicitly. Before creating a component, check this list; if one is close, **extend it** with a prop or slot.

### 2.1 Forms — `BaseForm` and the `BaseForm*` Inputs (`components/global`)

#### `BaseForm`: the logical form wrapper

`BaseForm` renders a plain `<form>` with **no visual styling**. Its job is validation orchestration:

* It **provides** a validation context (`useFormValidationProvide` from `composables/useFormValidation.js`).
* Every `BaseForm*` input inside it **injects** that context and **registers** itself on mount (and unregisters on unmount).
* On submit (`@submit.prevent`), it runs `validate()` on every registered field and emits **`submit` only if all fields are valid**.
* It exposes `validate`, `isValid`, and `fields` (via a template ref) for manual control, e.g. validating before a non-submit action.

```vue
<BaseForm @submit="handleConfirmed" class="flex flex-col gap-4">
    <BaseFormOtpNumberInput v-model="verifyCode" :time="remaining" is-required :phone="drawerData" />
    <PButton :is-loading="isLoading" type="submit" class="w-full">تایید و ذخیره</PButton>
</BaseForm>
```

Rules:

* Use `BaseForm` for every new form, and put only `BaseForm*` inputs inside it. Legacy `P*` inputs use a different, incompatible validation (`useFormValidationDeprecated`).
* A `BaseForm*` input outside a `BaseForm` still works, but nothing validates it on submit.
* The submit handler does the API call (page-level), following the [API rules](./api-and-data-fetching.md#the-two-mandatory-rules).

#### Shared input contract

All `BaseForm*` inputs share these conventions:

| Prop / API | Meaning |
| --- | --- |
| `v-model` | the value (`defineModel`) |
| `label` | floating label text (required on text-like inputs) |
| `hint` | helper text under the field (replaced by the error message when invalid) |
| `isRequired` | adds the `isRequired` rule |
| `validation` | a function, or an array of functions, from `utils/formValidation.js` (or custom). Each returns `true` when valid, or an **error message string**. |
| `disabled` | disables the field |
| `isLoading` | renders a DaisyUI `skeleton` instead of the field |
| `noBottomSpace` | removes the reserved space for hint/error under the field |
| exposed `validate()`, `isValid`, `errorText` | registered with `BaseForm`, usable through a template ref |

Validation helpers in `utils/formValidation.js` include `isRequired`, `minLength`, `maxLength`, `isNumber`, `isEmail`, `isURL`, `isPhoneNumber`, `isIranPhoneNumber`, `shebaValidation`, `cardNumberValidation`, `nationalIdValidation`, `isStrongPassword`, `isMatch`, `isIPv4`, `persianOnly`, `englishOnly`, `birthDateValidation`, and more. Reuse them before writing a new rule.

#### Inputs

| Component | What it is | Notable API |
| --- | --- | --- |
| `BaseFormTextInput` | the standard text field: floating label, error/hint area, focus outline | `isNumber` (digits only, Persian digits converted), `isCurrency` (thousand separators, raw value in model), `isPassword` (show/hide toggle), `copyable`, `clearable`, `isLtr`, `isUrl` (mobile URL keyboard, no auto-capitalize/autocorrect/spellcheck; pair with the `isURL` rule), `minLength` / `maxLength`, `validateOn` (`input` \| `blur` \| `change` \| `focus`), `ghost` (borderless), `inputClass` / `inputElClass` / `inputStyle`, `autocomplete`, `autofocus`. Slots `prepend`, `append`. Exposes `inputRef`. |
| `BaseFormTextArea` | multi-line text field with the same look | `rows`, `maxRows`, `autoGrow`, `hasEmoji` (emoji picker; exposes `insertEmojiCharacter`. ⚠️ the picker is imported from `components/pages/tickets/ChatEmojiPicker.vue`, a known dependency violation), `hasLengthCounter`, `minLength` / `maxLength`, `ghost`. Slots `prepend`, `append`. Exposes `textareaRef`. |
| `BaseFormSelectBox` | dropdown select over an `options` array of objects | `options` (required), `valueKey` (default `id`), `labelKey` (default `name`), `searchable`, `placeholder`, `hasSelectedTick` (default `true`: tick-circle icon at the end of the selected option). An option may set `iconName` (`PIcon` name) or `imgSrc` (`PImage` src, e.g. `banks/mellat.webp`) to show before its label, in the list and in the field once selected; `iconName` wins when both are set. The model is the selected **value** (`String` \| `Number` \| `null`). `multiple` turns it into a multi-select: the model is an **array** of values (`null` is read as empty), the list stays open while selecting, and the field shows the selected labels joined. With `multiple`, `minSelections` / `maxSelections` limit the count, each with its own built-in error; validation runs when the list closes, and custom `validation` rules receive the normalized array (never `null`). |
| `BaseFormCheckBox` | checkbox with label | `v-model` Boolean, `isLabelLeft` (label position), `isBoxStyle` (bordered box style). Default slot replaces the label (e.g. a label with a link). |
| `BaseFormDatePicker` | Persian (Jalali) date / time picker built on `vue3-persian-datetime-picker`, rendered as a `BaseFormTextInput` | `isRange`, `disableTimePicker`, `onlyTimePicker`, `format` (model format), `displayFormat` (shown format). Slots `prepend`, `append`. |
| `BaseFormIbanInput` | IBAN (Sheba) field on top of `BaseFormTextInput`: LTR, digits only (max 24), Sheba validation. Shows a `Bank` icon on the right, replaced by the bank logo as soon as the bank code (digits 3–5) is typed (`getBankDetailBySheba` in `constants/gateway/bankDetail.js`); banks without a logo (`image: null`) keep the icon. The icon fills the `prepend` slot, so `copyable` / `clearable` are not available. | `label` (default "شماره شبا"), `labelTip`. The model holds the **24 digits without `IR`**. `IR` is prepended only for validation, so add it yourself if the API expects it. |
| `BaseFormOtpNumberInput` | OTP code field: one box per digit, paste support, Persian digit conversion | `length` (default 5), `phone` (required), `time` (remaining resend seconds). When `time` is set, it renders `OtpTimer` (resend) below the boxes. Model is the joined code string. |
| `BaseFormFileInput` | file/image picker with previews of selected files and **existing images** | `accept` (MIME types), `isMultiple`, `maxSize` (default 5 MB), `isUploading`, `initialImages` (already-uploaded images to show). Emits `removeInitialImage(index)`. Model: `File[]`. |
| `BaseFormFileBoxInput` | larger **drop-zone** style file picker (drag & drop) with a preview carousel (`BaseDaisyCarousel`) | `accept`, `isMultiple`, `maxSize`, `initialFiles`, `caption`, `label`. Exposes `openDialog()`. Model: `File[]`. |

Choose `BaseFormFileBoxInput` for document uploads where a drop zone is in the design, and `BaseFormFileInput` for compact image fields, including editing existing images.

### 2.2 Other `global/` Components

| Component | What it is | API |
| --- | --- | --- |
| `BaseModal` | centered DaisyUI modal | `v-model:open` (required Boolean), `dismissible` (default `true`: shows the close button and allows closing with Escape and the backdrop; `false` = the user must use your own actions). Emits `close`. Default slot = content. |
| `BaseStateMessage` | image + title + caption block for **empty, error, or not-found states** | `imageSrc` (file name in `assets/images`), `title`, `caption`, `imageWidth` / `imageHeight`. Slot `action` (e.g. a retry or back button). |
| `BaseListItem` | list row: icon or image, title, caption, trailing action (chevron); renders a `RouterLink` when `route` is set | `route`, `icon` (`PIcon` name), `image`, `title`, `caption`, `captionClass`, `disabled`, `isLoading` (skeleton), `noAction` (hide the trailing action). Slots `icon`, `image`, `title`, `caption`, `actions`. |
| `BaseDaisyCarousel` | horizontal DaisyUI carousel with prev/next controls | `noBorder`, `carouselClass`. Default slot = `carousel-item` elements. |
| `PageBackButton` | page title with a back button (back arrow on mobile). Rendered by `PageContainer` from its `title` prop. | `title` (required), `toBack` (route location, or a function to call instead), `noBack` (title only), `homeBack` (fallback route when there is no history, default `/`), `backIcon`. Default slot replaces the title. Without `toBack`, it goes back in history, or to `homeBack`. |

`PageBackButton` lives in `global/` but has no `Base` prefix. Treat it as a design-system component.

### 2.3 `common/` — App-Wide Composite Components

| Component | What it is | API |
| --- | --- | --- |
| `AlertMessage` | colored alert box: icon, title, message, description, optional link | `message` (required), `type` (`warning` \| `error` \| `info`, default `warning`), `title`, `description`, `icon` (override), `link` + `linkLabel` (internal or external), `customColors` (override the preset classes), `columnStyle` (stack vertically), `messageLines` (clamp the message to 1–8 lines for fixed-height containers). Slot `action`. |
| `TooltipInfoBadge` | small info icon with a tooltip | `tip`, `disabled`, `actionClass`. |
| `AddressCard` | one address (text + postal code) with select and delete actions | `address`, `addressId`, `postalCode` (required), `isSelected`, `hasSelectButton`, `hasDeleteButton`, `isLoading`. Emits `update:isSelected`, `delete`. |
| `AddressList` | list of `AddressCard`s with single selection | `v-model:userAddress` (selected address), `addressData` (required), `isLoading`, `disableScroll`, `hasSelectButton`, `hasDeleteButton`. Emits `delete(addressId)`. |
| `OtpTimer` | OTP resend countdown with a "send again" button; **calls `resendOtp` itself** (component-owned request). Used by `BaseFormOtpNumberInput`. | `phone` (required), `seconds` (default 120). (`type` is declared but unused.) |
| `CountdownTimer` | generic countdown display; can repeat and persist its end time in `localStorage` | `days`, `hours`, `minutes`, `seconds`, `isRepeating`, `storageKey`. |
| `PasswordValidator` | live checklist of password strength rules | `password` (required). Emits `isValid(boolean)`. |
| `LogoutModal` | logout confirmation built on `BaseModal`; **performs the logout itself** (store + redirect) | `v-model` (open state). |
| `DeleteConfirmModal` | delete confirmation built on `BaseModal` (trash icon, dynamic title/description). Use it for **every** delete action; never delete on the first click. Only asks: the page owns the request and closes the modal on success | `v-model` (open state), `title`, `description`, `confirmText` (default «حذف»), `isLoading`; emits `confirm`. |
| `RestrictedRegion` | blocking screen shown when the user's IP is outside Iran, with retry (`useRestrictedRegion`) | no props. |
| `UserPanelAlert` | banner shown while an admin is logged in as a user, with a "back to admin panel" action (`useBackToAdminPanel`) | no props. Placed in the `default` layout. |
| `BackToAdminPanelItem` | dropdown item version of the same "back to admin panel" action | no props. |
| `AppVersionItem` | profile-menu footer: the running build label (commit · build date, `APP_BUILD_LABEL`) and a "reset app" item (`resetApp`: clears the service worker and caches, then reloads). For `PProfile` and `TheOnboardingProfileBtn` | no props. |
| `FaqList` | FAQ-style list of collapsible items in a gray card; items open independently | `items` (required, `[{ title, paragraphs?: string[], list?: string[] }]`), `title` (heading). |
| `PageContainer` | **the page container** for panel pages: title, tabs, page actions, content (see [Page Architecture → Page Layout](../architecture/page-architecture.md#2-page-layout--pagecontainer)). Teleports `#primary-action` to the layout's `#fixed-button` on mobile. | `title`, `toBack`, `noBack`, `homeBack` (→ `PageBackButton`), `tabs`, `tabsParamName` (→ `PCategoriesWrapper`). Slots `alert`, `title`, `actions`, `primary-action`, `tabs`, `tab-actions`, `before-content`, default. |
| `PageActionButton` | one page action: an "app icon" (icon in a soft square, label under it) on mobile, a normal button on desktop; with `primary`, a floating pill on mobile | `icon`, `title` (required), `to` (internal route → `RouterLink`, external URL → new tab; none → `<button>`, use `@click`), `primary`, `variant` (`solid` \| `ghost`, desktop look), `mobileOnly`. |

Components marked "itself" are the documented exceptions to the page-owns-requests rule ([Page Architecture → Exceptions](../architecture/page-architecture.md#6-exceptions--components-that-own-their-request)).

### 2.4 `template/` — Layout Shell Parts (`The*`)

Used once per layout and imported explicitly.

| Component | What it is |
| --- | --- |
| `TheOnboardingHeader` | header of the `onboarding` layout: logo, burger menu (mobile), help button, notifications (opens `notificationsDrawer`), profile button |
| `TheOnboardingProfileBtn` | profile dropdown in the onboarding header (user info, back to admin panel, logout, `AppVersionItem`). Uses the legacy `PDropdown*` components. |
| `ThePullToRefreshIndicator` | pull-to-refresh indicator at the top of the content card in the `default` and `onboarding` layouts (arrow rotates with the pull, spinner while reloading). Driven by `usePullToRefresh`; props `pullDistance`, `progress`, `isRefreshing`. |
| `TheMobileNavigation` | static bottom navigation of the `default` layout below 1024px: خانه، درگاه‌ها، تراکنش‌ها، تسویه‌ها, and منو (opens the `MobileNavigationMoreBtn` drawer). Pages never change it. The layout renders `#fixed-button` above it, the teleport target of `PageContainer`'s `#primary-action`. |
| `TheOfflineScreen` | full-screen offline overlay rendered by `App.vue` while `useOnline()` is false. Keeps the app mounted underneath. Built on `BaseStateMessage`. |

---

## 3. Legacy `P*` Components (`atoms/`, `molecules/`)

These are the original components. **Do not create new `P*` components.** Each one has a status:

* ✅ **Standard:** no `Base*` replacement exists yet, so keep using it in new code.
* 🔁 **Replaced:** use the listed new component in new code. Keep the legacy one only in screens you are not migrating.
* 🗑 **Unused:** no references found in `src/`. Do not use it; candidate for deletion.

"Used in" is the number of files that reference the component.

### 3.1 Atoms (`components/atoms`)

| Component | Status | What it is | Key API | Used in |
| --- | --- | --- | --- | --- |
| `PButton` | ✅ | base button with a loading state (the spinner covers the hidden content, so the button keeps its size). Style it with `.base-button` / DaisyUI `btn` classes. | `isLoading`; slots default, `loading` | 103 |
| `PIcon` | ✅ | renders an icon from `components/icons/` by name ([Icons](./svg-and-icons.md)) | `name` | 120 |
| `PImage` | ✅ | image from `assets/images` with lazy loading and a placeholder | `src`, `width`, `height`, `placeholder`, `disableLazyLoad`, `title` | 17 |
| `PLink` | ✅ | `RouterLink` wrapper with an optional icon | `to`, `title`, `svgName`; default slot | 14 |
| `PLoading` | ✅ | loading indicator (DaisyUI `loading`) | `type`, `size` | 6 |
| `PDropdown`, `PDropdownButton`, `PDropdownList`, `PDropdownItem` | ✅ | dropdown menu set: container, trigger, list, item | `PDropdown`: `position`; `PDropdownButton`: `hasArrowSvg`; `PDropdownItem`: `title`, `link`, `isLoading`, `disabled`, left/right icons; emits `click` | 9–10 |
| `PAvatarButton` | ✅ | round avatar button (image, initials, or icon) | `imgSrc`, `userName`, `iconName` | 5 |
| `PInfoBadge` | ✅ | small info icon with a guide text | `guide` | 5 |
| `PCopyCode` | ✅ | read-only code/value with a copy button | `title`, `code` | 3 |
| `PContainer` | ✅ | simple titled container | slots default, `title` | 2 |
| `PTabs` | ✅ | tabs wrapper (DaisyUI `tabs`), underline or boxed style | `type`; default slot | 2 |
| `PMenuTab` | ✅ | route-based tab item | `isActive`, `title`, `path`, `tabId`, `nextTabId` | 1 |
| `PFilterTab` | ✅ | filter chip/tab | `isActive`, `title` | 1 |
| `PFormTextInput` | 🔁 `BaseFormTextInput` | legacy text field (validation via `register`/`unRegister` emits) | `title`, `isRequired`, `validation`, `validationErrorMessage`, … | 6 |
| `PTextInput` | 🔁 `BaseFormTextInput` | older text field variant | `topLabel`, `inputValidation`, … | 1 |
| `PFormSelectBox` | 🔁 `BaseFormSelectBox` | legacy select | `options`, `valueKey`, `labelKey`, … | 2 |
| `PSelectBox` | 🔁 `BaseFormSelectBox` | older select variant | `options`, `topLabel` | 2 |
| `PCheckbox` | 🔁 `BaseFormCheckBox` | legacy checkbox | `trueValue`, `falseValue` | 1 |
| `PFileInput` | 🔁 `BaseFormFileInput` / `BaseFormFileBoxInput` | legacy file input | `accept`, `isMultiple`, `maxSize` | 1 |
| `PCircleProgress` | 🗑 | circular progress | `size`, `strokeWidth` | 0 |

### 3.2 Molecules — Layout Shell and Page Structure (`components/molecules`)

| Component | Status | What it is | Key API | Used in |
| --- | --- | --- | --- | --- |
| `PHeader` | ✅ | top header of the `default` layout | — | 1 |
| `PAside` | ✅ | desktop sidebar navigation | — | 1 |
| `PBurgerMenu` | ✅ | mobile burger menu | — | 2 |
| `PHelpButton` | ✅ | floating help button (desktop) | — | 2 |
| `PProfile` | ✅ | user profile dropdown in the header (avatar via `PAvatarButton`, `PDropdown*` menu) | — | 1 |
| `PLogo` | ✅ | logo/avatar of a gateway or service | `path`, `logoUrl`, `iconName` | 7 |
| `PStatusAvatar` | ✅ | logo with a status indicator | `path`, `logoUrl`, `iconName`, `status` | 1 |
| `PDrawer` | ✅ | **drawer host** in the `default` layout: renders the drawer currently selected in the drawer store (see §3.4) | default slot = page content | 3 |
| `PCategoriesWrapper` | ✅ | route-param tabs for sub-pages (e.g. gateway setting tabs), rendered by `PageContainer` from its `tabs` prop | `tabs`, `paramName`; default slot | 6 |
| `PCard` | ✅ | card container with a loading state | `bordered`, `tag`, `isLoading`; slots default, `loading` | 19 |
| `PCardSection` | ✅ | section wrapper inside cards | default slot | 20 |
| `PFilter` | ✅ | filter tabs bar | `v-model`, `filters`, `activeTabInput` | 13 |
| `PPagination` | ✅ | pagination control | `current`, `total` | 2 |
| `PSteps` | ✅ | step indicator for wizards | `currentStep`, `stepsTitle`, `linesWidthClass` | 3 |
| `PLinksGroup` | ✅ | group of links | `linksGroup` | 2 |
| `PProxyPopup` | ✅ | positioned popup/popover (anchor, transitions, focus handling) | `v-model`, `anchor`, `self`, `offset`, …; slots `trigger`, `content` | 2 |
| `PGenerateDynamicInput` | ✅ | renders a table-filter schema field with `BaseFormTextInput` / `BaseFormSelectBox` / `BaseFormDatePicker` by `type`; maps the schema's legacy `title` to `label` (so `title` is required for `text` and `date`), runs `isNumber` / `minLength` / `validation` only on a filled value (`isNumber` also converts Persian digits), and sets `noBottomSpace` on text and date fields; other schema keys are forwarded | `v-model`, `type`, `title`, `placeholder`, `isNumber`, `minLength`, `validation` (function, RegExp, or an array of them), `validationErrorMessage` | 2 |
| `PStar` | ✅ | star rating | `v-model`, `starCount`, `interactive` | 3 |
| `StatsCard` | ✅ | statistic card (title, amount, icon, action) | `title`, `amount`, `icon`, `withCurrency`, `isLoading`, `hasAction`; emits `action:click` | 1 |
| `StatusLine` | ✅ | status progress line | `statusConfig`, `statusData` | 1 |
| `PDonutChart` | ✅ | donut chart | `data`, `metric`, `size`, `isLoading`, …; slot `center-content` | 1 |
| `PCarousel` | ✅ | carousel with buttons/indicators (prefer `BaseDaisyCarousel` for new simple carousels) | `hasButtons`, `hasIndicator`, `activeId`, … | 1 |
| `PSwiper` | ✅ | Swiper.js slider wrapper | `slidesPerView`, `loop`, `hasPagination`, `hasNavigation`, `hasAutoplay`, … | 1 |
| `PDatePicker` | 🔁 `BaseFormDatePicker` | legacy date picker | `isRange`, `format`, … | 3 |
| `PTable` | 🔁 `PTableWrapper` (§3.3) | older table | `format`, `data`, … | 1 |
| `PFormIbanInput` | 🗑 (replaced by `BaseFormIbanInput`) | legacy IBAN input | — | 0 |
| `PCountryFlag` | 🗑 | lazy-loaded country flag from `icons/flags/` | `countryName` | 0 |
| `PHumburgerMenu`, `PPageSkeletonLayout`, `PStatusList`, `PTimer` | 🗑 | unused shell/status/timer pieces | — | 0 |

### 3.3 Table System (`components/molecules/table`) — ✅ Standard

The standard way to show lists of records (transactions, settlements, users, …). There is no `Base*` replacement yet.

* **`PTableWrapper`** is the entry point. It renders a desktop table (`PTableDesktop`) or a card grid (`PTableGrid` + `PTableGridCard`, the default on mobile with `showGridOnMobile`), with filters (`PTableFilter`), skeletons, empty state, and row drawers.
  * Main props: `columns`, `rows`, `visibleColumns`, `isLoading`, `isGrid`, `showGridOnMobile`, `title`, `hideFilter`, `hideHeader`, `maxHeight` / `minHeight`, plus pagination via `v-model`.
  * Emits `click:row`, `click:openDrawer`, `updateFilter`.
  * Slots: `top`, `top-left`, `top-right`, `bottom`, `grid-item`, `drawer-top`, `drawer-bottom`, and dynamic `drawer-item-*`; `PTableDesktop` also supports `body-cell-<column>` and `header-cell-<column>`.
* Column formats live in `constants/*/tables/*` and are rendered through `classes/TableTemplateFactory.js` and `PTableDefaultTypeFactory` (cell types).
* Internal building blocks (use them through `PTableWrapper`, not directly): `PTableDesktop`, `PTableGrid`, `PTableGridCard`, `PTableSampleGridCard`, `PTableFilter`, `PTableActionButton`, `PTableDefaultTypeFactory`, `PTableSkeleton`, `PTableGridSkeleton`, `PTr`, `PTd`.
* VitePress page: `vitepress/p-table-wrapper.md`.

### 3.4 Drawer System (`components/molecules/drawers`) — ✅ Standard

* **Host:** `PDrawer` (in the `default` layout) shows the drawer named in `useDrawerStore()` and passes it `drawerData` and `metaData` props.
* **Open:** `useDrawerStore().OPEN_DRAWER_ACTIONS(name, data, metaData)`. Close: `CLOSE_DRAWER()` / `TOGGLE_DRAWER()`.
* **Register:** every drawer must be added to `constants/common/drawersList.js` (`name` → component). A drawer may own its request and refresh the page through `metaData.fetch` ([Page Architecture → Exceptions](../architecture/page-architecture.md#6-exceptions--components-that-own-their-request)).

| Registry name | Component | Purpose |
| --- | --- | --- |
| `table` | `PTableDrawer` | row details for `PTableWrapper` |
| `advancedFilterDrawer` | `PAdvancedFilterDrawer` | advanced filters (`useAdvancedFilter`) |
| `notificationsDrawer` | `Notifications` | notifications list |
| `OtpCodeDrawer` | `OtpCodeDrawer` | OTP confirmation |
| `MobileNavigationMoreBtn` | `MobileNavigationMoreBtn` | "منو" menu of the mobile navigation (`TheMobileNavigation`) |
| `NewServiceDrawer` | `NewServiceDrawer` | start a new service |
| `StatusServiceDrawer` | `StatusServiceDrawer` | service status details |
| `addIbanDrawer` / `changeIbanNumber` | `settings/AddIbanDrawer` / `settings/ChangeIbanDrawer` | add / change IBAN |
| `changeEmailDrawer` | `settings/ChangeEmailDrawer` | add / change the user's email (profile page) |
| `addAddress` | `settings/AddAddressDrawer` | add address (still uses legacy validation) |
| `chargeWalletBalanceDrawer` | `settings/ChargeWalletBalanceDrawer` | charge wallet balance |
| `googleAuthenticator` | `settings/GoogleAuthenticatorDrawer` | Google Authenticator setup (QR) |
| `cardStatisticDrawer`, `PspStatusDrawer`, `TrustSymbolDrawer`, `WizzardInfoDrawer` | `services/*` | gateway statistics, PSP status, trust symbol (Enamad) script, wizard info |
| `addGatewayBusinessPartnerDrawer`, `addAllotmentBusinessPartnerDrawer`, `gatewayDefaultShebaDrawer` | `payment-split/*` | payment-split partners and default IBAN (share `PaymentSplitDrawerLayout`) |
| `SettlementExcelExport`, `GetExcelOutputDrawer` | `SettlementExcelExport`, `transactions/GetExcelOutputDrawer` | Excel exports |
| `TransactionsReceipt` | `transactions/TransactionsReceipt` | transaction receipt (uses `HistoryDrawerList`) |
| `TicketFilterDrawer`, `TicketFeedbackDrawer` | `TicketsFilterDrawer`, `TicketFeedbackDrawer` | ticket filters, ticket feedback |

New drawers: build their content from `Base*` / `common/` components. A dedicated `BaseDrawer` does not exist yet.
