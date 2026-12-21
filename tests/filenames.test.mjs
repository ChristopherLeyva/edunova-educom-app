import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

test('Git filenames match component conventions and relative imports exactly, including case', () => {
  const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).trim().split('\n');
  const known = new Set(files);
  for (const file of files) {
    if (file.startsWith('components/') && file.endsWith('.tsx')) {
      assert.match(path.basename(file), /^[a-z0-9]+(?:-[a-z0-9]+)*\.component\.tsx$/, file);
    }
    if (file.startsWith('utils/') && file.endsWith('.ts')) assert.match(path.basename(file), /^[a-z0-9]+(?:-[a-z0-9]+)*\.ts$/, file);
    if (!/\.(?:ts|tsx|js|mjs)$/.test(file)) continue;
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(/(?:from\s*|import\s*\(|jest\.mock\(\s*)['"](\.[^'"]+)['"]/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), match[1]));
      const candidates = [target, ...['.ts', '.tsx', '.js', '.mjs', '/index.ts', '/index.tsx'].map(suffix => target + suffix)];
      assert.ok(candidates.some(candidate => known.has(candidate)), `${file}: unresolved or incorrectly cased ${match[1]}`);
    }
  }
});

test('required utility entries exist and application identifiers stay English', async () => {
  const { default: ts } = await import('typescript');
  const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n');
  assert.ok(files.includes('utils/storage.ts'));assert.ok(files.includes('utils/validators.ts'));
  // Quoted wire names are test data. Only AST Identifier nodes below are rejected.
  const wireFieldNames=new Set(['dni','studentNombre','fecha','justificableHasta','fechaFalta','estado','nota','fotoUrl','motivoRechazo','titulo','cuerpo','tipo','canal','motivo']);
  for(const file of files.filter(file=>/^(app|components|constants|hooks|screens|services|store|types|utils|tests)\//.test(file)&&/\.(ts|tsx|js|mjs)$/.test(file))) {
    const source=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);
    function visit(node) {
      if(ts.isIdentifier(node)) assert.ok(!wireFieldNames.has(node.text),`${file}: internal identifier ${node.text}; map external keys using string literals`);
      ts.forEachChild(node,visit);
    }
    visit(source);
  }
});
