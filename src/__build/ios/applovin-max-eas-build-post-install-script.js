const path = require('path');

const fs = require('fs');

const { spawn } = require('child_process');

console.log('eas-build-post-install-script: Starting...');

if (process.platform !== 'darwin') {
  console.log('eas-build-post-install-script: This script is intended to be run on a macOS environment.');
} else {
  const sourcePath = 'src/__build/ios/';
  const scriptFileName = 'AppLovinQualityServiceSetup-ios.rb';
  const newPath = path.join(process.cwd(), 'ios', scriptFileName);
  // Copy the file to the ios folder
  fs.copyFileSync(path.join(process.cwd(), sourcePath, scriptFileName), newPath);

  const dataListener = (data) => {
    const output = data.toString();
    console.log(output);

    if (output.includes('Please select a target:')) {
      // Select all targets
      scriptProcess.stdin.write('4\n');
      scriptProcess.stdin.end();
      console.log('Target selected');
    }
  };

  // Run the Ruby script using `spawn`
  const scriptProcess = spawn('ruby', [newPath], {
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  scriptProcess.stdout.on('data', dataListener);
  scriptProcess.on('error', (err) => {
    console.error('Failed to start subprocess:', err);
  });
  // Handle script exit
  scriptProcess.on('exit', (code) => {
    console.log('Script succesfully executed');
    console.log(`Script finished execution with code: ${code}`);
  });
  scriptProcess.on('close', () => {
    console.log('Stream closed.');
  });
}
