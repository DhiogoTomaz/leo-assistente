// Liga o login com Microsoft (OneDrive): node scripts/microsoft.mjs 00000000-0000-0000-0000-000000000000
// Recebe o "ID do aplicativo (cliente)" do registro no Microsoft Entra (entra.microsoft.com > Registros de aplicativo)
// e grava em MS_ID no js/microsoft.js. Com ele preenchido, o botão "Continuar com Microsoft" aparece.
// O registro precisa de: contas "em qualquer diretório organizacional e contas Microsoft pessoais";
// plataforma "Aplicativo de página única" com https://dhiogotomaz.github.io/leo-assistente/ms.html;
// plataforma "Aplicativos móveis e da área de trabalho" com com.dhiogotomaz.leo://auth;
// permissões delegadas do Microsoft Graph: User.Read, Files.ReadWrite.AppFolder, offline_access, openid, profile, email.
import { readFileSync, writeFileSync } from 'node:fs';
const id = (process.argv[2] || '').trim().toLowerCase();
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) { console.error('Use: node scripts/microsoft.mjs <ID do aplicativo, no formato 00000000-0000-0000-0000-000000000000>'); process.exit(1); }
const js = 'js/microsoft.js', a = readFileSync(js, 'utf8');
if (!/const MS_ID='[^']*';/.test(a)) throw new Error('não achei MS_ID em js/microsoft.js');
writeFileSync(js, a.replace(/const MS_ID='[^']*';/, `const MS_ID='${id}';`));
console.log('Pronto. MS_ID =', id);
