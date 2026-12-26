const fs = require('fs').promises;
const path = require('path');
const v8toIstanbul = require('v8-to-istanbul');
const reports = require('istanbul-reports');
const { createContext } = require('istanbul-lib-report');
const { createCoverageMap } = require('istanbul-lib-coverage');

const coverageDir = path.join(process.cwd(), 'coverage/temp'); // Playwright v8 coverage
const istanbulCoverageDir = path.join(process.cwd(), 'coverage/frontend'); // Final report output

async function convertCoverage() {
  // Exit if no coverage data exists
  try {
    await fs.access(coverageDir);
  } catch {
    console.log('No coverage data found.');
    process.exitCode = 1;
    return;
  }

  const coverageMap = createCoverageMap();
  const files = await fs.readdir(coverageDir);

  for (const file of files) {
    if (!file.endsWith('.json')) continue;

    const v8Coverage = JSON.parse(await fs.readFile(path.join(coverageDir, file), 'utf-8'));

    for (const entry of v8Coverage) {
      if (!entry.url || !entry.source) continue;

      // Skip non-JS files, node_modules, or external URLs (except localhost)
      let pathname;
      try {
        pathname = entry.url.startsWith('http') || entry.url.startsWith('file://')
          ? new URL(entry.url).pathname
          : entry.url;
      } catch {
        pathname = entry.url;
      }

      if (!pathname.endsWith('.js') ||
          (entry.url.startsWith('http') && !entry.url.includes('localhost')) ||
          entry.url.includes('node_modules')) {
        console.warn(`Skipping file: ${entry.url}`);
        continue;
      }

      // Handle Windows file paths
      const filePath = entry.url.startsWith('file://')
        ? pathname.replace(/^\/([a-zA-Z]:)/, '$1') // /C:/path -> C:/path
        : pathname;

      try {
        const converter = v8toIstanbul("public/" + filePath, 0, { source: entry.source });
        await converter.load();
        converter.applyCoverage(entry.functions);
        coverageMap.merge(converter.toIstanbul());
      } catch (err) {
        console.warn(`Skipping coverage for ${entry.url}: ${err.message}`);
      }
    }
  }

  if (!Object.keys(coverageMap.data).length) {
    console.log('No coverage data was converted.');
    process.exitCode = 1;
    return;
  }

  // Ensure output directory exists
  try {
    await fs.access(istanbulCoverageDir);
  } catch {
    await fs.mkdir(istanbulCoverageDir, { recursive: true });
  }

  // Generate HTML and lcov reports
  const context = createContext({ dir: istanbulCoverageDir, coverageMap });
  ['html', 'lcovonly'].forEach(type => reports.create(type).execute(context));

    // Retrieve coverage for my Update Recipe feature
    const targetFile = coverageMap.files().find(
        file => path.basename(file) === 'lim-yi-xuan.js'
    );

    if (!targetFile) {
        console.error('Update Recipe coverage data not found.');
        process.exitCode = 1;
        return;
    }

    const summary = coverageMap
        .fileCoverageFor(targetFile)
        .toSummary().data;

    // Define minimum coverage thresholds
    const thresholds = {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 80
    };

    // Store metrics that do not meet the threshold
    let belowThreshold = [];

    console.log('\nFrontend Coverage: lim-yi-xuan.js');

    // Check each coverage metric
    for (const [metric, threshold] of Object.entries(thresholds)) {
        const covered = summary[metric].pct;

        console.log(`${metric}: ${covered}% (minimum ${threshold}%)`);

        if (covered < threshold) {
            belowThreshold.push(
                `${metric}: ${covered}% (below ${threshold}%)`
            );
        }
    }

    // Display threshold results
    if (belowThreshold.length > 0) {
        console.error('\nX Coverage threshold NOT met:');

        belowThreshold.forEach(msg => console.error(` - ${msg}`));

        process.exitCode = 1;
    } else {
        console.log('\n✓ All coverage thresholds met.');
    }

  console.log(`Coverage report generated in ${istanbulCoverageDir}`);
}

convertCoverage();