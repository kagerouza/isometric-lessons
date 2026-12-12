/**
 * Interface strings. Each entry is { en, az }. Keep technical terms (closure, event loop,
 * call stack, promise…) in English in the Azerbaijani text too.
 */
export const ui = {
  skip: { en: 'Skip to content', az: 'Məzmuna keç' },
  navLessons: { en: 'Lessons', az: 'Dərslər' },
  navCourses: { en: 'Courses', az: 'Kurslar' },
  navMain: { en: 'Main', az: 'Əsas menyu' },
  footerTagline: {
    en: 'isometric · JavaScript, React, TypeScript, Node.js, Next.js and CSS, one moving part at a time',
    az: 'isometric · JavaScript, React, TypeScript, Node.js, Next.js və CSS, hər dəfə bir hərəkətli hissə',
  },
  footerFonts: {
    en: 'Fonts: Space Grotesk, IBM Plex Sans, JetBrains Mono (OFL)',
    az: 'Şriftlər: Space Grotesk, IBM Plex Sans, JetBrains Mono (OFL)',
  },

  heroKicker: { en: 'JavaScript, visualised', az: 'JavaScript, vizual şəkildə' },
  heroTitle: { en: 'See what the engine does with your code.', az: 'Engine-in kodunla nə etdiyini öz gözünlə gör.' },
  heroBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: stacks push, queues fill, and the console prints in the order JavaScript really runs it.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: stack-ə frame-lər əlavə olunur, queue-lar dolur, console isə JavaScript-in kodu həqiqətən icra etdiyi ardıcıllıqla çap edir.',
  },
  reactKicker: { en: 'React, visualised', az: 'React, vizual şəkildə' },
  reactTitle: { en: 'See what React does between setState and the screen.', az: 'React-in setState ilə ekran arasında nə etdiyini öz gözünlə gör.' },
  reactBody: {
    en: 'Each lesson is an isometric scene of the component tree you step through one line at a time: renders light up, effects queue, and the console prints in the order React really runs them.',
    az: 'Hər dərs component ağacının addım-addım keçdiyin izometrik səhnəsidir: render olan component-lər işıqlanır, effect-lər növbəyə düzülür, console isə React-in həqiqətən icra etdiyi ardıcıllıqla çap edir.',
  },
  reactSceneLabel: { en: 'Isometric component blocks circling a render loop', az: 'Render dövrü boyunca hərəkət edən izometrik component blokları' },
  tsKicker: { en: 'TypeScript, visualised', az: 'TypeScript, vizual şəkildə' },
  tsTitle: { en: 'See what the type checker sees in your code.', az: 'Type checker-in kodunda nə gördüyünü öz gözünlə gör.' },
  tsBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: types shrink and grow as sets, generics fill their slots, and the panel shows exactly what tsc infers and reports.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: type-lar set kimi daralır və genişlənir, generic-lər öz slot-larını doldurur, panel isə tsc-nin nə infer etdiyini və hansı error-ları verdiyini dəqiq göstərir.',
  },
  tsSceneLabel: { en: 'Isometric type blocks circling a checker loop', az: 'Checker dövrü boyunca hərəkət edən izometrik type blokları' },
  nodeKicker: { en: 'Node.js, visualised', az: 'Node.js, vizual şəkildə' },
  nodeTitle: { en: 'See what Node does between your code and the OS.', az: 'Node-un kodunla əməliyyat sistemi arasında nə etdiyini öz gözünlə gör.' },
  nodeBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: the loop moves through its phases, the threadpool picks up work, streams fill and drain, and the console prints in the order Node really runs it.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: loop öz phase-lərindən keçir, threadpool işi götürür, stream-lər dolur və boşalır, console isə Node-un kodu həqiqətən icra etdiyi ardıcıllıqla çap edir.',
  },
  nodeSceneLabel: { en: 'Isometric blocks circling the libuv loop', az: 'libuv loop-u boyunca hərəkət edən izometrik bloklar' },
  nextKicker: { en: 'Next.js, visualised', az: 'Next.js, vizual şəkildə' },
  nextTitle: { en: 'See what Next.js does between a request and the page.', az: 'Next.js-in request ilə səhifə arasında nə etdiyini öz gözünlə gör.' },
  nextBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: routes nest into one tree, shells stream before their holes, cache entries fill and go stale, and the panel prints what next build and the server really report.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: route-lar bir ağaca yığılır, shell boşluqlarından əvvəl stream olunur, cache entry-ləri dolur və köhnəlir, panel isə next build və server-in həqiqətən nə yazdığını göstərir.',
  },
  nextSceneLabel: { en: 'Isometric route blocks circling a request loop', az: 'Request dövrü boyunca hərəkət edən izometrik route blokları' },
  cssKicker: { en: 'CSS, visualised', az: 'CSS, vizual şəkildə' },
  cssTitle: { en: 'See how the browser turns CSS into pixels.', az: 'Brauzerin CSS-i necə piksellərə çevirdiyini öz gözünlə gör.' },
  cssBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: declarations compete and drop out, boxes take their sizes, stacking contexts rise as platforms, and the panel prints what a real browser measures.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: declaration-lar yarışır və kənara düşür, box-lar ölçülərini alır, stacking context-lər platforma kimi qalxır, panel isə real brauzerin nə ölçdüyünü göstərir.',
  },
  cssSceneLabel: { en: 'Isometric boxes circling the rendering pipeline', az: 'Rendering pipeline boyunca hərəkət edən izometrik box-lar' },
  dsaKicker: { en: 'Data structures and algorithms, visualised', az: 'Data structure-lar və alqoritmlər, vizual şəkildə' },
  dsaTitle: { en: 'See what your data structures cost, one step at a time.', az: 'Data structure-larının qiymətini addım-addım öz gözünlə gör.' },
  dsaBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: array slots shift, buckets fill and split, trees grow and rebalance, and the console counts every comparison so Big-O stops being a guess.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: array slot-ları sürüşür, bucket-lər dolur və bölünür, ağaclar böyüyür, console isə hər müqayisəni sayır ki, Big-O təxmin olmaqdan çıxsın.',
  },
  dsaSceneLabel: { en: 'Isometric blocks circling a sorting loop', az: 'Sorting dövrü boyunca hərəkət edən izometrik bloklar' },
  webKicker: { en: 'The web platform, visualised', az: 'Web platforması, vizual şəkildə' },
  webTitle: { en: 'See what happens between a URL and a working page.', az: 'URL ilə işləyən səhifə arasında nə baş verdiyini öz gözünlə gör.' },
  webBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: packets cross the network, caches answer or revalidate, workers trade messages, and shadow roots keep their styles to themselves, while the panel prints what a real server and browser report.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: paketlər şəbəkəni keçir, cache-lər cavab verir və ya revalidate edir, worker-lər mesaj mübadiləsi edir, shadow root-lar isə öz stillərini özlərində saxlayır; panel isə real server və brauzerin nə yazdığını göstərir.',
  },
  webSceneLabel: { en: 'Isometric blocks circling a request loop', az: 'Request dövrü boyunca hərəkət edən izometrik bloklar' },
  debugKicker: { en: 'Debugging and profiling, visualised', az: 'Debugging və profiling, vizual şəkildə' },
  debugTitle: { en: 'See where the bug, the slowness and the memory really are.', az: 'Bug-ın, yavaşlığın və yaddaşın əslində harada olduğunu öz gözünlə gör.' },
  debugBody: {
    en: 'Each lesson is an isometric scene you step through one line at a time: stack frames pile up and unwind, profiles stack into flames, retainer chains hold objects alive, and the panel prints what a real runtime reports.',
    az: 'Hər dərs addım-addım, sətir-sətir keçdiyin izometrik səhnədir: stack frame-lər yığılır və açılır, profile-lar alov kimi qalxır, retainer zəncirləri obyektləri yaşadır, panel isə real runtime-ın nə yazdığını göstərir.',
  },
  debugSceneLabel: { en: 'Isometric blocks circling a call stack', az: 'Call stack boyunca hərəkət edən izometrik bloklar' },
  heroCta: { en: 'Start with the basics', az: 'Əsaslardan başla' },
  heroBrowse: { en: 'Browse lessons', az: 'Dərslərə bax' },
  heroSceneLabel: { en: 'Isometric blocks circling a loop', az: 'Dövr boyunca hərəkət edən izometrik bloklar' },

  lessonsTitle: { en: 'Lessons', az: 'Dərslər' },
  lessonsIntro: {
    en: 'From a quick refresher to the parts most developers never see.',
    az: 'Qısa təkrardan başlayaraq, developer-lərin çoxunun heç görmədiyi hissələrə qədər.',
  },
  track: { en: 'Track', az: 'Bölmə' },
  minutes: { en: 'min', az: 'dəq' },
  planned: { en: 'planned', az: 'planlaşdırılır' },

  breadcrumbLessons: { en: 'Lessons', az: 'Dərslər' },
  notWritten: { en: 'is not written yet', az: 'hələ yazılmayıb' },
  noLesson: { en: 'No such lesson', az: 'Belə dərs yoxdur' },
  backToLessons: { en: 'Back to all lessons', az: 'Bütün dərslərə qayıt' },

  walkthrough: { en: 'Interactive walkthrough', az: 'İnteraktiv izah' },
  reset: { en: 'Reset to the first step', az: 'İlk addıma qayıt' },
  prev: { en: 'Previous step', az: 'Əvvəlki addım' },
  next: { en: 'Next step', az: 'Növbəti addım' },
  play: { en: 'Play', az: 'Oynat' },
  pause: { en: 'Pause', az: 'Dayan' },
  replay: { en: 'Replay', az: 'Yenidən' },
  speed: { en: 'Playback speed', az: 'Sürət' },
  steps: { en: 'Steps', az: 'Addımlar' },
  step: { en: 'Step', az: 'Addım' },
  keysHint: { en: 'to step,', az: 'addımlamaq,' },
  keysPlay: { en: 'to play', az: 'oynatmaq üçün' },

  line: { en: 'line', az: 'sətir' },
  idle: { en: 'idle', az: 'gözləyir' },
  consoleLabel: { en: 'Console output', az: 'Console çıxışı' },
  consoleEmpty: { en: 'nothing logged yet', az: 'hələ heç nə çap olunmayıb' },

  showAnswer: { en: 'Show the answer', az: 'Cavabı göstər' },
  hideAnswer: { en: 'Hide the answer', az: 'Cavabı gizlət' },
} as const
