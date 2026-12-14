import { checkRefs, ref, type LessonRef } from './lessonRef'

type T = { en: string; az: string }

/** One idea that several courses meet, lined up across them. */
export interface Concept {
  id: string
  title: T
  /** The idea in two or three sentences, independent of any runtime. */
  idea: T
  /** What to carry from one runtime to the next. */
  takeaway: T
  appearances: (LessonRef & { where: T; how: T })[]
}

const at = (s: string, where: T, how: T) => ({ ...ref(s), where, how })

export const concepts: Concept[] = [
  {
    id: 'one-thread',
    title: { en: 'One thread, a queue of work', az: 'Bir thread, növbədə iş' },
    idea: {
      en: 'Most of the code you write runs on one thread that does one thing at a time. Everything else (a timer, a reply, a tap) waits in a queue until that thread is free, so a long task delays all of it.',
      az: 'Yazdığın kodun çoxu eyni anda bir iş görən bir thread-də işləyir. Qalan hər şey (timer, cavab, toxunuş) o thread boşalana qədər növbədə gözləyir, ona görə uzun bir task hamısını gecikdirir.',
    },
    takeaway: {
      en: 'Ask the same question in every runtime: what runs on this thread, and what is waiting behind it? Then split the long work, or move it to another thread or process.',
      az: 'Hər runtime-da eyni sualı ver: bu thread-də nə işləyir və arxasında nə gözləyir? Sonra uzun işi böl, və ya başqa thread-ə, process-ə köçür.',
    },
    appearances: [
      at(
        'js/event-loop',
        { en: 'The browser', az: 'Brauzer' },
        {
          en: 'The call stack runs one task to the end; microtasks and timers wait in their queues for it to empty.',
          az: 'Call stack bir task-ı sona qədər işlədir; microtask-lar və timer-lər onun boşalmasını növbələrində gözləyir.',
        },
      ),
      at(
        'node/loop-phases',
        { en: 'Node.js', az: 'Node.js' },
        {
          en: 'The same loop in phases (timers, poll, check), which is why setTimeout(0) and setImmediate can swap order.',
          az: 'Eyni loop mərhələlərlə (timers, poll, check), ona görə setTimeout(0) və setImmediate yer dəyişə bilir.',
        },
      ),
      at(
        'electron/freezing-main',
        { en: 'Electron main', az: 'Electron main' },
        {
          en: 'One main process serves every window: heavy work or sendSync there freezes them all at once.',
          az: 'Bir main process hər pəncərəyə xidmət edir: orada ağır iş və ya sendSync hamısını birdən dondurur.',
        },
      ),
      at(
        'rn/two-threads',
        { en: 'React Native', az: 'React Native' },
        {
          en: 'Your components run on the JS thread; a busy JS thread delays taps and JS-driven animation while the UI thread keeps drawing.',
          az: 'Komponentlərin JS thread-də işləyir; məşğul JS thread-i toxunuşları və JS ilə idarə olunan animasiyanı gecikdirir, UI thread-i isə çəkməyə davam edir.',
        },
      ),
      at(
        'conc/async-mutex',
        { en: 'Still racing', az: 'Yenə race' },
        {
          en: 'One thread doesn’t mean no races: every await hands the thread to someone else, so async sections can interleave.',
          az: 'Bir thread race olmaması demək deyil: hər await thread-i başqasına verir, ona görə async hissələr bir-birinə qarışa bilir.',
        },
      ),
    ],
  },
  {
    id: 'stale-copies',
    title: { en: 'A copy that can go stale', az: 'Köhnələ bilən surət' },
    idea: {
      en: 'A cache is a copy kept so you don’t have to do the work again. Every cache has the same two questions: how long is the copy trusted, and what tells it that the original changed?',
      az: 'Cache işi yenidən görməmək üçün saxlanan surətdir. Hər cache-in eyni iki sualı var: surətə nə qədər güvənilir və orijinalın dəyişdiyini ona nə xəbər verir?',
    },
    takeaway: {
      en: 'When something shows old data, find the copy: who made it, what its key is, and what was supposed to invalidate it.',
      az: 'Nə isə köhnə data göstərəndə surəti tap: onu kim yaradıb, key-i nədir və onu nə etibarsız etməli idi.',
    },
    appearances: [
      at(
        'web/caching',
        { en: 'HTTP', az: 'HTTP' },
        {
          en: 'Cache-Control sets how long a response is fresh; ETag and 304 make checking it again nearly free.',
          az: 'Cache-Control cavabın nə qədər təzə qaldığını təyin edir; ETag və 304 onu yenidən yoxlamağı demək olar pulsuz edir.',
        },
      ),
      at(
        'next/revalidation',
        { en: 'Next.js', az: 'Next.js' },
        {
          en: 'Cached pages and data stay until a tag or path is marked stale, and the next visitor triggers the refresh.',
          az: 'Cache-lənmiş səhifələr və data tag və ya path köhnə kimi işarələnənə qədər qalır, növbəti ziyarətçi isə yenilənməni işə salır.',
        },
      ),
      at(
        'react/memoization',
        { en: 'React', az: 'React' },
        {
          en: 'useMemo and memo keep a result until a dependency changes; a dependency left out means a stale value.',
          az: 'useMemo və memo nəticəni dependency dəyişənə qədər saxlayır; unudulmuş dependency köhnə dəyər deməkdir.',
        },
      ),
      at(
        'ship/stale-clients',
        { en: 'After a deploy', az: 'Deploy-dan sonra' },
        {
          en: 'An open tab is a copy of the old app: it asks for files and APIs the new version no longer has.',
          az: 'Açıq tab köhnə tətbiqin surətidir: yeni versiyada artıq olmayan faylları və API-ləri istəyir.',
        },
      ),
    ],
  },
  {
    id: 'identity',
    title: { en: 'Identity: keys, ids and hashes', az: 'Kimlik: key-lər, id-lər və hash-lər' },
    idea: {
      en: 'Systems keep asking “is this the same thing as before?” The answer is only as good as the identity they use: a position in a list, a random id, or a hash of the content.',
      az: 'Sistemlər daim soruşur: “bu əvvəlki ilə eyni şeydirmi?” Cavab yalnız işlətdikləri kimlik qədər yaxşıdır: siyahıdakı yer, təsadüfi id və ya content-in hash-i.',
    },
    takeaway: {
      en: 'An identity must stay the same when the thing does and change when it doesn’t. Positions fail the first test; random ids made per attempt fail the second.',
      az: 'Kimlik şey eyni qalanda eyni qalmalı, dəyişəndə dəyişməlidir. Yer birinci testdən keçmir; hər cəhd üçün yaradılan təsadüfi id-lər ikincidən.',
    },
    appearances: [
      at(
        'react/reconciliation-keys',
        { en: 'React', az: 'React' },
        {
          en: 'Keys tell React which row is which between renders; index keys move state to the wrong row.',
          az: 'Key-lər render-lər arasında React-ə hansı sətrin hansı olduğunu deyir; index key-lər state-i səhv sətrə köçürür.',
        },
      ),
      at(
        'rn/flatlist-tuning',
        { en: 'React Native', az: 'React Native' },
        {
          en: 'Without an id, FlatList falls back to the index, so adding a row at the top re-renders every row.',
          az: 'id olmasa FlatList index-ə keçir, ona görə yuxarıya sətir əlavə etmək hər sətri yenidən render edir.',
        },
      ),
      at(
        'conc/idempotency-keys',
        { en: 'Payments', az: 'Ödənişlər' },
        {
          en: 'The client names the request once, so a retry after a lost response returns the first result instead of charging again.',
          az: 'Client request-ə bir dəfə ad verir, ona görə itən cavabdan sonrakı retry yenidən pul tutmaq əvəzinə ilk nəticəni qaytarır.',
        },
      ),
      at(
        'git/objects-and-hashes',
        { en: 'Git', az: 'Git' },
        {
          en: 'An object is named by the hash of its content: the same content, anywhere, gets the same name.',
          az: 'Obyekt content-inin hash-i ilə adlanır: eyni content harada olsa eyni adı alır.',
        },
      ),
      at(
        'ship/request-ids',
        { en: 'Production', az: 'Production' },
        {
          en: 'One id carried through every log line and service lets you follow a single request, until a queue drops it.',
          az: 'Hər log sətrindən və servisdən keçən bir id tək request-i izləməyə imkan verir, növbə onu itirənə qədər.',
        },
      ),
    ],
  },
  {
    id: 'two-at-once',
    title: { en: 'Two things at once', az: 'Eyni anda iki şey' },
    idea: {
      en: 'A race is two actors reading the same state, each deciding from what it read, and both writing. Whatever runs them (threads, awaits, database sessions, clicks), the shape is the same.',
      az: 'Race iki aktyorun eyni state-i oxuması, hər birinin oxuduğuna görə qərar verməsi və hər ikisinin yazmasıdır. Onları nə işlədirsə işlətsin (thread-lər, await-lər, database session-ları, kliklər), forma eynidir.',
    },
    takeaway: {
      en: 'Look for the gap between read and write. Close it by making the change one step (an atomic add, a lock, a unique constraint) or by recognising the repeat.',
      az: 'Oxuma ilə yazma arasındakı boşluğu axtar. Dəyişikliyi bir addım edərək (atomic əlavə, lock, unique constraint) və ya təkrarı tanıyaraq onu bağla.',
    },
    appearances: [
      at(
        'conc/check-then-act',
        { en: 'Across an await', az: 'await boyunca' },
        {
          en: 'if (!exists) create(): every await between the check and the act lets another request slip in.',
          az: 'if (!exists) create(): yoxlama ilə əməl arasındakı hər await başqa request-in araya girməsinə imkan verir.',
        },
      ),
      at(
        'pg/lost-updates',
        { en: 'PostgreSQL', az: 'PostgreSQL' },
        {
          en: 'Two sessions read a balance and both write it back: one write vanishes unless the row is locked or the database adds.',
          az: 'İki session balansı oxuyur və hər ikisi geri yazır: sətir lock olunmasa və ya toplamanı database etməsə, bir yazı itir.',
        },
      ),
      at(
        'conc/double-submits',
        { en: 'A double click', az: 'İki klik' },
        {
          en: 'Two clicks send two orders; only the server can tell they are the same request.',
          az: 'İki klik iki sifariş göndərir; onların eyni request olduğunu yalnız server bilə bilər.',
        },
      ),
      at(
        'js/workers-atomics',
        { en: 'Real threads', az: 'Real thread-lər' },
        {
          en: 'Workers sharing memory lose increments with a plain ++; Atomics makes the read and write one step.',
          az: 'Yaddaşı paylaşan worker-lər adi ++ ilə artımları itirir; Atomics oxuma və yazmanı bir addım edir.',
        },
      ),
      at(
        'react/state-batching',
        { en: 'React state', az: 'React state' },
        {
          en: 'setX(x + 1) twice reads the same snapshot and adds once; the updater form reads the latest value.',
          az: 'setX(x + 1) iki dəfə eyni snapshot-ı oxuyur və bir dəfə əlavə edir; updater forması ən son dəyəri oxuyur.',
        },
      ),
    ],
  },
  {
    id: 'boundaries',
    title: { en: 'What crosses a boundary', az: 'Sərhəddən nə keçir' },
    idea: {
      en: 'Between two processes, threads or machines, only data crosses, never the objects themselves. What arrives is a copy, made by rules that drop methods, functions and identity.',
      az: 'İki process, thread və ya maşın arasında yalnız data keçir, obyektlərin özü yox. Gələn şey metodları, funksiyaları və kimliyi atan qaydalarla hazırlanmış surətdir.',
    },
    takeaway: {
      en: 'At every boundary, ask what the copy rule is and what it costs. Send plain data, and send less of it.',
      az: 'Hər sərhəddə surət qaydasının nə olduğunu və nəyə başa gəldiyini soruş. Adi data göndər, və daha az göndər.',
    },
    appearances: [
      at(
        'electron/what-crosses-ipc',
        { en: 'Electron IPC', az: 'Electron IPC' },
        {
          en: 'Everything is copied with structured clone: classes lose their methods, functions throw, Dates and Maps survive.',
          az: 'Hər şey structured clone ilə köçürülür: class-lar metodlarını itirir, funksiyalar xəta atır, Date və Map-lər salamat qalır.',
        },
      ),
      at(
        'web/web-workers',
        { en: 'Web Workers', az: 'Web Workers' },
        {
          en: 'postMessage uses the same copy; transferring a buffer moves it instead and empties yours.',
          az: 'postMessage eyni surəti işlədir; buffer-i transfer etmək onu köçürür və səndəkini boşaldır.',
        },
      ),
      at(
        'next/client-boundary',
        { en: 'Next.js', az: 'Next.js' },
        {
          en: 'Props passed into a client component are serialized: plain data crosses, functions can’t, server parts pass as children.',
          az: 'Client komponentinə ötürülən props serialize olunur: adi data keçir, funksiyalar keçə bilmir, server hissələri children kimi keçir.',
        },
      ),
      at(
        'rn/new-architecture',
        { en: 'React Native', az: 'React Native' },
        {
          en: 'The old bridge sent JSON messages and answered later; JSI lets JavaScript call native code directly instead.',
          az: 'Köhnə bridge JSON mesajları göndərir və sonra cavab verirdi; JSI isə JavaScript-ə native kodu birbaşa çağırmağa imkan verir.',
        },
      ),
    ],
  },
]

for (const c of concepts) checkRefs(`concept ${c.id}`, c.appearances)
