<template>
	<section class="wf-component wf-tab" :class="{'wf-active': isActive}">
		<slot/>
	</section>
</template>

<script>
export default {
	name: 'Tab',
	inject: {
		wfTabs: {
			default: null
		}
	},
	props: {
		name: {
			type: [String, Number],
			default: ''
		}
	},
	data: () => ({
        isActive: false,
        isVisible: true,
    }),
	mounted() {
		if (this.wfTabs) {
			this.wfTabs.register(this);
		}
	},
	beforeUnmount() {
		if (this.wfTabs) {
			this.wfTabs.unregister(this);
		}
	},
	methods: {
	}
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
	.wf-tab {
		overflow: hidden;
		flex-grow: 1;
		flex-shrink: 0;
		width: 100%;
	}

</style>
