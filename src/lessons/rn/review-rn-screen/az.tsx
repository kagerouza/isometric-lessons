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
 * Azerbaijani copy for "Review a React Native screen". Technical terms (render, renderItem, memo, useCallback,
 * interval, focus, useFocusEffect, AppState, subscription, listener, AsyncStorage, Keychain, Keystore, token, JS
 * thread…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İşləyən ekran',
    caption:
      'Bu sifarişlər ekranını AI yazıb. Compile olur, siyahı görünür, sıralama işləyir və data yenilənir. Simulator-da heç nə səhv görünmür. Onu işlət və əvəzinə say.',
  },
  {
    title: 'Bir toxunuş, on sətir',
    caption:
      'Sort-a toxunmaq yalnız label-i dəyişir, amma ekran yenidən render olunur, renderItem yeni arrow-dur, Row-da isə memo yoxdur: görünən 10 sətrin hamısı toxunuşları emal edən JS thread-də yenidən render olunur.',
  },
  {
    title: 'Düzəliş: sətirlər keçsin',
    caption:
      'Row-dakı memo order eyni object olanda hər sətrə keçməyə imkan verir. useCallback ilə bir dəfə yaradılan renderItem isə FlatList-in cell-lərini yenidən render etməsinə qənaət edir.',
  },
  {
    title: 'Details altında sorğular',
    caption:
      'İstifadəçi sifarişi açır. Details üstə push olunur, Orders isə mount olunmuş qalır, ona görə interval-ı davam edir: heç kimin görmədiyi siyahı üçün bir dəqiqədə 60 sorğu.',
  },
  {
    title: 'Düzəliş: yalnız focus-da sorğula',
    caption:
      'Ekran focus alanda interval-ı başlat, focus-u itirəndə təmizlə: React Navigation-da useFocusEffect. Mount olunmuş görünən demək deyil.',
  },
  {
    title: 'Bir qayıdışa üç sorğu',
    caption:
      'AppState subscription-ı heç vaxt silinmir. Üç gəlişdən sonra üç listener canlıdır, ikisi artıq olmayan ekranlardan, və tətbiqə bir qayıdış üç sorğu göndərir.',
  },
  {
    title: 'Düzəliş: subscription-ı sil',
    caption:
      'addEventListener-in qaytardığını saxla və cleanup-da clearInterval-ın yanında remove() çağır. Onda hər ekranın yaşadığı müddətdə bir listener-i olur, sonra isə heç biri.',
  },
  {
    title: 'Token adi faylda',
    caption:
      'Session token-i AsyncStorage-ə düşdü, bu isə tətbiqin qovluğunda şifrələnməmiş fayldır. Telefonun backup-ı olan hər kəs onu oxuya bilər.',
  },
  {
    title: 'Düzəliş: Keychain',
    caption:
      'Token-lər expo-secure-store və ya react-native-keychain ilə Keychain və ya Keystore-a gedir, orada onları OS şifrələyir. AsyncStorage ayarlar və cache data üçün qalır.',
  },
  {
    title: 'Hər tapıntının rəqəmi var',
    caption:
      'Dörd problem, heç biri tətbiqə baxmaqla görünmür, hər biri saymaqla tapılıb: render-lər, sorğular, listener-lər və diskdə olan. Review-da rəqəmləri istə, düzəlişdən sonra yenə say.',
  },
]

export const legend = ['indi review olunur', 'hələ review olunmayıb', 'düzəliş', 'problem, sübutu ilə', 'həll olunub']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          React Native ekranı simulator-da hazır görünə bilər, amma yenə də JS thread-i, batareyanı və istifadəçinin
          data-sını boşa xərcləyə, ya da token sızdıra bilər. Bunların heç biri tətbiqə baxmaqla görünmür.{' '}
          <Term>Onu işlədərək və sayaraq review et</Term>: toxunuşa düşən render-lər, ekran örtülü olanda sorğular,
          ekran getdikdən sonra canlı listener-lər, diskə yazılanlar.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Render-lər">
            sətirləri dəyişməyən toxunuşda neçə sətrin render olunduğunu say. Inline <Code>renderItem</Code> və{' '}
            <Code>memo</Code>-suz sətir görünən hər sətri render edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Örtülü olanda iş">
            üstə başqa ekran push olunanda sorğuları və timer-ləri say. Stack ekranları mount olunmuş qalır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Subscription-lar">
            bir neçə gəlişdən sonra listener-ləri say. Effect-in subscribe olduğu hər şey cleanup-da silinməlidir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Storage">
            nəyin hara yazıldığına bax. AsyncStorage adi fayldır; token-lər Keychain və ya Keystore-a aiddir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Pull request ilə sübut istə: render sayları, sorğu sayları, profiler trace, “sürətli hiss olunur” yox.',
            'Hər effect üçün nəyi başlatdığını, nə vaxt dayandığını, ekran örtülü və ya tətbiq background-da olanda işləməli olub-olmadığını yoxla.',
            'Hər siyahı üçün sətrin memo olunduğunu, props-unun sabit olduğunu və key-inin data-dan gəldiyini yoxla.',
            'Storage-ə yazılan hər dəyər üçün hara getdiyini və kimin oxuya biləcəyini yoxla.',
            'Təklif olunan düzəlişi problemi tapan eyni say ilə yoxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Başqa şeyi düzəldən düzəliş">
            Background-da interval-ı dayandırmaq yaxşıdır, amma başqa ekranın altında sorğunu dayandırmır: tətbiq bütün
            vaxt foreground-dadır (quiz 2).
          </Trap>
          <Trap title="Burada vacib olan memo-dur">
            Eyni item object-ləri ilə sətirdəki <Code>memo</Code> hər sətrə keçmək üçün kifayətdir (quiz 1). Sabit
            renderItem həm də FlatList-in cell-lərini yenidən render etməsinə qənaət edir; sətrə ötürülən inline arrow
            ikisini də pozardı.
          </Trap>
          <Trap title="Bir listener düzdür">
            Cleanup düzəlişindən sonra üç gəliş bir listener qoyur: hələ açıq olan ekranınkı (quiz 3). Sıfır açıq ekranın
            artıq yenilənmədiyi demək olardı.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə React Native 0.89-un real JavaScript-ini (FlatList, Pressable, effect-lər və renderer) React Native-in
            test setup-ı ilə Jest altında işlədir. AsyncStorage, OS-un AppState event-ləri və stack modelləşdirilib, telefon
            isə yoxdur, ona görə saylar realdır, vaxtlar isə yoxdur. Hər problemin öz dərsi var:{' '}
            <LessonLink course="rn" slug="flatlist-tuning">
              FlatList rows that re-render
            </LessonLink>
            ,{' '}
            <LessonLink course="rn" slug="screens-stay-mounted">
              Screens stay mounted
            </LessonLink>
            ,{' '}
            <LessonLink course="rn" slug="app-state">
              Background and foreground
            </LessonLink>{' '}
            və{' '}
            <LessonLink course="rn" slug="storage-and-secrets">
              Storage and secrets
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Render sayı üçün bu düzəlişi approve edərdinmi? O, Row-u memo ilə bükür, renderItem-i isə inline saxlayır. Sort toxunuşunda neçə sətir render olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="0, ona görə bu say üçün bəli. FlatList yenə yenidən render olunur və inline renderItem-i çağırır, amma hər Row eyni order object-ini alır, ona görə memo onu keçir. renderItem-i də sabit etmək cell-lərin işinə qənaət edir."
          />
          <Quiz
            filename="predict.jsx"
            question="Sorğular üçün bu düzəlişi approve edərdinmi? Interval indi tətbiq background-a keçəndə dayanır. Details üstdə olanda bir dəqiqədə neçə sorğu olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Yenə 60, ona görə xeyr. Tətbiq foreground-dan heç çıxmayıb; ekran sadəcə örtülüb. Interval-ı focus-a bağla (useFocusEffect), istəyirsənsə background pauzasını da saxla."
          />
          <Quiz
            filename="predict.jsx"
            question="Listener-lər üçün bu düzəlişi approve edərdinmi? Effect indi subscription-ını silir. Üç gəlişdən sonra, sonuncusu hələ açıq olanda, tətbiqə bir qayıdışda neçə sorğu olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="1, hələ açıq olan ekrandan: bəli. Bağlanan iki gəliş listener-lərini cleanup-da silib."
          />
        </div>
      </Section>
    </Article>
  )
}
