import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DnsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dns.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'working now' },
          { swatch: 'bg-macro', label: 'in flight / stored' },
          { swatch: 'bg-micro', label: 'found / cache hit' },
          { swatch: 'bg-webapi', label: 'no such name' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step) => <Scene step={step} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              <Term>DNS</Term> is a distributed lookup table from names to records. An <Term>authoritative</Term>{' '}
              server holds the real answer for its zone. A <Term>recursive resolver</Term> does the walking for you:
              root servers point to <Code>.test</Code>, which points to the zone’s server. Every answer comes with a{' '}
              <Term>TTL</Term>, and every layer that sees it (the resolver, your OS, your browser) may keep it that
              long. That is why most lookups never leave your machine.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Question and answer">
                one UDP datagram each way, usually. The question names a record type: A for IPv4, AAAA for IPv6, CNAME,
                MX, TXT.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="TTL">
                seconds an answer may be cached. Short TTLs let you move a site quickly; long TTLs save lookups.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="NXDOMAIN">
                a real answer meaning the name does not exist (response code 3). Resolvers cache it too.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A cached answer costs nothing: no packet, no round trip, until its TTL runs out.',
                'IP literals are not looked up at all; dns.lookup returns them as they are.',
                'dns.lookup uses the operating system (hosts file, OS cache) on the libuv threadpool; dns.resolve* sends real DNS queries and skips the hosts file.',
                'Changing a DNS record takes effect for each client only when its cached copy expires.',
                'No reply and a refused port are failures; NXDOMAIN is an answer.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="What was observed, what was explained">
                The console, the bytes and the query count are real: the sample is its own DNS server. The recursive walk
                through root and TLD servers is explained, not run; the sample answers authoritatively on 127.0.0.1.
              </Trap>
              <Trap title="Lower the TTL before you move">
                If a record has a one-day TTL, clients may keep the old address for a day after you change it. Lower the
                TTL a day ahead, move, then raise it again.
              </Trap>
              <Trap title="dns.lookup can block your threadpool">
                <Code>dns.lookup</Code> runs on the four-thread libuv pool, shared with <Code>fs</Code> and{' '}
                <Code>crypto</Code>. Slow lookups can stall file reads. <Code>dns.resolve4</Code> uses the network and
                doesn’t.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="dns.lookup is given two IP addresses. What comes back?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="An IP literal needs no lookup: Node recognises it and returns it as is, with its family (4 or 6). No question is sent anywhere."
              />
              <Quiz
                filename="predict.js"
                question="A cache keeps answers for their TTL of 300 seconds. Which lookups hit at these times?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="t=0 misses and caches until 300. 100 and 299 hit. At exactly 300 the entry has expired (expires > now is false), so it misses and caches until 600, which makes 450 a hit."
              />
              <Quiz
                filename="predict.js"
                question="The resolver points at a port where nothing listens any more. What error do you get?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="On localhost the operating system answers the UDP datagram with “port unreachable”, which Node reports as ECONNREFUSED. A real DNS server would have answered; a silent one would end in a timeout."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
