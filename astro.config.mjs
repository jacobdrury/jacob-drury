// @ts-check
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import Icons from "unplugin-icons/vite";

// https://astro.build/config
export default defineConfig({
	site: "https://jacobdrury.com",
	output: "static",
	trailingSlash: "never",
	build: { inlineStylesheets: "always" },
	prefetch: { prefetchAll: true, defaultStrategy: "hover" },
	vite: {
		plugins: [tailwindcss(), Icons({ compiler: "astro" })],
	},
});
