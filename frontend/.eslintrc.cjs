module.exports = {
	extends: ['../configs/eslint/vue.cjs'],
	ignorePatterns: [
		'node_modules',
		'dist',
		'build',
		'**/*.test.ts',
		'**/*.spec.ts',
	],
}
