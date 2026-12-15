/**
 * Run a NestJS lesson sample (TypeScript) for real and print what a lesson may show.
 *
 *   node scripts/check-nest.mjs sample.ts
 *
 * NestJS 12 (ESM only) with reflect-metadata, rxjs, class-validator and class-transformer (dev dependencies). The
 * sample is type-checked with the project's TypeScript (strict, experimentalDecorators, emitDecoratorMetadata) and
 * compiled the way Nest's own CLI would: decorators and `design:paramtypes` metadata included. Type errors print first
 * as `tsc · line N: message` (line numbers of the sample) and the sample still runs. It then runs as an ES module under
 * node_modules/.cache, so `@nestjs/*` resolve; top-level await works. Add `import 'reflect-metadata'` yourself only if
 * the lesson shows it: the checker loads it first anyway.
 *
 * Output: stdout as is, stderr lines as `stderr · …`. Nest's own logger lines lose their colour, pid and timestamp:
 * `[Nest] LOG [RoutesResolver] AppController {/}:`. Durations such as `+3ms` are dropped. A thrown startup error
 * prints its message, not its stack. 30 s limit; the sample must close its app (`await app.close()`) and exit.
 *
 * A sample without an `@nestjs/common` import (quizzes) gets the common Nest imports (decorators, exceptions, pipes,
 * the lifecycle and pipeline interfaces as types, NestFactory, Reflector, APP_*) and
 * `const opts = { logger: false, abortOnError: false } as const` in front of its first line.
 *
 * A sample that imports `pg` gets a fresh database (PGDATABASE set, dropped afterwards) on the throwaway server
 * (default localhost:5499 user lessons, as scripts/check-pg.mjs).
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import ts from 'typescript'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/check-nest.mjs <sample.ts>')
  process.exit(1)
}
const root = resolve(import.meta.dirname, '..')
const raw = readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n')
// Quizzes may leave out the usual imports and `opts`: they are added in front of the first line (same line, so line
// numbers don't move).
const PRELUDE = [
  `import { Injectable, Module, Global, Controller, Get, Post, Put, Delete, Body, Param, Query, Req, Res, Headers, HttpCode, Inject, Optional, Scope, forwardRef, UseGuards, UseInterceptors, UsePipes, UseFilters, Catch, SetMetadata, HttpException, HttpStatus, BadRequestException, UnauthorizedException, ForbiddenException, NotFoundException, ValidationPipe, ParseIntPipe, Logger } from '@nestjs/common';`,
  `import type { CanActivate, ExecutionContext, NestInterceptor, CallHandler, ArgumentsHost, ExceptionFilter, PipeTransform, NestMiddleware, OnModuleInit, OnModuleDestroy, OnApplicationBootstrap, OnApplicationShutdown, DynamicModule } from '@nestjs/common';`,
  `import { NestFactory, Reflector, ModuleRef, APP_GUARD, APP_INTERCEPTOR, APP_PIPE, APP_FILTER } from '@nestjs/core';`,
  `const opts = { logger: false, abortOnError: false } as const;`,
].join(' ')
const src = /from ['"]@nestjs\/common['"]/.test(raw) ? raw : `${PRELUDE} ${raw}`
const cache = join(root, 'node_modules/.cache/nest-check', Math.random().toString(36).slice(2, 10))
mkdirSync(cache, { recursive: true })

const options = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  strictPropertyInitialization: false,
  experimentalDecorators: true,
  emitDecoratorMetadata: true,
  skipLibCheck: true,
  noEmit: true,
  types: ['node'],
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
}

// Type-check in place (inside the cache folder so @nestjs resolves from node_modules).
const tsFile = join(cache, 'sample.ts')
writeFileSync(tsFile, src)
const program = ts.createProgram([tsFile], options)
const diags = ts.getPreEmitDiagnostics(program).filter((d) => d.file?.fileName.replace(/\\/g, '/') === tsFile.replace(/\\/g, '/'))
let output = ''
for (const d of diags) {
  const { line } = d.file.getLineAndCharacterOfPosition(d.start ?? 0)
  output += `tsc · line ${line + 1}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}\n`
}

const js = ts.transpileModule(src, { compilerOptions: { ...options, noEmit: false } }).outputText
writeFileSync(join(cache, 'sample.mjs'), `import 'reflect-metadata'\n${js}`)

let db
const env = { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }
if (/from ['"]pg['"]/.test(src)) {
  const pg = (await import('pg')).default
  const conn = { host: process.env.PGHOST ?? 'localhost', port: Number(process.env.PGPORT ?? 5499), user: process.env.PGUSER ?? 'lessons' }
  db = `check_${Math.random().toString(36).slice(2, 10)}`
  const admin = new pg.Client({ ...conn, database: 'postgres' })
  await admin.connect()
  await admin.query(`create database ${db}`)
  await admin.end()
  Object.assign(env, { PGHOST: conn.host, PGPORT: String(conn.port), PGUSER: conn.user, PGDATABASE: db })
}

const r = spawnSync(process.execPath, ['sample.mjs'], { cwd: cache, env, encoding: 'utf8', timeout: 30000 })
const clean = (s) =>
  s
    .replace(/\x1b\[[0-9;]*m/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/^\[Nest\] \d+\s+- [^ ]+, [^ ]+(?: [AP]M)?\s+/gm, '[Nest] ')
    .replace(/\[Nest\] (\w+)\s+/g, '[Nest] $1 ')
    .replace(/ \+\d+ms$/gm, '')
    .replace(/file:\/\/\/[^\s)]*nest-check\/[a-z0-9]+\//g, '')
const out = clean(r.stdout ?? '')
const err = clean(r.stderr ?? '')
  // A crash prints a stack: keep the message, drop the frames and Node's version line.
  .split('\n')
  .filter((l) => !/^\s+at /.test(l) && !/^Node\.js v\d/.test(l))
output += out
if (err.join('').trim()) output += err.filter((l) => l.trim()).map((l) => `stderr · ${l}`).join('\n') + '\n'
if (r.error) output += `(${r.error.code === 'ETIMEDOUT' ? 'timed out after 30 s' : r.error.message})\n`
else if (r.status) output += `(exit ${r.status})\n`
process.stdout.write(output.trimEnd() + '\n')

if (db) {
  const pg = (await import('pg')).default
  const admin = new pg.Client({ host: env.PGHOST, port: Number(env.PGPORT), user: env.PGUSER, database: 'postgres' })
  await admin.connect()
  await admin.query(`drop database if exists ${db} with (force)`)
  await admin.end()
}
rmSync(cache, { recursive: true, force: true })
