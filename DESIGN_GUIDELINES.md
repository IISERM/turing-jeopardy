# UI Design System & Generation Guidelines (Agent Instructions)

## 1. Core Philosophy: Anti-AI-Slop
AI models often generate "slop" by over-designing. To prevent this, strictly adhere to the following:
* **No Default Tailwind Primaries:** Never use raw `blue-500`, `red-500`, or `green-500` for large surface areas. They clash with dark mode backgrounds and look amateurish. 
* **Stop Border Abuse:** Do not rely on harsh 1px borders (`border-gray-700`) to separate every single panel and component. Use whitespace, subtle background lightness variations, or highly transparent borders (e.g., `border-white/5` or `border-white/10`) for separation.
* **Avoid Shadow Soup:** Do not blindly apply `shadow-lg` or `shadow-xl` to everything. In dark mode, drop shadows are virtually invisible and just create muddy rendering. Use elevation through surface lightness (`bg-neutral-900` vs `bg-neutral-800`) or subtle glow effects (box-shadow with primary color at low opacity).
* **Kill the Gradient Overkill:** Avoid heavy linear gradients on buttons unless explicitly requested. Prefer flat, tonal, or highly subtle gradients.

## 2. Color Palette & Semantic Rules (Dark Mode First)
When generating UI elements, semantic colors must harmonize with the base background, not fight it.
* **Base Surfaces:** Keep background surfaces monochromatic or slightly tinted (e.g., Slate or Zinc).
* **Tonal Semantics:** If an element is destructive (red) or success (green), do NOT use a solid vibrant background. Instead, use a transparent tonal background with a vibrant text/border color.
  * *Bad:* `bg-red-500 text-white`
  * *Good:* `bg-red-500/10 text-red-400 border border-red-500/20`
* **Accent Saturation:** When using a brand or accent color for a large interactive element (like the active states or primary cards), ensure the saturation doesn't vibrate against the dark background. Desaturate large filled areas, and reserve high saturation for text, icons, or thin borders.

## 3. Typography Hierarchy
Use the project's specific font stack with strict intention. Do not fall back to generic sans.
* **`--font-display` (Outfit):** Reserve strictly for large, impactful text. Use for app headers, round titles, or hero numbers. Keep font weights bold (`font-bold` or `font-black`).
* **`--font-clue` (Plus Jakarta Sans):** The primary workhorse for standard UI elements, cards, panel headers, and general reading. Use medium to semibold weights (`font-medium`, `font-semibold`).
* **`--font-mono` (JetBrains Mono):** Use strictly for tabular data, scores, timers, code snippets, or highly technical numeric inputs. 
* **Contrast through Opacity, Not Color:** Instead of using gray text for secondary information, use the primary text color at a lower opacity (e.g., `text-white/60` or `text-white/40`). This ensures the text inherits the ambient temperature of the background.

## 4. Spacing, Layout, & Fluidity
* **The 8-Point Grid:** Strictly adhere to the Tailwind spacing scale (4, 8, 12, 16, 24, 32). Do not mix arbitrary padding values (like `p-3` and `p-5` randomly). 
* **Component Breathing Room:** Give elements space to breathe. High-density data panels should use compact but consistent gap spacing (`gap-2` or `gap-3`), while structural layout sections should use generous spacing (`gap-6` or `gap-8`).
* **Interactive Fluidity:** Every clickable element must have a transition. Always include `transition-colors duration-200 ease-in-out`.
* **Hover States:** Instead of drastically changing a button's color on hover, simply increase its brightness or background opacity (e.g., `hover:bg-white/10`).

## 5. UI Component Specifications
* **Buttons:** Use subtle tonal backgrounds for secondary actions (`bg-white/5 hover:bg-white/10`). Primary actions can be solid but must use a polished, slightly desaturated brand color.
* **Inputs & Controls:** Form inputs should have a very subtle background (`bg-black/20` or `bg-white/5`), no heavy borders unless focused, and clear focus rings (`focus:ring-2 focus:ring-primary/50`).
* **Badges/Tags:** Pill-shaped (`rounded-full`), small text (`text-xs`), with a translucent background matching the text color (e.g., `bg-amber-500/10 text-amber-400`).
