# wayfinder-vue3-components
VueJS UI components for 3dwayfinder floor plan SDK.
Uses Vuex to make the SDK data bindable.
[Read more](https://3dwayfinder.com).

# Installation
Include 3dwayfinder SDK into your HTML head.
### Install with npm

    npm install @3dwayfinder/wayfinder-vue3-components

### Add into main.js

    import { createApp } from 'vue'
    import { createStore } from 'vuex'
    import WayfinderVueComponents from '@3dwayfinder/wayfinder-vue3-components';
    import '@3dwayfinder/wayfinder-vue3-components/style.css';

### Create a store or use a existing one. 3DWayfinder creates namespaced ('wf') store itself.

    const store = createStore({
        state: {
            appName: "Wayfinder Vue Components",
            currentPOI: null,
        },
        mutations: {
            setPOI (state, poi) {
            state.currentPOI = poi;
            },
        },
        actions: {
                setPOI : (context, poi) => {
                    context.commit('setPOI',  Object.freeze(poi));
                },
        }
    })
### Set which map type is used

    const WF_MAP_TYPE = "2d"; // "3d"

### Load wayfinder and the vuex store. Notice that wayfinder is passed a little differently than usual. This is because wayfinder needs Vuex as a dependency.

    const app = createApp(App);
    app.use(store);
    app.use(WayfinderVueComponents, {
        store,
        mapType: WF_MAP_TYPE,
        project: 'demo',
        env: 'cdn',
        apiLocation: 'cdn'
    });
    app.mount('#app');

# Usage
You need to change the project argument from **demo** to your **project ID** (a long hash found in the admin area in Projects page)

    <script>
        import { WFMap } from '@3dwayfinder/wayfinder-vue3-components'

        export default {
            name: 'app',
            components: {
                WFMap,
            },
            methods: {
                mapLoaded () {
                    console.log('mapLoaded')
                },
		        onMapPOIClick (poi) {
                    console.log('onMapPOIClick', poi)
                }
            }
        }
    </script>

    <template>
	    <div id="app">
		    <div class="map-area-container">
                <WFMap project="demo" @poiClicked="onMapPOIClick" @loaded="mapLoaded" ref="map"/>
            </div>
        </div>
    </template>

# Components

[Components](./COMPONENTS.md)
