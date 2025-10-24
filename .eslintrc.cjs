module.exports = {
	extends: ['./configs/eslint/base.cjs'],
	ignorePatterns: [
		'node_modules',
		'dist',
		'build',
		'coverage',
		'.husky',
		'.vscode',
		'*.config.js',
		'*.config.ts',
	],
}
