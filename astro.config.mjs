// @ts-check
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import Icons from "unplugin-icons/vite";

/**
 * Font files come from npm, so builds never fetch fonts over the network.
 * @param {string} id
 * @param {string} weight
 * @param {{ axis?: string, stretch?: string }} [options]
 * @returns {{ variants: [{ weight: string, style: "normal", stretch?: string, src: [string] }] }}
 */
function fontFiles(id, weight, { axis = "wght", stretch } = {}) {
	const src = `./node_modules/@fontsource-variable/${id}/files/${id}-latin-${axis}-normal.woff2`;
	return { variants: [{ weight, style: "normal", stretch, src: [src] }] };
}

// https://astro.build/config
export default defineConfig({
	site: "https://jacobdrury.com",
	output: "static",
	trailingSlash: "never",
	build: { inlineStylesheets: "always" },
	prefetch: { prefetchAll: true, defaultStrategy: "hover" },
	fonts: [
		{
			provider: fontProviders.local(),
			name: "Anybody",
			cssVariable: "--font-anybody",
			options: fontFiles("anybody", "100 900", {
				axis: "standard",
				stretch: "50% 150%",
			}),
		},
		{
			provider: fontProviders.local(),
			name: "Hanken Grotesk",
			cssVariable: "--font-hanken-grotesk",
			options: fontFiles("hanken-grotesk", "100 900"),
		},
		{
			provider: fontProviders.local(),
			name: "Atkinson Hyperlegible Next",
			cssVariable: "--font-atkinson-hyperlegible-next",
			options: fontFiles("atkinson-hyperlegible-next", "200 800"),
		},
		{
			provider: fontProviders.local(),
			name: "Josefin Sans",
			cssVariable: "--font-josefin-sans",
			options: fontFiles("josefin-sans", "100 700"),
		},
		{
			provider: fontProviders.local(),
			name: "Albert Sans",
			cssVariable: "--font-albert-sans",
			options: fontFiles("albert-sans", "100 900"),
		},
	],
	vite: {
		plugins: [tailwindcss(), Icons({ compiler: "astro" })],
	},
});
