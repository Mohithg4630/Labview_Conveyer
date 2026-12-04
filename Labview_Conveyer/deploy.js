const { execSync } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');

const isRelease = process.argv.includes('--release');
const isWin = os.platform() === 'win32';

// =====================================================================
// 1. DYNAMICALLY RESOLVE ADB PATH
// =====================================================================
const homeDir = os.homedir();
let adbCmd = 'adb';

if (isWin) {
  const winAdb = path.join(homeDir, 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
  if (fs.existsSync(winAdb)) adbCmd = `"${winAdb}"`;
} else if (os.platform() === 'darwin') {
  const macAdb = path.join(homeDir, 'Library', 'Android', 'sdk', 'platform-tools', 'adb');
  if (fs.existsSync(macAdb)) adbCmd = `"${macAdb}"`;
} else {
  const linuxAdb = path.join(homeDir, 'Android', 'Sdk', 'platform-tools', 'adb');
  if (fs.existsSync(linuxAdb)) adbCmd = `"${linuxAdb}"`;
}

// =====================================================================
// 2. CUSTOM NODE.JS ASSET SYNC (Replaces `npx cap sync`)
// =====================================================================
function syncAssetsToAndroid() {
  console.log('\n🔄 Manually syncing web assets to Android project...');
  
  // NOTE: Change 'www' to 'dist' if you are using Vite/React/Vue
  const sourceWebDir = path.join(__dirname, 'www'); 
  const targetAndroidDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'assets', 'public');

  if (!fs.existsSync(sourceWebDir)) {
    throw new Error(`Web build directory not found at ${sourceWebDir}. Did the build fail?`);
  }

  // Clear old assets and copy new ones
  if (fs.existsSync(targetAndroidDir)) {
    fs.rmSync(targetAndroidDir, { recursive: true, force: true });
  }
  fs.mkdirSync(targetAndroidDir, { recursive: true });
  fs.cpSync(sourceWebDir, targetAndroidDir, { recursive: true });
  
  console.log('✅ Assets synced successfully!');
}

// =====================================================================
// 3. EXECUTE CUSTOM BUILD & DEPLOY
// =====================================================================
try {
  console.log(`\n🚀 Starting ${isRelease ? 'RELEASE' : 'DEBUG'} Build pipeline...\n`);
  
  // A. Build Web Assets (Replaces `ionic build`)
  // We bypass Ionic CLI and call the underlying bundler directly. 
  // (e.g., 'ng build', 'vite build', or 'react-scripts build')
  const webBuildCmd = isRelease ? 'npm run build --prod' : 'npm run build';
  console.log(`\n📦 Building web assets using: ${webBuildCmd}`);
  execSync(webBuildCmd, { stdio: 'inherit' });
  
  // B. Run our custom Node.js sync function
  syncAssetsToAndroid();
  
  // C. Build the APK via Gradle (Mandatory Android SDK step)
  console.log('\n⚙️ Compiling Android APK via Gradle...');
  const gradleCmd = isWin ? 'gradlew' : './gradlew';
  const assembleTask = isRelease ? 'assembleRelease' : 'assembleDebug';
  execSync(`cd android && ${gradleCmd} ${assembleTask}`, { stdio: 'inherit' });
  
  // D. Push and install to the connected device via ADB
  const apkPath = isRelease 
    ? 'android/app/build/outputs/apk/release/app-release.apk' 
    : 'android/app/build/outputs/apk/debug/app-debug.apk';

  console.log(`\n📱 Installing APK using ADB at: ${adbCmd}\n`);
  execSync(`${adbCmd} install -r ${apkPath}`, { stdio: 'inherit' });
  
  console.log('\n✅ Successfully deployed!\n');
} catch (error) {
  console.error('\n❌ Deployment failed.', error.message);
  process.exit(1);
}