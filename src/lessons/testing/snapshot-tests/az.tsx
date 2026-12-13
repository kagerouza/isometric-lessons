import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Snapshot tests". Technical terms (snapshot, diff, update, assertion, pull request, review…)
 * stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Snapshot anbarı',
    caption:
      'snapshot() dəyəri ilk dəfə fayla yazır və sonra hər dəfə o faylla müqayisə edir. update verilibsə, əvvəlcə faylı üstündən yazır, Jest və ya Vitest-i -u ilə işlətmək kimi.',
  },
  {
    title: '1-ci run onu yazır',
    caption:
      'v1 üç sətirli qəbz çap edir. Fayl hələ yoxdur, ona görə snapshot onu yazır və keçir. İkinci, fokuslu test bir faktı yoxlayır: cəm 54-dür.',
  },
  {
    title: 'İçində bug olan dəyişiklik',
    caption:
      'v2 hər etiketdən sonra iki nöqtə əlavə edir, bunu kimsə istəyib, həm də cəm yerinə subtotal-ı çap edir, bunu heç kim istəməyib. Eyni pull request.',
  },
  {
    title: '2-ci run: ikisi də fail',
    caption:
      'Snapshot hər sətrin dəyişdiyi diff ilə fail olur. Fokuslu test bir faktla fail olur: expected 54, got 50. İkisi də haqlıdır, amma nəyin səhv olduğunu yalnız biri deyir.',
  },
  {
    title: 'Snapshot-u update et',
    caption:
      'Diff hamının gözlədiyi iki nöqtə dəyişikliyinə oxşayır, ona görə snapshot -u ilə update olunur. Fayl indi v2-nin output-unu saxlayır: Total: 50 yeni həqiqətdir.',
  },
  {
    title: 'Bug artıq gözlənilir',
    caption:
      'Snapshot keçir. v2-ni v2 ilə müqayisə edir və bug qaldıqca keçməyə davam edəcək. Hələ də fail olan yalnız fokuslu test-dir.',
  },
  {
    title: '4-cü run: həmişəlik yaşıl',
    caption:
      'Sonrakı hər run saxlanmış bug ilə razılaşır. Fokuslu test olmasaydı, suite yaşıl olardı, qəbz isə vergi tutmazdı.',
  },
  {
    title: 'Snapshot dəyişikliyi tutur, bug-ı yox',
    caption:
      'Snapshot "nəsə fərqlidir" deyir, update edən adam isə bunun normal olub-olmadığına qərar verir. Onları kiçik və oxunaqlı saxla; vacib faktları fokuslu assertion-larla yoxla.',
  },
]

export const legend = [
  'indi işləyir',
  'saxlanmış snapshot faylı',
  'doğru deyən yoxlama',
  'bug / kodun qazanmadığı pass',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Snapshot test</Term>-i bugünkü output-u saxlayır və sabahkı fərqli olanda fail olur. Output-un nə olmalı
          olduğunu bilmir, yalnız nə olduğunu bilir. Ona görə fail olanda dəyişikliyin istənilib-istənilmədiyinə adam
          qərar verir və istənilibsə snapshot-u update edir. Update-dən sonra output-da nə varsa, bug-lar da daxil, yeni
          gözlənilən dəyərdir. Snapshot dəyişikliyi tutur; bug-ı tutmaq üçün oxuyan lazımdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Saxlanmış fayl">
            ilk run-da və ya <Code>-u</Code> ilə yazılır, qalan hər run-da müqayisə olunur. Yazılanda düz olduğunu heç
            kim yoxlamayıb.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Bug-ın üstündən update">
            v2-nin diff-i istənilən dəyişikliyi (iki nöqtə) bug ilə (cəmdə vergi yoxdur) qarışdırır. Format dəyişikliyi
            kimi oxunur, update olunur və o vaxtdan snapshot keçir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Fokuslu assertion">
            <Code>total is 54</Code> bir faktı yoxlayır, bir sətirlə fail olur və flag ilə update oluna bilməz.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Snapshot-ları review-da oxunacaq qədər kiçik saxla. 400 sətirlik snapshot oxunmur, update olunur.',
            'Vacib faktları (cəmlər, icazələr, xəta mesajları) fokuslu assertion-larla yoxla, snapshot-u yalnız "başqa heç nə dəyişməyib" üçün işlət.',
            'Diff-i sətir-sətir oxumadan qırmızı suite-i yaşıl etmək üçün heç vaxt -u işlətmə.',
            'Pull request-lərdə snapshot fayllarını kod kimi review et: dəyişmiş snapshot dəyişmiş gözləntidir.',
            'Snapshot-dan əvvəl id-ləri, tarixləri və təsadüfi dəyərləri çıxar, yoxsa hər run yeni snapshot olur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Real alətlər">
            Jest və Vitest-in <Code>toMatchSnapshot()</Code>-u <Code>__snapshots__/*.snap</Code> faylları yazır; inline
            snapshot-lar (<Code>toMatchInlineSnapshot()</Code>) dəyəri test faylına, review-un görə biləcəyi yerə qoyur.
            Node 22.3 <Code>t.assert.snapshot</Code> əlavə edib. Nümunənin anbarı eyni qaydalarla işləyən müvəqqəti
            fayldır.
          </Trap>
          <Trap title="Birinci gün yazılan snapshot yoxlanmayıb">
            İlk run həmişə keçir: kod nə çıxarıbsa, onu yazır. O artıq səhv idisə, snapshot onu əbədiləşdirir. Bu,{' '}
            <LessonLink course="testing" slug="tests-that-cannot-fail">
              test olunan kodla hesablanmış gözlənilən dəyər
            </LessonLink>{' '}
            ilə eyni səhvdir.
          </Trap>
          <Trap title="Böyük diff-lər u basmağı öyrədir">
            Hər pull request zərərsiz səbəblərdən onlarla snapshot dəyişəndə, update etmək refleksə çevrilir. İçində bug
            olanı da eyni refleks alır.
          </Trap>
          <Trap title="Qeyri-sabit dəyərlər">
            Auto-increment id, <Code>Date.now()</Code>, təsadüfi token və ya başqa mənbədən gələn Set-in sırası
            snapshot-u hər run-da fərqli edir (2-ci quiz). Onları sabit dəyərlərlə əvəz et və ya çıxar.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? receipt.snap-ı update edir. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Keçir, çünki saxlanmış snapshot bug-lı output-a update olunub: vergi 4 ilə Total 50. Review receipt.snap-dakı diff-də dayanmalı idi. Cəm üçün fokuslu test istə."
          />
          <Quiz
            filename="predict.js"
            question="Snapshot 1-ci run-da yazılır, 2-ci run-da müqayisə olunur. Nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="id sayğacdan gəlir, ona görə 2-ci run id 2 çıxarır və heç nə səhv olmadan snapshot fail olur. Hər run dəyişən dəyərlərin snapshot-u hər run fail olur və adamlar onu baxmadan update etməyi öyrənir."
          />
          <Quiz
            filename="predict.js"
            question="Bugünkü dəyişiklik Subtotal-ı Sub-total edir. Hansı test fail olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Snapshot istənilən dəyişiklikdə fail olur; fokuslu test keçir, çünki cəm yenə 54-dür. Bölgü düzdür: snapshot adamdan baxmağı istəyir, assertion isə faktı qoruyur."
          />
        </div>
      </Section>
    </Article>
  )
}
