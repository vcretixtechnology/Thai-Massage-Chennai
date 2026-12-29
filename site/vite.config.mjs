import {readdirSync} from 'node:fs'
import {resolve} from 'node:path'
const input=readdirSync(import.meta.dirname).filter(f=>f.endsWith('.html')).map(f=>resolve(import.meta.dirname,f))
export default {base:'./',build:{target:'es2022',rolldownOptions:{input}}}
