import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Dynamic programming". Technical terms (dynamic programming, greedy, table, cell, state,
 * transition, memoization, recursion, call stack, Infinity, min…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: '1, 3, 4 coin-ləri ilə 6 düzəlt',
    caption: 'Məsələ: 6-nı mümkün qədər az coin ilə dəqiq ödə, 1, 3 və 4-lərdən istədiyin qədər istifadə edərək.',
  },
  {
    title: 'Greedy ən böyük coin-i götürür',
    caption:
      'Ağla gələn plan hələ sığan ən böyük coin-i götürür: 4, sonra 1, sonra 1. Üç coin. Yaxşı görünür, amma 3 + 3 6-nı iki coin ilə ödəyir. Greedy seçimini heç vaxt yenidən düşünmür.',
  },
  {
    title: 'Əvvəlcə ən kiçik cavab',
    caption:
      'Dynamic programming əvvəlcə hər kiçik məbləğə cavab verir və hər cavabı table-a yazır. best[0] = 0: heç nə ödəmək üçün coin lazım deyil.',
  },
  {
    title: 'best[1]: yalnız 1 coin-i sığır',
    caption: '1-i ödəmək üçün son coin 1 olmalıdır, geriyə 0 qalır. best[0] artıq table-dadır: 0 + 1 = 1 coin.',
  },
  {
    title: 'best[2] = best[1] + 1',
    caption: 'Yenə 1 coin-i: 1 ödə, qalanı (1) artıq həll etdiyin cell-dir. 2 coin. Hər cell hər coin üçün bir dəfə geriyə baxmaqdır.',
  },
  {
    title: 'best[3]: 3 coin-i qalib gəlir',
    caption:
      'İki coin sığır. Son coin 1 olsa, 2 qalır: best[2] + 1 = 3. Son coin 3 olsa, 0 qalır: best[0] + 1 = 1. Table kiçiyi, 1-i saxlayır və 3 coin-ini yadda saxlayır.',
  },
  {
    title: 'best[4]: 4 coin-i qalib gəlir',
    caption: 'Üç dəfə geriyə baxış: best[3] + 1 = 2, best[1] + 1 = 2, best[0] + 1 = 1. Tək 4 coin-i 4-ü ödəyir.',
  },
  {
    title: 'best[5]: bərabərlik, birinci qalır',
    caption:
      '1 coin-i best[4] + 1 = 2 verir. 3 coin-i 3 verir. 4 coin-i best[1] + 1 = 2 verir, amma 2 < 2 false-dur, ona görə seçim 1 coin-i olaraq qalır.',
  },
  {
    title: 'best[6]: 3 coin-i greedy-ni üstələyir',
    caption:
      '4 coin-i 2 qoyur, onun qiyməti daha 2 coin-dir: cəmi 3. 3 coin-i 3 qoyur, onun qiyməti cəmi 1-dir: cəmi 2. Greedy burada 4-ü seçdi və 3-ə heç baxmadı.',
  },
  {
    title: 'Tam table, 13 check',
    caption:
      '6 cell-in hər biri sığan hər coin üçün bir dəfə geriyə baxdı: 13 check. Qiymət amount × coins-dir, onları birləşdirməyin neçə yolu olmasından asılı olmayaraq.',
  },
  {
    title: 'pick[] boyunca geriyə get',
    caption:
      'Table neçə coin olduğunu deyir, pick[] isə hansıları. pick[6] 3-dür, ona görə 3-cü cell-ə qayıt. pick[3] yenə 3-dür və 0-a aparır. Hazırdır.',
  },
  {
    title: 'dp: 3 + 3',
    caption: 'İki coin, greedy isə üç işlətdi. 6-nın cavabı artıq table-da olan cavablardan quruldu, heç biri təkrar hesablanmadı.',
  },
  {
    title: 'Resept',
    caption:
      'Alt məsələni adlandır (best[a]), onun kiçiklərdən necə asılı olduğunu yaz (best[a − c] + 1), table-ı ən kiçikdən doldur. Bu, loop-a çevrilmiş memoized recursion-dır.',
  },
]

export const legend = ['doldurulan cell / qalib coin', 'həll olunmuş cell', 'cavabın coin-ləri', 'greedy-nin cavabı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Dynamic programming</Term> cavabı eyni məsələnin kiçik versiyalarının cavablarından qurulan və həmin
          kiçik versiyaların təkrarlandığı məsələlər üçündür. Onları dönə-dönə həll etmək əvəzinə, hər birini bir dəfə
          həll edib table-a yazırsan. Cell-ə artıq doldurulmuş cell-lərdən başqa heç nə lazım deyil, ona görə table-ı
          ən kiçik ucdan doldurmaq hər baxışın hazır cavab tapması deməkdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="State">
            bir cell-in sözlə mənası: <Code>best[a]</Code> dəqiq <Code>a</Code> ödəyən ən az coin sayıdır. Bu cümləni
            düz qur, qalanı ondan çıxır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Transition">
            cell-in kiçiklərdən necə qurulduğu: hər coin-i son coin kimi yoxla, yəni{' '}
            <Code>best[a] = min(best[a − c] + 1)</Code>. Təkcə ölçüsü yox, cavabın özü lazımdırsa, hansı seçimin qalib
            gəldiyini yaz.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Baza və sıra">
            <Code>best[0] = 0</Code>, sonra yuxarıya doldur ki, hər <Code>a − c</Code> <Code>a</Code>-ya lazım olmamış
            hazır olsun. Cavabı yenidən qurmaq üçün yazılmış seçimlər boyunca geriyə get.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Qiymət = cell-lərin sayı × hər cell-dəki iş. Burada 6 cell × ən çoxu 3 coin: O(amount × coins).',
            'Aşağıdan yuxarı doldurulan table və memoized recursion (yuxarıdan aşağı) eyni cell-ləri hesablayır; fərq yalnız loop-un call stack-i ötürməsi və heç kimin istəmədiyi cell-lərdir.',
            'Greedy yalnız lokal ən yaxşı seçimin həmişə ən yaxşı cavabın parçası olduğunu sübut edə bildikdə düzdür. 1, 3, 4 coin-ləri üçün belə deyil.',
            'Cell yalnız son bir neçə cell-i oxuyursa, yalnız onları saxla: pilləkən məsələsinə array yox, iki dəyişən lazımdır.',
            'Cavabın təkcə ölçüsü yox, özü lazımdırsa, seçimi (pick[a]) dəyərin yanında saxla.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Mümkün deyil” üçün Infinity dostundur">
            Hər cell-i <Code>Infinity</Code> ilə başlat. <Code>Infinity + 1</Code> yenə <Code>Infinity</Code>-dir, ona
            görə mümkün olmayan məbləğlər heç vaxt <Code>min</Code>-də qalib gəlmir və mümkünsüz olaraq qalır.{' '}
            <Code>0</Code> və ya <Code>-1</Code> ilə başlamaq müqayisələri səssizcə sındırır.
          </Trap>
          <Trap title="Loop sırası nəyi saydığını dəyişir">
            Ödəmə yollarını sayanda: coin-lər xarici loop-da olsa, kombinasiyaları sayır (1 + 2 bir dəfə), məbləğlər
            xarici loop-da olsa, sıralamaları sayır (1 + 2 və 2 + 1). Hər iki table düzdür; sadəcə fərqli suallara
            cavab verir.
          </Trap>
          <Trap title="Bərabərlikdə birinci qalib qalır">
            Nümunə ciddi <Code>&lt;</Code> işlədir, ona görə bərabərlikdə əvvəlki coin seçim olaraq qalır. Say hər iki
            halda eynidir, amma çap etdiyin coin-lər fərqlənə bilər.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Greedy 11 üçün neçə coin işlədir, table isə nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Greedy 9-u götürür, sonra 2-ni 1 + 1 ilə ödəməli olur: üç coin. Table 5 + 6-nı, iki coin-i tapır, çünki best[11] hər coin-i son coin kimi yoxlayır və həll olunmuş best[10], best[6], best[5] və best[2] cell-lərini oxuyur."
          />
          <Quiz
            question="Eyni coin-lər, eyni məbləğ, iki loop sırası. Onlar nəyi sayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Coin-lər xaricdə olanda hər coin sabit sıra ilə əlavə olunur, ona görə 4 = 1+1+1+1, 1+1+2, 2+2: üç kombinasiya. Məbləğlər xaricdə olanda hər məbləğdə istənilən coin son ola bilər, ona görə 1+1+2, 1+2+1 və 2+1+1 hamısı sayılır: beş sıralama."
          />
          <Quiz
            question="2 və 5 coin-ləri. Table 0-dan 4-ə qədər nə saxlayır və mümkünsüz cell qalib gələ bilərmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="1 və 3-ü 2 və 5-lərlə ödəmək olmur, ona görə onlar Infinity qalır. Infinity + 1 Infinity-dir, Infinity < Infinity isə false-dur, ona görə mümkünsüz cell heç vaxt real cavab kimi görünə bilməz."
          />
        </div>
      </Section>
    </Article>
  )
}
