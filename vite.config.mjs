import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

const outputFiles = {
	es: 'wayfinder-vue3-components.esm.js',
	cjs: 'wayfinder-vue3-components.ssr.js',
	iife: 'wayfinder-vue3-components.min.js'
};

export default defineConfig(({ mode }) => {
	const formats = mode === 'es' || mode === 'cjs' || mode === 'iife'
		? [mode]
		: ['es', 'cjs', 'iife'];

	return {
		plugins: [vue()],
		resolve: {
			alias: {
				'@': fileURLToPath(new URL('./src', import.meta.url))
			}
		},
		build: {
			lib: {
				entry: fileURLToPath(new URL('./src/entry.js', import.meta.url)),
				name: 'WayfinderVueComponents',
				formats,
				fileName: (bundleFormat) => outputFiles[bundleFormat],
				cssFileName: 'wayfinder-vue3-components'
			},
			rollupOptions: {
				external: ['vue', 'vuex'],
				output: {
					globals: {
						vue: 'Vue',
						vuex: 'Vuex'
					}
				}
			}
		}
	};
});
