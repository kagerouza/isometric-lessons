/**
 * Interface strings. Each entry is { en, az }. Keep technical terms (closure, event loop,
 * call stack, promise…) in English in the Azerbaijani text too.
 */
export const ui = {
  skip: { en: 'Skip to content', az: 'Məzmuna keç' },
  navLessons: { en: 'Lessons', az: 'Dərslər' },
  footerTagline: {
    en: 'isometric.js · JavaScript, one moving part at a time',
    az: 'isometric.js · JavaScript, hər dəfə bir hərəkətli hissə',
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
