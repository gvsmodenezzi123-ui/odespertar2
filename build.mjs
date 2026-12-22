// Empacota os módulos locais no HTML para abrir por file://, sem dependências.
import { readFileSync, writeFileSync } from 'node:fs'
const root = new URL('.', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')
const modules = ['clock', 'input', 'world', 'audio', 'sound', 'pool', 'combat', 'enemies', 'rooms', 'simulation', 'art', 'view', 'stick', 'main']
const code = modules.map(name => {
  const src = read('src/' + name + '.mjs')
  return '// ' + name + '.mjs\n' + src.replace(/^import .+$/gm, '').replace(/^export /gm, '')
}).join('\n')
const script = "<script>\n(() => {\n'use strict'\n" + code + '\n})()\n</script>'
writeFileSync(new URL('index.html', root), read('shell.html').replace(/<script type="module".*<\/script>/, () => script))
