import esbuild from 'esbuild';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const args = new Set(process.argv.slice(2));
const watch = args.has('--watch');

const outdir = path.join(process.cwd(), 'wwwroot', 'js', 'dist');
if (!existsSync(outdir)) {
  await mkdir(outdir, { recursive: true });
}

/** @type {import('esbuild').BuildOptions} */
const buildOptions = {
  entryPoints: [path.join('wwwroot', 'src', 'app', 'main.ts')],
  outdir,
  bundle: true,
  sourcemap: true,
  minify: false,
  target: ['es2022'],
  format: 'iife',
  platform: 'browser',
  tsconfig: path.join(process.cwd(), 'tsconfig.json'),
  legalComments: 'none',
  define: {
    'process.env.NODE_ENV': JSON.stringify(watch ? 'development' : 'production'),
  },
};

if (watch) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('[frontend] watching...');
} else {
  await esbuild.build(buildOptions);
  console.log('[frontend] built');
}

