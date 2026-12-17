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
 * Azerbaijani copy for "FlatList rows that re-render". Technical terms (FlatList, render, re-render, memo,
 * renderItem, keyExtractor, key, props, state, PureComponent, JS thread…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Sayan sətir',
    caption:
      'React Row-u hər çağıranda o, renders-ə bir əlavə edir. Bu rəqəm qiymətdir: hər render funksiyanı işlədir və nəticəsini müqayisə edir.',
  },
  {
    title: 'Min sifariş',
    caption:
      'Ekran state-də 1000 sifariş, toxunuş sayğacı və yeni sifarişi yuxarıya qoyan add düyməsi saxlayır.',
  },
  {
    title: 'FlatList pəncərə render edir',
    caption:
      'FlatList virtual-dır: 1000 sifarişdən ilk 10-unu render edir, istifadəçi sürüşdükcə daha çoxunu əlavə edir. İlk render: 10 sətir.',
  },
  {
    title: 'Bir toxunuş hər sətri yenidən render edir',
    caption:
      'Toxunuş yalnız sayğacı dəyişir. Amma renderItem hər render-də yeni arrow-dur, ona görə FlatList onu 10 sətrin hamısı üçün yenidən çağırır, Row-da isə onu saxlayacaq memo yoxdur.',
  },
  {
    title: 'Yuxarıya əlavə: yenə hamısı',
    caption:
      'Yuxarıdakı yeni sifariş 10 sətrin hamısını yenidən render edir. Onlardan doqquzu əvvəl göstərdiyinin eynisini göstərir.',
  },
  {
    title: 'Üç düzəliş',
    caption:
      'memo props eyni olanda sətrə render-i keçməyə imkan verir. useCallback renderItem-i eyni funksiya saxlayır. keyOf hər sətrə sifarişin id-sini verir ki, siyahı sürüşəndə sətirlər kimliyini saxlasın.',
  },
  {
    title: 'Eyni ilk render',
    caption:
      'İlk render yenə də 10 sətir çəkir. Düzəlişlər siyahını göstərməyi yox, yeniləməyi ucuzlaşdırır.',
  },
  {
    title: 'Toxunuş heç nəyi render etmir',
    caption:
      'Sayğac dəyişir, FlatList-in props-u isə yox, ona görə o, sətirlərini heç render etmir. Onlarla əlaqəsi olmayan toxunuş üçün sıfır sətir render olunur.',
  },
  {
    title: 'Əlavə etmək bir sətir render edir',
    caption:
      'Yalnız yeni sifariş render olunur. Qalan hər sətrin key-i və item-i eynidir, ona görə bir yer aşağı düşsə də memo onu keçir.',
  },
  {
    title: 'Optimallaşdırmadan əvvəl say',
    caption:
      'Sürətli telefonda 10 sətrin yenidən render-i ucuzdur, ağır sətirli yavaş telefonda isə görünür. Hər yerə memo əlavə etməzdən əvvəl render-ləri burada olduğu kimi say və ya React DevTools profiler-ini işlət.',
  },
]

export const legend = [
  'indi render olunur',
  'sakit state və ya props',
  'keçildi / düzəliş',
  'boşuna render olundu / səbəb',
  'boş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          FlatList yalnız bir pəncərə sətir render edir, ona görə 1000 elementlik siyahı tez açılır. Amma render etdiyi
          sətirlər React-in adi qaydalarına tabedir: <Term>FlatList yenidən render olunanda pəncərədəki hər sətir üçün
          renderItem-i çağırır</Term>, və onu keçməyə imkan verən bir şey olmasa, hər sətir yenidən render olunur.
          Telefonda bu render-lər JS thread-də işləyir, toxunuşları emal edən eyni thread-də.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Nə işə salır">
            FlatList PureComponent-dir: props-larından biri yeni dəyər olanda yenidən render olunur. Inline{' '}
            <Code>renderItem</Code>, <Code>keyExtractor</Code> və ya style object-i hər valideyn render-ində yenidir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sətrə keçməyə nə imkan verir">
            sətir komponentində <Code>memo</Code> və eyni qalan props: eyni item object-i, aşağı ötürülən inline arrow
            funksiya və ya object olmadan.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Key-lər">
            <Code>keyExtractor</Code> olmasa, FlatList <Code>item.key</Code>, sonra <Code>item.id</Code>, sonra isə
            index işlədir. Index key-ləri yuxarıya əlavə edəndə hər sətrin kimliyini dəyişir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Data dəyişiklikləri">
            FlatList yalnız <Code>data</Code> və ya başqa prop dəyişəndə yenilənir. Sətrin göstərdiyi, amma props-unda
            olmayan state üçün <Code>extraData</Code> lazımdır, yoxsa sətirlər köhnə dəyər göstərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sətir komponentlərini memo ilə bük, renderItem və keyExtractor-u sabit saxla (useCallback və ya komponentdən kənarda təyin et).',
            'Sətirlər əlavə oluna, silinə və ya yeri dəyişə bilirsə, onlara index-dən yox, data-dan sabit key (id) ver.',
            'memo sətrinə yeni arrow funksiya və ya object ötürmə; əvəzinə id və sabit handler ötür.',
            'Data-nı immutable yenilə: dəyişiklik üçün yeni array, dəyişməyən sətirlər üçün eyni item object-ləri.',
            'Əvvəl və sonra render-ləri say (burada olduğu kimi sayğac və ya React DevTools profiler); memo-nun da qiyməti var.',
            'Sabit hündürlüklü sətirlər üçün getItemLayout əlavə et ki, siyahı hər sətri ölçmədən sıçrasın və sürüşsün.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Heç vaxt keçməyən memo">
            <Code>onPress={'{() => open(item.id)}'}</Code> alan memo sətri hər render-də yeni funksiya alır, ona görə memo
            müqayisə edir, dəyişiklik tapır və yenə render edir (quiz 1).
          </Trap>
          <Trap title="Bir inline prop kifayətdir">
            <Code>renderItem</Code>-i sabit edib <Code>keyExtractor</Code> və ya <Code>contentContainerStyle</Code>-ı
            inline saxlamaq yenə də hər valideyn render-ində siyahını yenidən render edir.
          </Trap>
          <Trap title="Məsələ siyahının uzunluğunda deyil">
            1000 sifariş və ya 100,000: FlatList əvvəlcə eyni 10 sətri render edir. Artan qiymət bu sətirlərin nə qədər
            tez-tez yenidən render olunması və hər birinin nə qədər ağır olmasıdır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə React Native 0.89-un real JavaScript-ini (FlatList, memo və renderer) React Native-in test setup-ı
            ilə Jest altında işlədir; native view-lar onun mock-larıdır, ona görə telefon və kadr vaxtı yoxdur. Saylar
            realdır. React-in re-render qaydalarının özü{' '}
            <LessonLink course="react" slug="why-rerender">
              Why components re-render
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? Sətirlər memo ilə bükülüb və renderItem sabitdir, ona görə deyilir ki, toxunuş artıq siyahını yenidən render etmir. Bir toxunuşda neçə sətir render olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. keyExtractor inline arrow-dur, ona görə FlatList hər render-də yeni prop alır və renderItem-i yenidən çağırır. Sonra hər sətir yeni onOpen arrow-u alır, memo dəyişiklik görür və 10-unu da render edir. keyExtractor-u kənara çıxar və id ilə sabit handler ötür."
          />
          <Quiz
            filename="predict.jsx"
            question="Sətirlər memo-dur və renderItem picked-dən asılıdır. Cake-ə toxunmaq onu seçir. O işarələnibmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bəli. renderItem picked-i dependency kimi göstərir, ona görə toxunuşdan sonra yeni funksiyadır; FlatList yenidən render olunur və sətrin picked prop-u dəyişir. Boş dependency siyahısı ilə köhnə işarə görünərdi; renderItem eyni qalmalı olanda extraData bunun üçündür."
          />
          <Quiz
            filename="predict.jsx"
            question="Sətirlər memo-dur və renderItem sabitdir, amma item-lərdə id əvəzinə sku var və keyExtractor yoxdur. Yuxarıya sifariş əlavə olunanda neçə sətir render olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hamısı, 10. Key və id olmadığından FlatList index-ə keçir, ona görə əlavədən sonra hər index-də başqa item olur: hər sətrin props-u dəyişir və memo keçə bilmir. keyExtractor={(o) => o.sku} bunu 1-ə endirir."
          />
        </div>
      </Section>
    </Article>
  )
}
