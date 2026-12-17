import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Source maps". Technical terms (source map, bundle, minifier, segment, mappings, VLQ, base64,
 * stack trace, frame, token, delta…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bundle bir sətirdir',
    caption:
      'Minifier dörd sətri bir sətrə çevirdi, getName-i n, data-nı isə t adlandırdı. Onun içindəki error app.min.js:1:29 deyir: heç kimin yazmadığı sətirdə bir sütun.',
  },
  {
    title: 'Map segment-lər siyahısıdır',
    caption:
      'mappings vergüllə ayrılmış siyahıdır, geri izlənən hər token üçün bir segment. Hər segment bundle-da bir sütundan başlayır və həmin token-in haradan gəldiyini yazır.',
  },
  {
    title: 'Segment base64 VLQ-dur',
    caption:
      'Hər hərf base64 rəqəmidir: 5 bit dəyər və daha rəqəm gəldiyini deyən bir bit. S 18-dir; onun ən aşağı biti işarədir, ona görə S +9 deməkdir. A 0 deməkdir.',
  },
  {
    title: 'Beş rəqəm, hamısı delta',
    caption:
      'SAASA [9, 0, 0, 9, 0] olur: bundle sütunu, source fayl, source sətir, source sütun, ad. Hər biri əvvəlki segment-ə nisbətəndir, bu da map-i kiçik saxlayır.',
  },
  {
    title: 'Toplananda mövqelər çıxır',
    caption:
      'Delta-ları toplamaq hər segment-i mütləq mövqeyə çevirir. 1-ci segment deyir: bundle-ın 10-cu sütunu src/user.js-in 1-ci sətri, 10-cu sütunudur və əsl adı getName-dir.',
  },
  {
    title: 'Bundle throw edir',
    caption:
      'Bundle-ı işə salmaq alınmır: {}-in user-i yoxdur, ona görə .name oxumaq throw edir. Stack app.min.js:1:29 deyir. Production error report-unda olan bütün budur.',
  },
  {
    title: 'Segment-i tap',
    caption:
      'Axtarış 29-cu sütunda və ya ondan əvvəl başlayan sonuncu segment-i götürür. Ondan sonrakı segment-lər daha gec başlayır, ona görə səhv token-i saxlaya bilməzlər.',
  },
  {
    title: 'Öz sətrinə qayıt',
    caption:
      'KAAK segment-i src/user.js-in 2-ci sətrinə, 20-ci sütununa işarə edir: data.user.name-dəki .name. Oxumalı olduğun sətir budur, undefined olan dəyər isə data.user-dir.',
  },
  {
    title: 'Alətlər bunu hər frame üçün edir',
    caption:
      'DevTools, Sentry və node --enable-source-maps bu axtarışı trace-dəki hər frame üçün edir. .map faylı olmasa və ya köhnə olsa, yalnız uzun bir sətirdəki sütunları alırsan.',
  },
]

export const legend = ['diqqətdəki segment', 'mapping məlumatı', 'sənin source sətrin', 'bundle-ın throw etdiyi yer', 'bundle mətni və ya kənarlaşdırılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Source map</Term> işləyən koddakı mövqelərdən sənin yazdığın koddakı mövqelərə axtarış cədvəlidir.
          Bundler geri izləyə bildiyi hər token üçün bir <Term>segment</Term> yazır. Stack trace göstərən alətlər hər
          frame-in sətir və sütununu götürür, ondan əvvəl və ya onda başlayan segment-i tapır və əvəzində orijinal faylı,
          sətri, sütunu və adı çap edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="mappings">
            sətirlər <Code>;</Code> ilə, segment-lər <Code>,</Code> ilə ayrılır. Segment-də 1, 4 və ya 5 rəqəm olur:
            generated sütun, source index, source sətir, source sütun, name index.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Base64 VLQ">
            hər rəqəm 5 bitlik base64 rəqəmləridir, aşağı bitlər əvvəl, “davamı var” biti ilə; dəyərin ən aşağı biti
            onun işarəsidir. Hər rəqəm əvvəlki segment-dən delta-dır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Kim istifadə edir">
            brauzer DevTools onu <Code>sourceMappingURL</Code> şərhindən yükləyir; Node{' '}
            <Code>--enable-source-maps</Code> ilə; error tracker-lərə isə hər release üçün <Code>.map</Code> yüklənməlidir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '.min.js faylının 1-ci sətrinə işarə edən trace source map-in tətbiq olunmadığını göstərir. Başqa nəyisə oxumazdan əvvəl bunu düzəlt.',
            'Map kodla tam eyni build-dən gəlməlidir. Köhnə map real görünən, amma səhv sətirlərə işarə edir.',
            'Axtarış sütunda və ya ondan əvvəl başlayan sonuncu segment-i götürür, heç vaxt birincini yox.',
            "Node-da compile olunmuş TypeScript və bundle-lar üçün --enable-source-maps (və ya process.setSourceMapsEnabled) aç.",
            'Source gizlidirsə, map-ləri açıq serve etmək əvəzinə hər release üçün error tracker-ə yüklə.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Map-ləri çöldən tapmaq olur">
            Açıq <Code>.map</Code> faylında orijinal source-un, şərhlər də daxil olmaqla, var. Hidden source map-lərdən
            (bundle-da şərh olmadan) istifadə et və onları yalnız error tracker-ə ver.
          </Trap>
          <Trap title="Map-də sütunlar 0-dan başlayır">
            Stack trace-lər sütunları 1-dən sayır; segment-lər isə 0-dan saxlayır. Onları qarışdırmaq səni bir token
            sola və ya sağa, inandırıcı, amma səhv ifadəyə aparır.
          </Trap>
          <Trap title="Adlar məcburi deyil">
            Beşinci sahə olmadan alət mövqeyi map edə bilir, amma minify olunmuş adı saxlayır, ona görə frame-lər{' '}
            <Code>at getName</Code> əvəzinə <Code>at n</Code> kimi oxunur.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə map-i əllə decode edir ki, hər rəqəmi görəsən. Sütunlar stack trace-lərdəki kimi 1-dən çap olunur.
            Node 26.15 ilə işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu lookup-u təsdiqləyərdinmi? 29 və 36-cı sütunlar nəyə map olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="find sütunda və ya ondan əvvəl başlayan ilk segment-i qaytarır, 1-ci segment isə 1-ci sütunda başlayır, ona görə hər axtarış 1:1-ə düşür. Təsdiqləmə: findLast (və ya sonuncu uyğunluq üçün binary search) istifadə et. Onda 29 2:20-yə, 36 isə 4:1-ə map olunur."
          />
          <Quiz
            filename="predict.js"
            question="Üç VLQ dəyərini decode et: C, D və gB. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="C 2-dir: davamı yoxdur, ən aşağı bit 0, ona görə +1. D 3-dür: ən aşağı bit 1, ona görə −1. g 32-dir: davam biti qoyulub, dəyər 0; B 1-dir, 5 bit sürüşdürülüb 32 olur, 32 >> 1 isə 16-dır."
          />
          <Quiz
            filename="predict.js"
            question="Node-un öz source map dəstəyi açıqdır və map-də adlar var. İlk frame nə deyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Source map-lər açıq olanda Node hər frame üçün eyni axtarışı edir: bundle-ın 29-cu sütunu user.js-in 2-ci sətri, 20-ci sütunu olur. n üçün segment-in adı olduğundan frame orijinal getName adını da alır."
          />
        </div>
      </Section>
    </Article>
  )
}
