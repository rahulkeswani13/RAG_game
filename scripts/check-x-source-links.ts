import { IN_THE_WILD_CALLOUTS, PUBLISHED_WEIGHTS, xSourceUrl } from '../src/content/in-the-wild'

/** Online editorial check; deliberately separate from offline content validation and CI. */
const urls = [...new Set([
  ...IN_THE_WILD_CALLOUTS.map(({ sourceUrl }) => sourceUrl),
  ...PUBLISHED_WEIGHTS.map(({ url }) => url),
  xSourceUrl('README.md'),
  xSourceUrl('home-mixer/params/param.rs'),
  xSourceUrl('xai-value-model/scoring.rs'),
  xSourceUrl('LICENSE'),
].map((url) => url.split('#')[0]!))]

let failures = 0
for (const url of urls) {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'text/html', 'User-Agent': 'RAG-Quest-source-check' },
      signal: AbortSignal.timeout(20_000),
    })
    await response.body?.cancel()
    if (response.status !== 200) {
      console.error(`${response.status} ${url}`)
      failures += 1
    } else {
      console.log(`200 ${url}`)
    }
  } catch (error) {
    console.error(`ERROR ${url}: ${error instanceof Error ? error.message : String(error)}`)
    failures += 1
  }
}

if (failures > 0) process.exitCode = 1
else console.log(`Checked ${urls.length} pinned X source files.`)
