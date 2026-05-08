import store from './store';

let wfStore;
export default {
    init(_store) {
        if (!_store.hasModule || !_store.hasModule('wf')) {
            _store.registerModule('wf', store);
        }
        wfStore = _store;
    },
    loadPages() {
        wfStore.dispatch('wf/LOAD_PAGES');
    },
    loadMenus() {
        wfStore.dispatch('wf/LOAD_MENUS');
    }
}
