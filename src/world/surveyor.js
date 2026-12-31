import { survey } from './survey.js'

/* Does the survey beside the page. Lists of numbers are handed over, not copied. */
const lists = found => ArrayBuffer.isView(found) ? [found.buffer] : typeof found === 'object' ? Object.values(found).flatMap(lists) : []
for (const [name,found] of survey()) postMessage([name,found],lists(found))
close()
