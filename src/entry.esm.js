
// Import vue components
import * as components from '@/lib-components/index';
import wayfinderApp from '@/lib-components/app';
import {
  configureWayfinder,
  createWayfinderContext,
  installWayfinderGlobals,
  WAYFINDER_CONTEXT_KEY,
  getWayfinder
} from '@/lib-components/context';
import { createTouchDirective } from '@/lib-components/directives/touch';
import observeVisibility from '@/lib-components/directives/observeVisibility';

// install function executed by app.use()
const install = function installWayfinderVueComponents(app, options = {}) {
  const config = configureWayfinder({
    mapType: options.mapType,
    project: options.project,
    env: options.env,
    apiLocation: options.apiLocation
  });

  Object.entries(components).forEach(([componentName, component]) => {
    app.component(componentName, component);
  });

  if (options.store) {
    wayfinderApp.init(options.store);
  }

  app.provide(WAYFINDER_CONTEXT_KEY, createWayfinderContext());
  installWayfinderGlobals(app, wayfinderApp);
  app.directive('touch', createTouchDirective({
    tapTolerance: options.tapTolerance || 20
  }));
  app.directive('observe-visibility', observeVisibility);
  app.directive('wf-translate', {
    mounted(el, binding) {
      const wayfinder = getWayfinder();
      if (wayfinder) {
        const key = typeof binding.value === 'string' ? binding.value : binding.expression;
        el.setAttribute('data-translation-element', key);
        wayfinder.translator.translateElement(key, el);
      }
    }
  });

  return config;
};

// Create module definition for app.use()
export default install;

// To allow individual component use, export components
// each can be registered via Vue.component()
export * from '@/lib-components/index';
