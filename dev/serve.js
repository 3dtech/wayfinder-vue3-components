import { createApp } from 'vue';
import { createStore } from 'vuex';


import Dev from './KitchenSink.vue';
import WayfinderVueComponents from '@/entry.esm';
import { loadWayfinder } from '@/entry.esm';

const WF_MAP_TYPE = "2d";
const WF_API = "live";
const DEFAULT_WF_PROJECT = "074292ce1a9d46d5736492d77182c501";
const WF_PROJECT = getQueryParam("project") || DEFAULT_WF_PROJECT;
const customAPI = "http://localhost:3333";

function getQueryParam(name) {
  if (typeof window === "undefined" || !window.location || !window.location.search) {
    return "";
  }

  return new URLSearchParams(window.location.search).get(name) || "";
}

/* global WF_MAP_TYPE WayfinderAPI wayfinder*/
const store = createStore({
  state: {
    count: 0,
    appName: "Wayfinder Vue Components",
    currentPOI: false,
    currentTab: 'groups',
    currentGroup: false,
  },
  mutations: {
    showCount(state) {
      console.log(state.count)
    }
  }
})

loadWayfinder(WF_MAP_TYPE, "dev", "dev", loadVue);

function loadVue() {
  const app = createApp(Dev);
  app.use(store);
  app.use(WayfinderVueComponents, {
    store,
    mapType: WF_MAP_TYPE,
    project: WF_PROJECT,
    env: WF_API,
    apiLocation: customAPI
  });
  app.mount('#app');
}
