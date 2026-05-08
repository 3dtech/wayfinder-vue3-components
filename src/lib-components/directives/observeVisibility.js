function notify(binding, visible, entry) {
	if (typeof binding.value === 'function') {
		binding.value(visible, entry);
	}
}

function cleanup(el) {
	if (el.__wfVisibilityObserver) {
		el.__wfVisibilityObserver.disconnect();
		delete el.__wfVisibilityObserver;
	}
}

function observe(el, binding) {
	cleanup(el);

	if (typeof IntersectionObserver === 'undefined') {
		notify(binding, true, null);
		return;
	}

	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			notify(binding, entry.isIntersecting, entry);
		});
	});

	observer.observe(el);
	el.__wfVisibilityObserver = observer;
}

export default {
	mounted: observe,
	updated: observe,
	unmounted: cleanup
};

