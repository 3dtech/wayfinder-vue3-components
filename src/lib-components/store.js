/* global WayfinderAPI, Logistics */
import { getWayfinder } from './context';

function clone(obj) {
	return Object.assign(Object.create(Object.getPrototypeOf(obj)), obj);
}

function freezeGroup(g, skip) {
	g = clone(g);
	Object.defineProperty(g, 'parent', { configurable: false });
	Object.defineProperty(g, 'color', { configurable: false });
	Object.defineProperty(g, 'desciptions', { configurable: false });
	Object.defineProperty(g, 'childGroups', { configurable: false });
	Object.defineProperty(g, 'names', { configurable: false });

	if (skip) {
		delete g.pois;
	}
	else if (g.pois) {
		g.pois = g.pois.map(p => freezePOI(p, true));
	}


	return g;
}

function freezeNode(n, skip) {
	n = clone(n);
	delete n.floor;
	delete n.pois;

	if (skip) {
		delete n.neighbours;
	}
	else if (n.neighbours) {
		n.neighbours = n.neighbours.map((n) => freezeNode(n, true));
	}

	Object.defineProperty(n, 'neighbours', { configurable: false });

	return n;
}
var freezeProps = ["floor", "groupNames", "settings", "names", "descriptions", "advertisements", "meshNode", "submesh", "canvasBoard", "poiComponent", "wayfinder", "engine", "open", "attributes"]
function freezePOI(p, skip) {
	p = clone(p);
	for (let f in freezeProps) {
		if (typeof p[freezeProps[f]] !== "undefined") {
			Object.defineProperty(p, freezeProps[f], { configurable: false });
		}
	}

	p.node = freezeNode(p.node);

	if (skip) {
		delete p.groups;
	}
	else if (p.groups) {
		p.groups = p.groups.map((g) => freezeGroup(g, true));
	}

	p.wayfinder = undefined;
	p.engine = undefined;
	p.poiComponent = undefined;
	p.object = undefined;
	p.submesh = undefined;
	p.meshNode = undefined;
	p.floor = freezeFloor(p.floor, true);

	return p;
}

function freezeFloor(f, skip) {
	let _f = clone(f);

	delete _f.nodes;
	delete _f.node3D;

	Object.defineProperty(_f, 'names', { configurable: false });

	if (skip) {
		delete _f.pois;
	}
	else if (_f.pois) {
		_f.pois = _f.pois.map(p => freezePOI(p));
	}

	_f.freezed = true;

	return _f;
}

function createInitialState() {
	return {
		buildings: [],
		floors: [],
		pois: [],
		poiGroups: [],
		loaded: false,
		language: '',
		languages: [],
		shortcuts: [],
		filteredPOIs: [],
		currentPOI: false,
		currentTab: null,
		currentGroup: false,
		searchVisible: false,
		currentFloor: null,
		currentBuilding: null,
		building: null,
		yahLogo: '',
		banners: null,
		landscape: false,
		portrait: false,
		mobile: false,
		maxInActivity: 30,
		reset: 0,
		pages: {},
		menus: {},
		poiAdvertisements: [],
		template: {}
	};
}

function camelize(str) {
	let strs = str.split(".");
	str = strs[strs.length - 1];
	str = str.replaceAll("-", " ");
	return str.replace(/(?:^\w|[A-Z]|\b\w)/g, function (word, index) {
		return index === 0 ? word.toLowerCase() : word.toUpperCase();
	}).replace(/\s+/g, '');
}

function refreshFromWayfinder(state) {
	const wayfinder = getWayfinder();

	if (typeof wayfinder === 'undefined' || !wayfinder) {
		return;
	}

	if (wayfinder.getLanguage) {
		state.language = Object.freeze(wayfinder.getLanguage());
	}

	if (wayfinder.building && wayfinder.getCurrentBuilding) {
		state.floors = wayfinder.getCurrentBuilding().getSortedFloors().map(f => f.copy());
	}

	if (wayfinder.getLanguages) {
		state.languages = Object.freeze(Object.values(wayfinder.getLanguages()).reverse());
	}

	if (wayfinder.getPOIGroups) {
		let groups = wayfinder.getPOIGroups();
		let shortcuts = [];
		let g;
		Object.keys(groups).forEach(key => {
			if (parseInt(groups[key].showInTopMenu)) {
				g = freezeGroup(groups[key]);
				g.pois = g.pois.map(p => freezePOI(p));
				shortcuts.push(Object.freeze(g));
			}
		});

		state.shortcuts = shortcuts.sort((a, b) => {
			return -(a.order - b.order);
		});
	}

	if (wayfinder.getBuildings) {
		let buildings = wayfinder.getBuildings();
		let _buildings = {};
		Object.keys(buildings).forEach(b => {
			_buildings[b] = buildings[b].copy();
		});
		state.buildings = _buildings;
	}

	if (wayfinder.getCurrentBuilding) {
		let _building = wayfinder.getCurrentBuilding();
		if (_building) {
			state.building = _building.copy();
		}
	}

	if (typeof WayfinderAPI !== 'undefined' && wayfinder.settings) {
		state.yahLogo = 'url(' + WayfinderAPI.getURL("images", "get", wayfinder.settings.getInt('kiosk.you-are-here-image', 0)) + ')';
	}

	if (Array.isArray(wayfinder.poisArray)) {
		state.pois = Object.freeze(wayfinder.poisArray.map(p => {
			return freezePOI(p);
		}));
	}

	if (wayfinder.poiGroups) {
		let groups = wayfinder.poiGroups;
		let _groups = [];
		let group;
		for (let g in groups) {
			group = freezeGroup(groups[g]);
			group.pois = groups[g].pois.map(p => freezePOI(p));
			_groups.push(group);
		}
		state.poiGroups = Object.freeze(_groups);
	}

	if (wayfinder.getFilteredAdvertisements) {
		state.banners = Object.assign({}, Object.freeze(wayfinder.getFilteredAdvertisements()));
	}

	if (wayfinder.settings && wayfinder.settings.data) {
		const wfSettings = wayfinder.settings;
		for (let s in wfSettings.data) {
			if (s.indexOf("template.default") === 0) {
				state.template[camelize(s)] = wfSettings.get(s);
			}
		}
	}

	if (Array.isArray(wayfinder.poiAdvertisements)) {
		state.poiAdvertisements = Object.freeze(wayfinder.poiAdvertisements.map(p => {
			return Object.freeze(p);
		}));
	}
}

export default {
	namespaced: true,
	state: createInitialState,
	getters: {
		xLanguage: (state) => {
			return state.language;
		},
		xFloors: (state) => {
			return state.floors;
		},
		xLanguages: (state) => {
			return state.languages;
		},
		xShortcuts: (state) => {
			return state.shortcuts;
		},
		xBuildings: (state) => {
			return state.buildings;
		},
		xBuilding: (state) => {
			return state.building;
		},
		xYahLogo: (state) => {
			return state.yahLogo;
		},
		xPOIs: state => {
			return state.pois;
		},
		xTopics: (state) => {
			return state.poiGroups;
		},
		xBanners: (state) => {
			return state.banners;
		},
		xTemplateSettings: (state) => {
			return state.template;
		},
		xPOIAdvertisements: (state) => {
			return state.poiAdvertisements;
		},
		freezePOI: (state) => (p) => {
			return freezePOI(p);
		},
		freezeGroup: (state) => (p) => {
			return freezeGroup(p);
		},
		freezeFloor: (state) => (f) => {
			return freezeFloor(f);
		}
	},
	mutations: {
		SET_POI: (state, poi) => {
			state.currentPOI = poi;
		},
		SET_TAB: (state, tab) => {
			state.currentTab = tab;
		},
		SET_GROUP: (state, group) => {
			state.currentGroup = group ? Object.freeze(group) : group;
		},
		SET_SHOW_SEARCH: (state, visible) => {
			state.searchVisible = visible;
		},
		SET_NEW_RESET: (state) => {
			state.reset = state.reset + 1;
			state.currentPOI = false;
			state.currentGroup = false;
		},
		SET_LANDSCAPE: (state, landscape) => {
			state.landscape = landscape;
		},
		SET_PORTRAIT: (state, portrait) => {
			state.portrait = portrait;
		},
		SET_MOBILE: (state, mobile) => {
			state.mobile = mobile;
		},
		SET_INACTIVITY_TIME: (state, time) => {
			state.maxInActivity = time;
		},
		SET_CURRENT_FLOOR: (state, floor) => {
			state.currentFloor = floor;
		},
		SET_CURRENT_BUILDING: (state, building) => {
			state.currentBuilding = building;
		},
		SET_FILTERED_POIS: (state, pois) => {
			state.filteredPOIs = pois;
		},
		SET_PAGES: (state, pages) => {
			state.pages = pages;
		},
		SET_MENUS: (state, menus) => {
			state.menus = menus;
		},
		RESET: (state, pois) => {
			state.reset = Date.now();
		},
		LOADED: (state, val) => {
			state.loaded = val;
		},
		REFRESH_FROM_WAYFINDER: (state) => {
			refreshFromWayfinder(state);
		}
	},
	actions: {
		SET_CURRENT_POI: (context, poi) => {
			context.commit('SET_POI', Object.freeze(poi));
		},
		SET_CURRENT_TAB: (context, tab) => {
			context.commit('SET_TAB', tab);
		},
		SET_CURRENT_GROUP: (context, group) => {
			context.commit('SET_GROUP', group ? Object.freeze(group) : group);
		},
		SHOW_SEARCH: (context, visible) => {
			context.commit('SET_SHOW_SEARCH', visible);
		},
		SET_RESET: (context) => {
			context.commit('SET_NEW_RESET');
		},
		SET_LANDSCAPE: (context, landscape) => {
			context.commit('SET_LANDSCAPE', landscape);
		},
		SET_PORTRAIT: (context, portrait) => {
			context.commit('SET_PORTRAIT', portrait);
		},
		SET_INACTIVITY_TIME: (context, time) => {
			context.commit('SET_INACTIVITY_TIME', time);
		},
		SET_MOBILE: (context, mobile) => {
			context.commit('SET_MOBILE', mobile);
		},
		SET_CURRENT_FLOOR: (context, floor) => {
			context.commit('SET_CURRENT_FLOOR', Object.freeze(floor));
		},
		SET_CURRENT_BUILDING: (context, building) => {
			context.commit('SET_CURRENT_BUILDING', Object.freeze(building));
		},
		SET_FILTERED_POIS: (context, pois) => {
			pois = pois.map(p => {
				return Object.freeze(p);
			});
			context.commit('SET_FILTERED_POIS', pois);
		},
		LOAD_PAGES: (context) => {
			Logistics.getJSON(WayfinderAPI.getURL("pages", "getAll", []), null, function (data) {
				if (data && data.data) {
					context.commit('SET_PAGES', Object.freeze(data.data));
				}
			});
		},
		LOAD_MENUS: (context) => {
			Logistics.getJSON(WayfinderAPI.getURL("menus", "getAll", []), null, function (data) {
				if (data && data.data) {
					context.commit('SET_MENUS', Object.freeze(data.data));
				}
			});
		},
		SET_TEMPLATE_SETTINGS: (context) => {

		},
		LOADED: (context, val) => {
			context.commit('LOADED', val);
		},
		REFRESH_FROM_WAYFINDER: (context) => {
			context.commit('REFRESH_FROM_WAYFINDER');
		}
	}
};
