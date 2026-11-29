import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const htmlPages = [
  'index.html',
  'login.html',
  'dashboard.html',
  'daily-activity.html',
  'transactions.html',
  'add-income.html',
  'add-expense.html',
  'udhaar-given.html',
  'udhaar-taken.html',
  'udhaar-manager.html',
  'budget.html',
  'analytics.html',
  'savings.html',
  'money-diary.html',
  'settings.html',
];

const rollupInputs = Object.fromEntries(
  htmlPages
    .filter((file) => fs.existsSync(path.resolve(__dirname, file)))
    .map((file) => [file.replace('.html', ''), path.resolve(__dirname, file)]),
);

export default defineConfig(() => {
  return {
    appType: 'mpa' as const,
    build: {
      rollupOptions: {
        input: rollupInputs,
      },
    },
    plugins: [
      {
        name: 'copy-static-wallet-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          for (const dirName of ['css', 'js', 'assets']) {
            const srcDir = path.resolve(__dirname, dirName);
            const targetDir = path.resolve(distDir, dirName);
            if (fs.existsSync(distDir) && fs.existsSync(srcDir)) {
              fs.cpSync(srcDir, targetDir, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
