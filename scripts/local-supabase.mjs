// A throwaway Supabase for the sync tests: real Postgres, Supabase Auth and PostgREST on this machine,
// with the app's own migrations. Needs Linux x64 and Postgres 15+ installed. No Docker, no cloud project.
import { spawn, spawnSync } from 'node:child_process'
import { createHash, createHmac } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, request } from 'node:http'
import { createServer as createTcpServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PORT = 54321
const DB_PORT = 54329
const AUTH_PORT = 54330
const REST_PORT = 54331
const SMTP_PORT = 54332
const KEY = 'sb_publishable_local'
const JWT_SECRET = 'local-test-secret-that-protects-nothing-at-all'

const CACHE = '.local-supabase'
const DOWNLOADS = [
  {
    file: 'postgrest.tar.xz',
    url: 'https://github.com/PostgREST/postgrest/releases/download/v13.0.7/postgrest-v13.0.7-linux-static-x86-64.tar.xz',
    sha256: '4153f81ccc40e7b735edc89cd84b49da25ba27eb37d57c7f6a82c9005a0b762b',
  },
  {
    file: 'auth.tar.gz',
    url: 'https://github.com/supabase/auth/releases/download/v2.180.0/auth-v2.180.0-x86.tar.gz',
    sha256: '3fe064281f5cf7bda94251a3bd9e87a690d081381d9ea93b1491163735209e2e',
  },
]

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: 'utf8', ...options })
  if (result.status !== 0) throw new Error(`${command} failed: ${result.error ?? ''}${result.stdout}${result.stderr}`)
  return result.stdout
}

async function download({ file, url, sha256 }) {
  const path = join(CACHE, file)
  if (!existsSync(path)) {
    // curl rather than fetch, so HTTPS_PROXY is honoured.
    run('curl', ['-fsSL', '--retry', '3', '-o', path, url])
  }
  const actual = createHash('sha256').update(readFileSync(path)).digest('hex')
  if (actual !== sha256) {
    rmSync(path)
    throw new Error(`${file} has the wrong checksum: ${actual}`)
  }
  run('tar', ['xf', path, '-C', CACHE])
}

function postgresBin() {
  const root = '/usr/lib/postgresql'
  const version = existsSync(root) && readdirSync(root).map(Number).filter((v) => v >= 15).sort((a, b) => b - a)[0]
  if (!version) throw new Error('Postgres 15 or newer is needed (apt install postgresql)')
  return join(root, String(version), 'bin')
}

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
function jwt(claims) {
  const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ exp: Math.floor(Date.now() / 1000) + 86400, ...claims })}`
  return `${body}.${createHmac('sha256', JWT_SECRET).update(body).digest('base64url')}`
}

mkdirSync(CACHE, { recursive: true })
await Promise.all(DOWNLOADS.map(download))

const bin = postgresBin()
const data = mkdtempSync(join(tmpdir(), 'pr-supabase-'))
chmodSync(data, 0o777)
// Postgres refuses to run as root, which is what containers usually are.
const asPostgres = process.getuid?.() === 0 ? ['setpriv', '--reuid=postgres', '--regid=postgres', '--clear-groups'] : []
const pg = (command, args) => {
  const [first, ...rest] = [...asPostgres, join(bin, command), ...args]
  return run(first, rest, { cwd: data })
}

const children = []
let stopping = false
function stop(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) child.kill()
  try {
    pg('pg_ctl', ['-D', join(data, 'db'), '-m', 'immediate', 'stop'])
  } catch {
    // Already down.
  }
  rmSync(data, { recursive: true, force: true })
  process.exit(code)
}
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())

function start(command, env) {
  const child = spawn(command, [], { env: { PATH: process.env.PATH, ...env }, stdio: ['ignore', 'ignore', 'inherit'] })
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`${command} stopped with code ${code}`)
      stop(1)
    }
  })
  children.push(child)
}

try {
  pg('initdb', ['-D', join(data, 'db'), '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--no-sync'])
  pg('pg_ctl', ['-D', join(data, 'db'), '-w', '-l', join(data, 'log'), '-o', `-p ${DB_PORT} -k ${data} -h 127.0.0.1 -c fsync=off`, 'start'])
  const sql = (text) =>
    run('psql', ['-h', '127.0.0.1', '-p', String(DB_PORT), '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q'], { input: text })

  // The roles and default grants a hosted project starts with.
  sql(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    create role authenticator login noinherit;
    grant anon, authenticated, service_role to authenticator;
    create role supabase_auth_admin login createrole;
    create schema auth authorization supabase_auth_admin;
    alter role supabase_auth_admin set search_path = auth;
    grant usage on schema auth to anon, authenticated, service_role;
    grant create on database postgres to supabase_auth_admin;
    grant usage on schema public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  `)

  const authEnv = {
    API_EXTERNAL_URL: `http://127.0.0.1:${PORT}/auth/v1`,
    GOTRUE_API_HOST: '127.0.0.1',
    PORT: String(AUTH_PORT),
    GOTRUE_SITE_URL: 'http://127.0.0.1:4173',
    GOTRUE_DB_DRIVER: 'postgres',
    DATABASE_URL: `postgres://supabase_auth_admin@127.0.0.1:${DB_PORT}/postgres?sslmode=disable`,
    GOTRUE_DB_MIGRATIONS_PATH: join(CACHE, 'migrations'),
    GOTRUE_JWT_SECRET: JWT_SECRET,
    GOTRUE_JWT_AUD: 'authenticated',
    GOTRUE_JWT_DEFAULT_GROUP_NAME: 'authenticated',
    GOTRUE_JWT_ADMIN_ROLES: 'service_role',
    GOTRUE_JWT_EXP: '3600',
    GOTRUE_PASSWORD_MIN_LENGTH: '8',
    GOTRUE_SMTP_HOST: '127.0.0.1',
    GOTRUE_SMTP_PORT: String(SMTP_PORT),
    GOTRUE_SMTP_ADMIN_EMAIL: 'pr@example.com',
    GOTRUE_SMTP_MAX_FREQUENCY: '1ms',
    GOTRUE_RATE_LIMIT_EMAIL_SENT: '1000',
    GOTRUE_MAILER_OTP_LENGTH: '6',
    GOTRUE_MAILER_TEMPLATES_CONFIRMATION: `http://127.0.0.1:${PORT}/templates/confirm-sign-up.html`,
    GOTRUE_MAILER_TEMPLATES_RECOVERY: `http://127.0.0.1:${PORT}/templates/reset-password.html`,
    GOTRUE_LOG_LEVEL: 'fatal',
  }
  run(join(CACHE, 'auth'), ['migrate'], { env: { PATH: process.env.PATH, ...authEnv } })
  for (const file of readdirSync('supabase/migrations').sort()) sql(readFileSync(join('supabase/migrations', file), 'utf8'))

  start(join(CACHE, 'auth'), authEnv)
  start(join(CACHE, 'postgrest'), {
    PGRST_DB_URI: `postgres://authenticator@127.0.0.1:${DB_PORT}/postgres`,
    PGRST_DB_SCHEMAS: 'public',
    PGRST_DB_ANON_ROLE: 'anon',
    PGRST_JWT_SECRET: JWT_SECRET,
    PGRST_DB_MAX_ROWS: '1000',
    PGRST_SERVER_HOST: '127.0.0.1',
    PGRST_SERVER_PORT: String(REST_PORT),
    PGRST_LOG_LEVEL: 'crit',
  })

  // Catches the emails Auth sends. Tests read them back from /mail/<address>.
  const inbox = new Map()
  createTcpServer((socket) => {
    let buffer = ''
    let to = ''
    let inBody = false
    socket.on('error', () => undefined)
    socket.write('220 local\r\n')
    socket.on('data', (chunk) => {
      buffer += chunk
      for (;;) {
        const end = buffer.indexOf(inBody ? '\r\n.\r\n' : '\r\n')
        if (end < 0) return
        const text = buffer.slice(0, end)
        buffer = buffer.slice(end + (inBody ? 5 : 2))
        if (inBody) {
          inBody = false
          // Undo quoted-printable line wrapping, which could split a code.
          inbox.set(to, [...(inbox.get(to) ?? []), text.replaceAll('=\r\n', '')])
          socket.write('250 ok\r\n')
        } else if (/^DATA/i.test(text)) {
          inBody = true
          socket.write('354 go\r\n')
        } else if (/^QUIT/i.test(text)) socket.end('221 bye\r\n')
        else {
          to = /^RCPT TO:<(.+?)>/i.exec(text)?.[1] ?? to
          socket.write('250 ok\r\n')
        }
      }
    })
  }).listen(SMTP_PORT, '127.0.0.1')

  // Stands in for Supabase's gateway: routes by path, handles CORS and turns the publishable key into the anon role.
  const cors = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': '*, authorization',
    'access-control-allow-methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'access-control-expose-headers': '*',
  }
  createServer((incoming, outgoing) => {
    if (incoming.method === 'OPTIONS') return outgoing.writeHead(204, cors).end()
    const template = /^\/templates\/([\w-]+\.html)$/.exec(incoming.url ?? '')?.[1]
    if (template) return outgoing.end(readFileSync(join('supabase/templates', template)))
    const address = /^\/mail\/(.+)$/.exec(incoming.url ?? '')?.[1]
    if (address) return outgoing.end(JSON.stringify(inbox.get(decodeURIComponent(address)) ?? []))
    const [, service, path] = /^\/(auth|rest)\/v1(\/.*)$/.exec(incoming.url ?? '') ?? []
    if (!service) return outgoing.writeHead(404, cors).end()
    const headers = { ...incoming.headers }
    if (headers.authorization === `Bearer ${KEY}`) delete headers.authorization
    const upstream = request(
      { host: '127.0.0.1', port: service === 'auth' ? AUTH_PORT : REST_PORT, method: incoming.method, path, headers },
      (response) => {
        const kept = Object.entries(response.headers).filter(([name]) => !name.startsWith('access-control-'))
        outgoing.writeHead(response.statusCode ?? 502, { ...Object.fromEntries(kept), ...cors })
        response.pipe(outgoing)
      },
    )
    upstream.on('error', () => {
      if (!outgoing.headersSent) outgoing.writeHead(502, cors)
      outgoing.end()
    })
    incoming.pipe(upstream)
  }).listen(PORT, '127.0.0.1')

  writeFileSync(join(CACHE, 'service-role.jwt'), jwt({ role: 'service_role' }))
  console.log(`Local Supabase on http://127.0.0.1:${PORT}`)
} catch (error) {
  console.error(error)
  stop(1)
}
