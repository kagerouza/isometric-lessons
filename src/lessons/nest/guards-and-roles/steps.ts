import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/guards-and-roles`): type-checked,
 * compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * The listing leaves out the Nest imports and `opts`; the checker adds them. Real HTTP requests on 127.0.0.1 (port 0,
 * never printed). The x-user and x-role headers stand in for a verified token: a real app reads them from a JWT or session.
 */
export const code = `// Nest imports and opts are left out.
const Roles = (...r: string[]) =>
  SetMetadata('roles', r)
const Public = () => SetMetadata('public', true)

@Injectable()
class AuthGuard implements CanActivate {
  constructor(private meta: Reflector) {}
  canActivate(c: ExecutionContext) {
    const on = [c.getHandler(), c.getClass()]
    const get = (k: string) =>
      this.meta.getAllAndOverride(k, on)
    if (get('public')) return true
    const h = c.switchToHttp().getRequest().headers
    if (!h['x-user'])
      throw new UnauthorizedException()
    const need: string[] | undefined = get('roles')
    return !need || need.includes(h['x-role'])
  }
}

@Controller()
@Roles('admin')
class Api {
  @Get('report') report() { return 'report' }
  @Get('health') @Public() health() { return 'ok' }
}
@Module({
  controllers: [Api],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
async function get(path: string, role?: string) {
  const headers: Record<string, string> = role
    ? { 'x-user': 'ana', 'x-role': role } : {}
  const r = await fetch(url + path, { headers })
  const who = role ?? 'nobody'
  console.log(\`\${path} as \${who}: \${r.status}\`)
}
await get('/health')
await get('/report')
await get('/report', 'user')
await get('/report', 'admin')
await app.close()`

/**
 * A plate in the scene. focus: running now · held: waiting, at rest · ok: passed, returned, allowed · cost: rejected,
 * thrown, stripped or leaked · idle: skipped. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The request as it arrives (left pad). */
  left: Plate[]
  leftLabel: string
  /** Nest's layers (middle pad). */
  mid: Plate[]
  midLabel: string
  /** What comes back (right pad). */
  right: Plate[]
  rightLabel: string
}

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })

const OUT = ['/health as nobody: 200', '/report as nobody: 401', '/report as user: 403', '/report as admin: 200']
const upTo = (n: number) => OUT.slice(0, n)

const labels = { leftLabel: 'request', midLabel: 'AuthGuard', rightLabel: 'response' }
const meta = (focus?: 'api' | 'health') => [
  p('m-api', 'Api: admin', focus === 'api' ? 'focus' : 'held'),
  p('m-health', 'health: public', focus === 'health' ? 'focus' : 'held'),
]

export const steps: Step[] = [
  {
    title: 'One guard for every route',
    caption:
      'Registering AuthGuard as an APP_GUARD provider runs it before every handler in the app, and lets Nest inject its dependencies (here, the Reflector). New routes are protected by default.',
    line: 31,
    ...labels,
    left: [],
    mid: [p('m-guard', 'APP_GUARD', 'focus')],
    right: [],
    out: [],
  },
  {
    title: 'Roles and Public are just labels',
    caption:
      'SetMetadata attaches a value to a class or method and does nothing else. @Roles(\'admin\') on Api and @Public() on health are labels the guard will read.',
    line: 4,
    ...labels,
    left: [],
    mid: meta(),
    right: [],
    out: [],
  },
  {
    title: 'A public route',
    caption:
      'GET /health has no headers. The guard reads public from the handler first, then the class, and finds true on health. It returns true: 200, no user needed.',
    line: 13,
    ...labels,
    left: [p('l-req', 'GET /health', 'focus'), p('l-h', 'no headers', 'held')],
    mid: [...meta('health'), p('m-pub', 'public? yes', 'ok')],
    right: [p('r-1', '/health 200', 'ok')],
    out: upTo(1),
  },
  {
    title: 'No user: 401',
    caption:
      'GET /report isn’t public and has no x-user. The guard throws UnauthorizedException, so the answer is 401: you are not logged in. The handler never runs.',
    line: 16,
    ...labels,
    left: [p('l-req', 'GET /report', 'focus'), p('l-h', 'no headers', 'cost')],
    mid: [...meta('api'), p('m-pub', 'public? no', 'held'), p('m-user', 'user? no → 401', 'cost')],
    right: [p('r-2', '/report 401', 'ok')],
    out: upTo(2),
  },
  {
    title: 'Wrong role: 403',
    caption:
      'Now there is a user with role user. Report needs admin, taken from the class. The guard returns false, and Nest turns false into ForbiddenException: 403, logged in but not allowed.',
    line: 18,
    ...labels,
    left: [p('l-req', 'GET /report', 'focus'), p('l-h', 'role: user', 'cost')],
    mid: [...meta('api'), p('m-user', 'user? yes', 'ok'), p('m-role', 'admin? no', 'cost')],
    right: [p('r-3', '/report 403', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Right role: 200',
    caption: 'With role admin every check passes, the guard returns true, and the handler finally runs.',
    line: 50,
    ...labels,
    left: [p('l-req', 'GET /report', 'focus'), p('l-h', 'role: admin', 'ok')],
    mid: [...meta('api'), p('m-user', 'user? yes', 'ok'), p('m-role', 'admin? yes', 'ok')],
    right: [p('r-4', '/report 200', 'ok')],
    out: OUT,
  },
  {
    title: 'Method first, then class',
    caption:
      'getAllAndOverride looks at the handler and then the class and returns the first value it finds. A @Roles on a method replaces the class’s roles. Reading only the class would ignore it.',
    line: 12,
    ...labels,
    left: [],
    mid: [p('m-h', '1. handler', 'focus'), p('m-c', '2. class', 'held'), p('m-first', 'first one wins', 'ok')],
    right: [],
    out: OUT,
  },
  {
    title: 'Every route is closed until opened',
    caption:
      'Because the guard is global, a new controller is protected without anyone remembering to add it. The cost is the @Public() way out: forget it on a health check and the load balancer gets 401.',
    line: 26,
    ...labels,
    left: [],
    mid: [p('m-guard', 'APP_GUARD', 'ok'), ...meta('health')],
    right: OUT.map((o, i) => p(`r-${i + 1}`, o.replace(' as nobody', '').replace(' as user', '').replace(' as admin', ''), 'ok')),
    out: OUT,
  },
]
