const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const keystoreDir = path.join(__dirname, '..', 'credentials');
const keystorePath = path.join(keystoreDir, 'khanemoallem.jks');
const propsPath = path.join(keystoreDir, 'keystore.properties');

fs.mkdirSync(keystoreDir, { recursive: true });

if (!fs.existsSync(keystorePath)) {
  const javaHome = process.env.JAVA_HOME;
  const keytool = javaHome
    ? path.join(javaHome, 'bin', 'keytool')
    : 'keytool';
  const cmd =
    `"${keytool}" -genkeypair -v -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 ` +
    `-keystore "${keystorePath}" -alias khanemoallem ` +
    `-storepass khanemoallem123 -keypass khanemoallem123 ` +
    `-dname "CN=KhaneMoallem, OU=Mobile, O=KhaneMoallem, L=Tehran, ST=Tehran, C=IR"`;
  execSync(cmd, { stdio: 'inherit', shell: true });
}

fs.writeFileSync(
  propsPath,
  [
    'storePassword=khanemoallem123',
    'keyPassword=khanemoallem123',
    'keyAlias=khanemoallem',
    `storeFile=${keystorePath.replace(/\\/g, '/')}`,
    '',
  ].join('\n'),
  'utf8'
);

console.log('keystore ready:', keystorePath);
