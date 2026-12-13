// Liga o login com Google no app do iPhone: node scripts/google-ios.mjs 1234-abc.apps.googleusercontent.com
// Recebe o ID do cliente OAuth do tipo "iOS" (Google Cloud > APIs e serviços > Credenciais, ID do pacote com.dhiogotomaz.leo)
// e grava em dois lugares: GG_IOS em js/conta-nuvem.js e o esquema de URL de retorno no Info.plist do app.
import { readFileSync, writeFileSync } from 'node:fs';
const id = (process.argv[2] || '').trim();
const m = /^([0-9]+-[a-z0-9]+)\.apps\.googleusercontent\.com$/.exec(id);
if (!m) { console.error('Use: node scripts/google-ios.mjs <número>-<código>.apps.googleusercontent.com'); process.exit(1); }
const esquema = 'com.googleusercontent.apps.' + m[1];
const js = 'js/conta-nuvem.js', a = readFileSync(js, 'utf8');
if (!/const GG_IOS='[^']*';/.test(a)) throw new Error('não achei GG_IOS em js/conta-nuvem.js');
writeFileSync(js, a.replace(/const GG_IOS='[^']*';/, `const GG_IOS='${id}';`));
const pl = 'ios/App/App/Info.plist', b = readFileSync(pl, 'utf8');
if (!/<string>com\.googleusercontent\.apps\.[^<]*<\/string>/.test(b)) throw new Error('não achei o esquema do Google no Info.plist');
writeFileSync(pl, b.replace(/<string>com\.googleusercontent\.apps\.[^<]*<\/string>/, `<string>${esquema}</string>`));
console.log('Pronto. GG_IOS =', id, '| esquema de URL =', esquema);
