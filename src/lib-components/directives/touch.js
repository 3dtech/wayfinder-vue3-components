function callBinding(binding, event) {
	if (typeof binding.value === 'function') {
		binding.value(event);
	}
}

function removeTouchHandlers(el, arg) {
	if (!el.__wfTouchHandlers || !el.__wfTouchHandlers[arg]) {
		return;
	}

	el.__wfTouchHandlers[arg].forEach(({ event, handler }) => {
		el.removeEventListener(event, handler);
	});
	delete el.__wfTouchHandlers[arg];
}

function addTouchHandlers(el, binding, tolerance) {
	const arg = binding.arg || 'tap';
	removeTouchHandlers(el, arg);

	el.__wfTouchHandlers = el.__wfTouchHandlers || {};
	let startPoint = null;
	const handlers = [];

	if (arg === 'start') {
		const handler = (event) => callBinding(binding, event);
		el.addEventListener('pointerdown', handler);
		handlers.push({ event: 'pointerdown', handler });
	}
	else if (arg === 'end') {
		const handler = (event) => callBinding(binding, event);
		el.addEventListener('pointerup', handler);
		el.addEventListener('pointercancel', handler);
		handlers.push({ event: 'pointerup', handler }, { event: 'pointercancel', handler });
	}
	else if (arg === 'tap') {
		const onStart = (event) => {
			startPoint = {
				x: event.clientX,
				y: event.clientY
			};
		};
		const onEnd = (event) => {
			if (!startPoint) {
				return;
			}

			const deltaX = Math.abs(event.clientX - startPoint.x);
			const deltaY = Math.abs(event.clientY - startPoint.y);
			startPoint = null;

			if (deltaX <= tolerance && deltaY <= tolerance) {
				callBinding(binding, event);
			}
		};
		const onCancel = () => {
			startPoint = null;
		};

		el.addEventListener('pointerdown', onStart);
		el.addEventListener('pointerup', onEnd);
		el.addEventListener('pointercancel', onCancel);
		handlers.push(
			{ event: 'pointerdown', handler: onStart },
			{ event: 'pointerup', handler: onEnd },
			{ event: 'pointercancel', handler: onCancel }
		);
	}

	el.__wfTouchHandlers[arg] = handlers;
}

export function createTouchDirective(options = {}) {
	const tolerance = options.tapTolerance || 20;

	return {
		mounted(el, binding) {
			addTouchHandlers(el, binding, tolerance);
		},
		updated(el, binding) {
			addTouchHandlers(el, binding, tolerance);
		},
		unmounted(el, binding) {
			removeTouchHandlers(el, binding.arg || 'tap');
		}
	};
}

