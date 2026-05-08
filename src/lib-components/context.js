export const WAYFINDER_CONTEXT_KEY = Symbol('WayfinderContext');

const state = {
	wayfinder: null,
	config: {
		mapType: undefined,
		project: undefined,
		env: 'cdn',
		apiLocation: 'cdn'
	}
};

export function configureWayfinder(config = {}) {
	state.config = {
		...state.config,
		...config,
		env: config.env || state.config.env || 'cdn',
		apiLocation: config.apiLocation || state.config.apiLocation || 'cdn'
	};
	return state.config;
}

export function getWayfinderConfig() {
	return state.config;
}

export function setWayfinder(wayfinder) {
	state.wayfinder = wayfinder;
	return state.wayfinder;
}

export function getWayfinder() {
	return state.wayfinder;
}

export function createWayfinderContext() {
	return {
		getWayfinder,
		setWayfinder,
		getConfig: getWayfinderConfig,
		configure: configureWayfinder
	};
}

export function installWayfinderGlobals(app, wayfinderApp) {
	const globals = app.config.globalProperties;

	Object.defineProperties(globals, {
		$wayfinder: {
			configurable: true,
			get: getWayfinder,
			set: setWayfinder
		},
		$wayfinderApp: {
			configurable: true,
			value: wayfinderApp
		},
		$WF_MAP_TYPE: {
			configurable: true,
			get: () => state.config.mapType,
			set: (value) => {
				state.config.mapType = value;
			}
		},
		$WF_PROJECT: {
			configurable: true,
			get: () => state.config.project,
			set: (value) => {
				state.config.project = value;
			}
		},
		$WF_ENV: {
			configurable: true,
			get: () => state.config.env,
			set: (value) => {
				state.config.env = value;
			}
		},
		$WF_API: {
			configurable: true,
			get: () => state.config.apiLocation,
			set: (value) => {
				state.config.apiLocation = value;
			}
		}
	});
}

