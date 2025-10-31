#!/usr/bin/env node

/**
 * This script is used to reset the project to a blank state.
 * It deletes or moves the /app, /components, /hooks, /scripts, and /constants directories to /app-example based on user input and creates a new /app directory with an index.tsx and _layout.tsx file.
 * You can remove the `reset-project` script from package.json and safely delete this file after running it.
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';

const root = process.cwd();
const oldDirs = ['app', 'components', 'hooks', 'constants', 'scripts'];
const exampleDir = 'app-example';
const newAppDir = 'app';
const exampleDirPath = path.join(root, exampleDir);

const indexContent = `import { Text, View } from 'react-native';

export default function Index() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Edit app/index.tsx to get started</Text>
    </View>
  );
}`;

const layoutContent = `import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Home' }} />
    </Stack>
  );
}`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const moveDirectories = (userInput: string): void => {
  const shouldMove = userInput === 'y';
  
  // Create app-example directory if it doesn't exist
  if (shouldMove && !fs.existsSync(exampleDirPath)) {
    fs.mkdirSync(exampleDirPath);
  }

  oldDirs.forEach((dir) => {
    const sourcePath = path.join(root, dir);
    
    if (fs.existsSync(sourcePath)) {
      if (shouldMove) {
        const targetPath = path.join(exampleDirPath, dir);
        console.log(`Moving ${dir} to ${exampleDir}/${dir}`);
        
        // Create parent directory if it doesn't exist
        const parentDir = path.dirname(targetPath);
        if (!fs.existsSync(parentDir)) {
          fs.mkdirSync(parentDir, { recursive: true });
        }
        
        // Move directory
        fs.renameSync(sourcePath, targetPath);
      } else {
        console.log(`Deleting ${dir}`);
        fs.rmSync(sourcePath, { recursive: true, force: true });
      }
    }
  });

  // Create new app directory
  const newAppPath = path.join(root, newAppDir);
  if (!fs.existsSync(newAppPath)) {
    fs.mkdirSync(newAppPath);
  }

  // Create index.tsx
  fs.writeFileSync(path.join(newAppPath, 'index.tsx'), indexContent);
  
  // Create _layout.tsx
  fs.writeFileSync(path.join(newAppPath, '_layout.tsx'), layoutContent);

  console.log('\nProject reset complete!');
  console.log(`- New app directory created at /${newAppDir}`);
  if (shouldMove) {
    console.log(`- Old files moved to /${exampleDir}`);
  }
  console.log('\nYou can now start editing the app in the /app directory.');
  console.log('Run `npm start` to see your changes.');
  
  process.exit(0);
};

rl.question(
  'Do you want to move existing files to /app-example instead of deleting them? (Y/n): ',
  (answer) => {
    const userInput = answer.trim().toLowerCase() || 'y';
    rl.close();
    moveDirectories(userInput);
  }
);
