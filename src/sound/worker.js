import { worked } from './worked.js'

/* Beside the page, where nobody sees how long it takes. */
addEventListener('message',({data:rate}) => {
  for (const one of worked(rate)) postMessage(one,one[1].map(side => side.buffer))
  close()
})
