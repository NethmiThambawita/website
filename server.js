import {pages,groups} from './catalog.js'
const routes=new Set(['/',...Object.keys(pages).map(key=>'/'+key)])
for(const [key,items] of Object.entries(groups)){
  for(const [slug] of items) routes.add('/'+key+'/'+slug)
}
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

const types = {html:'text/html', css:'text/css', js:'text/javascript', jpg:'image/jpeg', png:'image/png'}
const port = Number(process.env.PORT || 3001)
const server = createServer(async (req,res)=>{
  const path = req.url.split('?')[0]
  const file = routes.has(path.replace(/\/$/,'') || '/') ? '/index.html' : path
  if (!/^\/(index\.html|site\.js|style\.css|assets\/[\w-]+\.(jpg|png))$/.test(file)) {
    return res.writeHead(404).end()
  }
  try {
    const data = await readFile(new URL('.'+file, import.meta.url))
    res.writeHead(200, {'Content-Type':types[file.split('.').pop()]}).end(data)
  } catch {
    res.writeHead(404).end()
  }
})

function start(candidate) {
  server.once('error', error => {
    if (error.code === 'EADDRINUSE' && !process.env.PORT && candidate < port + 10) {
      console.warn(`Port ${candidate} is busy. Trying ${candidate + 1}.`)
      return start(candidate + 1)
    }
    console.error(error.code === 'EADDRINUSE'
      ? `Port ${candidate} is busy. Set PORT to an available port and restart.`
      : error.message)
    process.exitCode = 1
  })
  server.listen(candidate)
}

server.once('listening', () => {
  console.log('AstraNex running at http://localhost:' + server.address().port)
})
start(port)

