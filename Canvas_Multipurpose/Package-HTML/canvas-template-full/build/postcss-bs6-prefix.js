const VAR_REF = /var\(\s*(--[\w-]+)/g;

module.exports = (opts = {}) => {
	const prefix = opts.prefix || 'bs-';
	const ownLayer = opts.ownLayer || 'custom';
	const marker = `--${prefix}`;
	const keep = opts.keep || [];

	const insideOwnLayer = (node) => {
		for (let parent = node.parent; parent; parent = parent.parent) {
			if (parent.type === 'atrule' && parent.name === 'layer' && parent.params.trim() === ownLayer) {
				return true;
			}
		}
		return false;
	};

	return {
		postcssPlugin: 'bs6-scoped-prefix',
		OnceExit(root) {
			const names = new Set();
			const collect = (name) => {
				if (!name.startsWith(marker) && !keep.some((k) => name.startsWith(k))) {
					names.add(name);
				}
			};

			root.walkDecls((decl) => {
				if (insideOwnLayer(decl)) {
					return;
				}
				if (decl.prop.startsWith('--')) {
					collect(decl.prop);
				}
				for (const match of decl.value.matchAll(VAR_REF)) {
					collect(match[1]);
				}
			});
			root.walkAtRules('property', (rule) => {
				if (!insideOwnLayer(rule)) {
					collect(rule.params.trim());
				}
			});

			const rename = (name) => (names.has(name) ? `--${prefix}${name.slice(2)}` : name);

			root.walkDecls((decl) => {
				if (decl.prop.startsWith('--')) {
					decl.prop = rename(decl.prop);
				}
				if (decl.value.includes('var(')) {
					decl.value = decl.value.replace(VAR_REF, (match, name) => match.replace(name, rename(name)));
				}
			});
			root.walkAtRules('property', (rule) => {
				rule.params = rename(rule.params.trim());
			});
		},
	};
};

module.exports.postcss = true;
