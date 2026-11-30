// Playwright can exit successfully when selected tests are skipped. A successful
// process is necessary, but actual, non-retried passes are also required.
// A browser test of behavior introduced by the revision under test carries this tag.
// The previous binary cannot pass it, so only the rollback-compatibility profile leaves it
// out, and records which tests it left out; every candidate profile still requires it.
export const CANDIDATE_BEHAVIOR_TAG = '@candidate-behavior';

/**
 * Informative measurements (UX audit, phase A): they report and never approve, so a full run leaves them out.
 * They run only through a filtered diagnostic run that names them.
 */
export const INFORMATIVE_MEASUREMENT_TAG = '@ux-audit-fase-a';

/**
 * Titles excluded from a browser run: demo and real Google need their own profiles, and the informative
 * measurements run only when a diagnostic filter asks for them.
 */
export const browserGrepInvert = (rollback, diagnostic = null) =>
	['Reserva pública - modo demo', 'Google Auth', ...(rollback ? [CANDIDATE_BEHAVIOR_TAG] : []),
		...(diagnostic ? [] : [INFORMATIVE_MEASUREMENT_TAG])].join('|');

/**
 * The only tests an engine may skip, each a limit of the local fixture rather than of the product, and each
 * skipped by its own condition with its reason. Nothing else may be skipped, in any engine.
 */
export const DECLARED_SKIPS = {
	webkit: [
		{ file: 'booking-embed.spec.ts', title: 'recovers a committed booking after a lost response and shares policy with the native page' },
		{ file: 'request-transport.spec.ts', title: 'browser fixture transport preserves Secure loopback cookies without inventing authentication or following redirects' }
	]
};

export function assertBrowserReport(report, { engine = 'chromium' } = {}) {
	const declared = DECLARED_SKIPS[engine] ?? [];
	const stats = report?.stats;
	if (!stats || !Number.isSafeInteger(stats.expected) || stats.expected < 1 ||
		stats.unexpected !== 0 || !Number.isSafeInteger(stats.skipped) || stats.skipped > declared.length || stats.flaky !== 0 ||
		!Array.isArray(report.errors) || report.errors.length || !Array.isArray(report.suites))
		throw new Error('Browser verification requires actual passes without missing, failed, skipped, interrupted or flaky tests.');
	let passed = 0;
	let skipped = 0;
	function visit(suites) {
		for (const suite of suites) {
			if (!Array.isArray(suite.specs)) throw new Error('Incomplete browser suite report.');
			for (const spec of suite.specs) {
				if (spec.ok !== true || !Array.isArray(spec.tests) || !spec.tests.length)
					throw new Error('Incomplete browser test report.');
				for (const test of spec.tests) {
					if (test.expectedStatus === 'skipped') {
						const isDeclared = declared.some((limit) => limit.file === spec.file && limit.title === spec.title);
						const ownReason = Array.isArray(test.annotations) && test.annotations.some((note) => note?.type === 'skip' && typeof note.description === 'string' && note.description.trim());
						if (!isDeclared || !ownReason || test.status !== 'skipped' || !Array.isArray(test.results) || test.results.length !== 1 || test.results[0].status !== 'skipped')
							throw new Error('Browser verification contains a skipped test that is not a declared limit of this engine.');
						skipped++;
						continue;
					}
					if (test.expectedStatus !== 'passed' || test.status !== 'expected' ||
						!Array.isArray(test.results) || test.results.length !== 1 ||
						test.results[0].status !== 'passed' || test.results[0].retry !== 0 ||
						!Array.isArray(test.results[0].errors) || test.results[0].errors.length)
						throw new Error('Browser verification contains a missing, failed, skipped, interrupted or retried test.');
					passed++;
				}
			}
			visit(suite.suites ?? []);
		}
	}
	visit(report.suites);
	if (passed !== stats.expected || skipped !== stats.skipped) throw new Error('Browser pass count does not match the actual test results.');
	return passed;
}
