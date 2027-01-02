/*
 * What public/test/index.html found out on somebody's phone. It is only kept in memory, and is gone when
 * nobody has asked for a while, so the phone says all of it again each time.
 */
const told = new Map()

export async function POST(request) {
  const text = await request.text()
  let run
  try { ({run} = JSON.parse(text)) } catch {}
  if (text.length > 60000 || !/^[a-z0-9]{4,12}$/.test(run ?? '')) return new Response(null,{status:400})
  told.delete(run)
  told.set(run,{at:Date.now(),text})
  if (told.size > 30) told.delete(told.keys().next().value)
  return new Response(null,{status:204})
}

export const GET = () => Response.json([...told.values()],{headers:{'cache-control':'no-store'}})
