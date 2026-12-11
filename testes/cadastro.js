// Lê ferramentas.js e confere a consistência do cadastro com as pastas.
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = () => {
  const raiz = path.join(__dirname, '..'), s = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(raiz, 'ferramentas.js'), 'utf8'), s);
  const f = s.self.FERRAMENTAS;
  for (const x of f) {
    if (x.status === 'disponivel' && !fs.existsSync(path.join(raiz, 'ferramentas', x.id, 'index.html')))
      throw new Error('Ferramenta disponível sem página: ' + x.id);
  }
  if (new Set(f.map(x => x.id)).size !== f.length) throw new Error('id repetido no cadastro');
  return { total: f.length, especialidades: new Set(f.map(x => x.especialidade)).size, pediatria: f.filter(x => x.especialidade === 'Pediatria').length };
};
