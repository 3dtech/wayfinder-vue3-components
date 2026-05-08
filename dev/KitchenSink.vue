<script>
import { mapState } from 'vuex';

export default {
  name: 'KitchenSink',
  computed: {
    ...mapState('wf', [
      'pois',
      'poiGroups',
      'building',
      'template',
      'currentFloor',
      'languages',
      'loaded',
      'poiAdvertisements'
    ]),
    ...mapState(['appName']),
    group() {
      const groups = Object.values(this.poiGroups || {});
      return groups.length > 0 ? groups[0] : null;
    },
    poiOptions() {
      return Object.values(this.pois || {}).slice(0, 40).map((poi) => {
        return {
          key: poi.id,
          label: poi.getName ? poi.getName(this.$store.state.wf.language) : `POI ${poi.id}`,
          raw: poi
        };
      });
    },
    selectedPanel() {
      for (const section of this.sections) {
        const panel = section.items.find((item) => item.id === this.activePanel);
        if (panel) {
          return panel;
        }
      }

      return this.sections[0].items[0];
    },
    flattenedPanels() {
      return this.sections.flatMap((section) => {
        return section.items.map((item) => ({
          ...item,
          section: section.title
        }));
      });
    },
    statusItems() {
      const floorName = this.currentFloor && this.currentFloor.getName
        ? this.currentFloor.getName(this.$store.state.wf.language)
        : 'loading';

      return [
        { label: 'Project', value: this.$WF_PROJECT || 'not set' },
        { label: 'Building', value: this.building ? this.building.name : 'loading' },
        { label: 'Floor', value: floorName },
        { label: 'POIs', value: Object.values(this.pois || {}).length },
        { label: 'Groups', value: Object.values(this.poiGroups || {}).length },
        { label: 'Languages', value: Object.values(this.languages || {}).length }
      ];
    }
  },
  mounted() {
    this.$wayfinderApp.loadPages();
    this.$wayfinderApp.loadMenus();
  },
  methods: {
    setPanel(panel) {
      this.activePanel = panel;
    },
    mapDataLoaded() {
      this.$store.dispatch('wf/SET_FILTERED_POIS', Object.values(this.pois || {}));
      this.selectFirstPOI();
    },
    selectFirstPOI() {
      const pois = Object.values(this.pois || {});
      if (!this.currentPOI && pois.length > 0) {
        this.currentPOI = pois[0];
      }
    },
    setGroup(group) {
      this.currentGroup = group;
      this.$store.dispatch('wf/SET_FILTERED_POIS', group && group.pois ? group.pois : []);
      this.activePanel = 'filtered';
    },
    showPOI(poi) {
      this.currentPOI = poi;
      this.activePanel = 'poi';
      if (this.$refs.map && poi) {
        this.$refs.map.showPOIPopup(poi);
      }
    },
    showPOIPopup(poi) {
      this.currentPOI = poi;
      if (this.$refs.map && poi) {
        this.$refs.map.showPOIPopup(poi);
      }
    },
    reset() {
      this.$store.dispatch('wf/SET_RESET');
      if (this.$refs.map) {
        this.$refs.map.clearPopup();
      }
    },
    resetScroll() {
      if (this.$refs.filteredScroll) {
        this.$refs.filteredScroll.reset();
      }
    },
    menuClicked(page) {
      this.pageSlug = page.slug;
      this.currentPage = page;
    },
    bannerClicked(frame, container) {
      this.lastEvent = `Banner clicked: ${frame.id} / ${container.containerType}`;
    },
    routeSelected(poiA, poiB) {
      this.lastEvent = `Route selected: ${poiA.getName(this.$store.state.wf.language)} -> ${poiB.getName(this.$store.state.wf.language)}`;
    },
    dropdownSelected(option) {
      this.dropdownValue = option.key;
      this.showPOI(option.raw);
    },
    scrollPage() {
      if (this.$refs.page2) {
        this.$refs.page2.scrollToSection(2, 'top', true, 300);
      }
    }
  },
  data() {
    return {
      activePanel: 'overview',
      currentGroup: null,
      currentPOI: null,
      currentPage: null,
      currentTabsExample: 'one',
      dropdownValue: null,
      pageSlug: 'slug',
      lastEvent: '',
      sections: [
        {
          title: 'Core',
          items: [
            { id: 'overview', label: 'Overview' },
            { id: 'map', label: 'Map controls' },
            { id: 'status', label: 'State and time' }
          ]
        },
        {
          title: 'Menus',
          items: [
            { id: 'groups', label: 'Groups' },
            { id: 'subgroups', label: 'Subgroups' },
            { id: 'group-pois', label: 'Group POIs' },
            { id: 'filtered', label: 'Filtered POIs' },
            { id: 'az', label: 'A-Z and alphabet' },
            { id: 'shortcuts', label: 'Shortcuts' }
          ]
        },
        {
          title: 'Content',
          items: [
            { id: 'search', label: 'Search' },
            { id: 'poi', label: 'POI detail' },
            { id: 'route', label: 'Route chooser' },
            { id: 'pages', label: 'Pages and menus' },
            { id: 'banner', label: 'Banner' }
          ]
        },
        {
          title: 'Utilities',
          items: [
            { id: 'dropdown', label: 'DropDown' },
            { id: 'tabs', label: 'Tabs' },
            { id: 'browser', label: 'Browser' }
          ]
        }
      ]
    };
  }
};
</script>

<template>
  <WFApp id="app" class="sink-app">
    <aside class="sink-map">
      <header class="sink-map-header">
        <div>
          <strong>{{ appName }}</strong>
          <span>{{ loaded ? 'SDK loaded' : 'Loading SDK' }}</span>
        </div>
        <button type="button" @click="reset">Reset</button>
      </header>

      <div class="sink-map-stage">
        <WFMap
          ref="map"
          :project="$WF_PROJECT"
          :POIPopupEnabled="true"
          :showPOIPathButton="true"
          @loaded="mapDataLoaded"
          @poiClicked="showPOI"
        />
      </div>

      <div class="sink-map-tools">
        <WFYAH />
        <WFZoomMenu />
        <WFFloorsMenu :currentFloor="currentFloor" />
        <WFFlagsMenu :showFlag="false" :showTitle="true" labelType="native" order="order" />
      </div>
    </aside>

    <nav class="sink-nav" aria-label="Component examples">
      <div class="sink-brand">
        <span>Kitchen Sink</span>
        <small>Wayfinder Vue 3 components</small>
      </div>

      <section v-for="section in sections" :key="section.title" class="sink-nav-section">
        <h2>{{ section.title }}</h2>
        <button
          v-for="item in section.items"
          :key="item.id"
          type="button"
          :class="{ active: activePanel === item.id }"
          @click="setPanel(item.id)"
        >
          {{ item.label }}
        </button>
      </section>
    </nav>

    <main class="sink-main">
      <header class="sink-main-header">
        <div>
          <span class="sink-eyebrow">{{ selectedPanel ? selectedPanel.label : 'Kitchen Sink' }}</span>
          <h1>{{ selectedPanel ? selectedPanel.label : 'Kitchen Sink' }}</h1>
        </div>
        <div class="sink-actions">
          <select v-model="activePanel" aria-label="Select component example">
            <option v-for="item in flattenedPanels" :key="item.id" :value="item.id">
              {{ item.section }} - {{ item.label }}
            </option>
          </select>
          <button type="button" @click="selectFirstPOI">Select first POI</button>
          <button type="button" @click="reset">Reset state</button>
        </div>
      </header>

      <section class="sink-status-grid">
        <div v-for="item in statusItems" :key="item.label" class="sink-status-item">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </div>
      </section>

      <p v-if="lastEvent" class="sink-event">{{ lastEvent }}</p>

      <section v-if="activePanel === 'overview'" class="sink-panel sink-overview">
        <div class="sink-example">
          <h2>Current Wayfinder context</h2>
          <div class="sink-inline">
            <WFClock />
            <WFDate format="ddd. DD. MMM" />
            <WFTranslate k="go_to_floor" :params="['1st floor', '2nd floor']">Go to floor</WFTranslate>
          </div>
        </div>
        <div class="sink-example">
          <h2>Quick selection</h2>
          <WFDropDown
            v-model="dropdownValue"
            :options="poiOptions"
            valueKey="key"
            placeholder="Find a POI"
            @select="dropdownSelected"
          />
        </div>
      </section>

      <section v-if="activePanel === 'map'" class="sink-panel">
        <div class="sink-example">
          <h2>Map companion controls</h2>
          <div class="sink-map-control-row">
            <WFYAH />
            <WFZoomMenu />
            <WFFloorsMenu :currentFloor="currentFloor" @clicked="lastEvent = 'Floor clicked'" />
            <WFFlagsMenu :showFlag="false" :showTitle="true" labelType="native" order="order" />
          </div>
        </div>
      </section>

      <section v-if="activePanel === 'status'" class="sink-panel">
        <div class="sink-example">
          <h2>State-bound utilities</h2>
          <div class="sink-inline">
            <WFClock />
            <WFDate format="HH:mm:ss" />
            <WFDate format="dddd, DD MMMM YYYY" />
          </div>
          <pre>{{ JSON.stringify({ template, currentFloor: currentFloor && currentFloor.id, poiAdvertisements: (poiAdvertisements || []).length }, null, 2) }}</pre>
        </div>
      </section>

      <section v-if="activePanel === 'groups'" class="sink-panel">
        <WFGroupsMenu
          :currentGroup="currentGroup"
          :showDescription="true"
          :showPOIs="true"
          :order="true"
          :showSubGroups="true"
          @clicked="setGroup"
          @poiClicked="showPOIPopup"
        />
      </section>

      <section v-if="activePanel === 'subgroups'" class="sink-panel">
        <WFSubGroupMenu :parent="1" :showPOIs="true" :showParentGroup="true" :showDescription="true" @poiClicked="showPOIPopup" />
      </section>

      <section v-if="activePanel === 'group-pois'" class="sink-panel">
        <WFGroupPOIsMenu :group="group" @clicked="showPOI" />
      </section>

      <section v-if="activePanel === 'filtered'" class="sink-panel">
        <WFScrollableArea ref="filteredScroll">
          <div class="sink-scroll-content">
            <WFFilteredMenu @clicked="showPOI">
              <template #default="slotProps">
                <WFPOI :poi="slotProps.poi" :showAccessibilityPathButton="true" />
                <div class="sink-poi-meta">ROOM ID: {{ slotProps.poi.room_id }}</div>
              </template>
            </WFFilteredMenu>
            <button type="button" @click="resetScroll">Reset scroll</button>
          </div>
        </WFScrollableArea>
      </section>

      <section v-if="activePanel === 'az'" class="sink-panel">
        <div class="sink-grid-two">
          <WFAZMenu @clicked="showPOI" />
          <div>
            <h2>Alphabet filter</h2>
            <WFAlphabet :pois="Object.values(pois || {})" group="12" @clicked="lastEvent = `Alphabet clicked: ${$event}`" />
          </div>
        </div>
      </section>

      <section v-if="activePanel === 'shortcuts'" class="sink-panel">
        <WFScrollableArea>
          <div class="sink-scroll-content">
            <WFShortcutsMenu @clicked="showPOI" />
          </div>
        </WFScrollableArea>
      </section>

      <section v-if="activePanel === 'search'" class="sink-panel">
        <WFSearch :showClearButton="true" @clicked="showPOI" @clear="lastEvent = 'Search cleared'">
          <template #default="slotProps">
            <strong>{{ slotProps.poi.getName('en') }}</strong>
          </template>
        </WFSearch>
      </section>

      <section v-if="activePanel === 'poi'" class="sink-panel">
        <div v-if="currentPOI" class="sink-example">
          <WFPOI
            :poi="currentPOI"
            :showLogo="true"
            :showDescription="true"
            :showAccessibilityPathButton="true"
            :showDistance="true"
            :showPath2Text="false"
            :showPathTime="true"
            :showAds="true"
            :showPathStepCount="true"
          />
        </div>
        <div v-else class="sink-empty">Select a POI from any menu or search example.</div>
      </section>

      <section v-if="activePanel === 'route'" class="sink-panel">
        <WFRouteChooser @showPath="routeSelected" />
      </section>

      <section v-if="activePanel === 'pages'" class="sink-panel">
        <div class="sink-grid-two">
          <div>
            <h2>Menu</h2>
            <WFMenu container="default" @clicked="menuClicked" />
            <WFPageMenu container="default" :currentPage="currentPage" @clicked="menuClicked" />
          </div>
          <div>
            <h2>Page</h2>
            <WFPage ref="pages" :pid="currentPage ? parseInt(currentPage.id) : 0" defaultTab="map">
              <template #tabs>
                <WFTab name="map">
                  <div class="sink-tab-fill">Map content slot</div>
                </WFTab>
                <WFTab name="contacts">
                  <div class="sink-tab-fill">Contacts content slot</div>
                </WFTab>
              </template>
            </WFPage>
            <button type="button" @click="scrollPage">Scroll second page</button>
            <WFPage container="klaasitoostus" ref="page2" />
          </div>
        </div>
      </section>

      <section v-if="activePanel === 'banner'" class="sink-panel sink-banner-panel">
        <WFBanner template="default" container="screensaver" :playOnBoot="true" @clicked="bannerClicked" />
      </section>

      <section v-if="activePanel === 'dropdown'" class="sink-panel">
        <div class="sink-example sink-narrow">
          <WFDropDown
            v-model="dropdownValue"
            :options="poiOptions"
            valueKey="key"
            placeholder="Choose a POI"
            clearSearchOnSelect
            @select="dropdownSelected"
            @clear="lastEvent = 'DropDown cleared'"
          />
        </div>
      </section>

      <section v-if="activePanel === 'tabs'" class="sink-panel">
        <div class="sink-example">
          <div class="sink-segmented">
            <button type="button" :class="{ active: currentTabsExample === 'one' }" @click="currentTabsExample = 'one'">One</button>
            <button type="button" :class="{ active: currentTabsExample === 'two' }" @click="currentTabsExample = 'two'">Two</button>
            <button type="button" :class="{ active: currentTabsExample === 'three' }" @click="currentTabsExample = 'three'">Three</button>
          </div>
          <div class="sink-tabs-frame">
            <WFTabs :activeTab="currentTabsExample" animate="horizontal" @tabChanged="lastEvent = `Tab changed: ${currentTabsExample}`">
              <WFTab name="one"><div class="sink-tab-fill">First tab content</div></WFTab>
              <WFTab name="two"><div class="sink-tab-fill">Second tab content</div></WFTab>
              <WFTab name="three"><div class="sink-tab-fill">Third tab content</div></WFTab>
            </WFTabs>
          </div>
        </div>
      </section>

      <section v-if="activePanel === 'browser'" class="sink-panel">
        <WFBrowser src="https://docs.google.com/spreadsheets/d/e/2PACX-1vSppH80saUz9eIllJ_jOLbvC9XN5kJM7mMSFGNzPLXJ1mXr1_2LDIXBCCPOqhAh_hNyMN9RQ6uGekWz/pubhtml" />
      </section>
    </main>
  </WFApp>
</template>

<style>
html,
body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  font-family: Arial, Helvetica, sans-serif;
  background: #f6f7f9;
  color: #1f252d;
}

button {
  font: inherit;
}

#app,
.sink-app {
  width: 100%;
  height: 100%;
}

.sink-app {
  display: grid;
  grid-template-columns: minmax(360px, 40vw) 230px minmax(420px, 1fr);
  min-height: 100vh;
  overflow: hidden;
}

.sink-map {
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-width: 0;
  background: #111;
}

.sink-map-header {
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 1rem;
  color: #fff;
  background: rgba(17, 17, 17, 0.92);
}

.sink-map-header div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.sink-map-header span {
  color: #c9d0d8;
  font-size: 0.8rem;
}

.sink-map-header button,
.sink-actions button,
.sink-panel button,
.sink-segmented button {
  min-height: 2.25rem;
  padding: 0 0.8rem;
  border: 1px solid #c9d0d8;
  border-radius: 0.35rem;
  background: #fff;
  color: #1f252d;
  cursor: pointer;
}

.sink-map-stage {
  position: relative;
  min-height: 0;
}

.sink-map-tools {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  left: 0.75rem;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  pointer-events: none;
}

.sink-map-tools > * {
  pointer-events: auto;
}

.sink-map-tools .wf-yah {
  width: 4rem;
  height: 4rem;
}

.sink-map-tools .wf-zoommenu,
.sink-map-tools .wf-floors-menu {
  position: static;
}

.sink-map-tools .wf-zoommenu {
  margin-left: auto;
}

.sink-nav {
  overflow-y: auto;
  border-right: 1px solid #d9dee5;
  background: #fff;
}

.sink-brand {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem;
  border-bottom: 1px solid #e2e6ec;
}

.sink-brand span {
  font-size: 1.1rem;
  font-weight: 700;
}

.sink-brand small,
.sink-eyebrow {
  color: #66717f;
  font-size: 0.8rem;
}

.sink-nav-section {
  padding: 0.85rem;
  border-bottom: 1px solid #edf0f3;
}

.sink-nav-section h2 {
  margin: 0 0 0.5rem;
  color: #66717f;
  font-size: 0.72rem;
  letter-spacing: 0;
  text-transform: uppercase;
}

.sink-nav-section button {
  display: block;
  width: 100%;
  min-height: 2.1rem;
  margin: 0.15rem 0;
  padding: 0 0.65rem;
  border: 0;
  border-radius: 0.35rem;
  background: transparent;
  color: #25313d;
  text-align: left;
  cursor: pointer;
}

.sink-nav-section button.active {
  background: #e7f1ec;
  color: #11613f;
  font-weight: 700;
}

.sink-main {
  min-width: 0;
  overflow-y: auto;
  padding: 1rem;
}

.sink-main-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.sink-main-header h1 {
  margin: 0.15rem 0 0;
  font-size: 1.6rem;
  line-height: 1.2;
}

.sink-actions,
.sink-inline,
.sink-map-control-row,
.sink-segmented {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.sink-actions select {
  display: none;
  min-height: 2.25rem;
  max-width: 16rem;
  padding: 0 0.5rem;
  border: 1px solid #c9d0d8;
  border-radius: 0.35rem;
  background: #fff;
}

.sink-status-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.65rem;
  margin-bottom: 1rem;
}

.sink-status-item,
.sink-example,
.sink-panel {
  border: 1px solid #d9dee5;
  border-radius: 0.45rem;
  background: #fff;
}

.sink-status-item {
  min-width: 0;
  padding: 0.75rem;
}

.sink-status-item span {
  display: block;
  color: #66717f;
  font-size: 0.75rem;
}

.sink-status-item strong {
  display: block;
  overflow: hidden;
  margin-top: 0.2rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sink-event {
  margin: 0 0 1rem;
  padding: 0.75rem 0.9rem;
  border-left: 4px solid #2e7d5b;
  background: #edf8f2;
}

.sink-panel {
  min-height: 420px;
  padding: 1rem;
}

.sink-overview,
.sink-grid-two {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.sink-example {
  padding: 1rem;
}

.sink-example h2,
.sink-panel h2 {
  margin: 0 0 0.75rem;
  font-size: 1rem;
}

.sink-scroll-content {
  padding: 0 0 3rem;
}

.sink-poi-meta {
  padding: 0.4rem 0.75rem 0.75rem;
  color: #66717f;
  font-size: 0.8rem;
}

.sink-empty {
  padding: 2rem;
  color: #66717f;
  text-align: center;
}

.sink-banner-panel {
  min-height: 520px;
}

.sink-narrow {
  max-width: 28rem;
}

.sink-tabs-frame {
  height: 260px;
  margin-top: 1rem;
  border: 1px solid #d9dee5;
  overflow: hidden;
}

.sink-tab-fill {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 180px;
  padding: 1rem;
  background: #f0f4f7;
}

.sink-segmented button.active {
  border-color: #2e7d5b;
  background: #e7f1ec;
  color: #11613f;
}

.sink-panel .wf-scrollable {
  width: 100%;
  height: 520px;
}

.sink-panel .wf-search {
  min-height: 520px;
}

.sink-panel .wf-qr {
  width: 10rem;
  height: 10rem;
  margin: auto;
  position: absolute;
  top: 50%;
  left: 50%;
  margin-top: -5rem;
  margin-left: -5rem;
}

.wf-poi-image {
  height: 5rem;
  width: 5rem;
  background-size: contain;
}

.wf-poi-popup {
  box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.2);
}

.wf-poi-popup .wf-poi-popup-content {
  border: 1px solid #ccc;
}

pre {
  overflow: auto;
  padding: 0.75rem;
  background: #f6f7f9;
}

@media (max-width: 1180px) {
  .sink-app {
    grid-template-columns: minmax(320px, 45vw) minmax(420px, 1fr);
  }

  .sink-nav {
    display: none;
  }

  .sink-actions select {
    display: block;
  }
}

@media (max-width: 820px) {
  .sink-app {
    display: flex;
    flex-direction: column;
    overflow: auto;
  }

  .sink-map {
    min-height: 460px;
  }

  .sink-main {
    overflow: visible;
  }

  .sink-main-header,
  .sink-overview,
  .sink-grid-two {
    display: block;
  }

  .sink-status-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
