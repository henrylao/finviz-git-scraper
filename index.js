const regions = 'sec,geo,sec_all'.split(',')
const horizons = 'd1,w1,w4,w13,w26,w52,ytd'.split(',')

const urlFilenames = []

for (const region of regions) {
  const map = `https://finviz.com/api/maps/base/${region}`
  urlFilenames.push([
    map,
    `map-${region}.json`,
    '.name == "Root" and (.children | length) > 0',
  ])
  for (const horizon of horizons) {
    const perf = `https://finviz.com/api/map_perf?t=${region}&st=${horizon}`
    urlFilenames.push([
      perf,
      `perf-${region}-${horizon}.json`,
      '(.nodes | length) > 0 and (.subtype | type) == "string"',
    ])
  }
}

console.log('#!/usr/bin/env bash')
console.log('set -euo pipefail')
console.log("trap 'rm -f -- *.json.tmp' EXIT")
console.log('')
console.log('fetch() {')
console.log('  local url="$1" filename="$2" check="$3"')
console.log('  curl -fsSL --retry 3 --retry-delay 2 "$url" | jq -e . > "${filename}.tmp"')
console.log('  jq -e "$check" "${filename}.tmp" > /dev/null')
console.log('  mv "${filename}.tmp" "$filename"')
console.log('  echo "$filename"')
console.log('}')
console.log('')

for (const [url, filename, check] of urlFilenames) {
  console.log(`fetch "${url}" ${filename} '${check}'`)
  console.log('sleep 2')
}
