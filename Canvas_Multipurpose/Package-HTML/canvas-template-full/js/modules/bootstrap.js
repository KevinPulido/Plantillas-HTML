CNVS.Bootstrap = function() {
	var __core = SEMICOLON.Core;

	return {
		init: function(selector) {
			__core.requireBootstrap({
				class: 'has-plugin-bootstrap',
				event: 'pluginBootstrapReady'
			});
		}
	};
}();
