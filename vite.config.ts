import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { partytownVite } from '@qwik.dev/partytown/utils';
import { resolve } from 'node:path';

/** @type {import('vite').UserConfig} */
export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter()
		}),
		partytownVite({
			dest: resolve(import.meta.dirname, 'static', '~partytown')
		})
	]
});
