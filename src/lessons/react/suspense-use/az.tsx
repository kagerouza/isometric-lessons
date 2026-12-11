import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Suspense and use()". Technical terms (Suspense, boundary, fallback, promise,
 * use(), resolve, suspend, render, component, commit, pre-warm…) stay in English, as do code and labels.
 */

export const steps: StepCopy = [
  {
    title: 'İki promise başlayır',
    caption:
      'Əvvəlcə modul işləyir: userP 500 ms-də, postsP 1500 ms-də resolve olacaq. Onlar component-lərdən kənarda yaşayır, ona görə hər render eyni iki promise-i oxuyur.',
  },
  {
    title: 'App render olur',
    caption:
      'App iç-içə iki Suspense boundary qaytarır. Boundary özü heç nə göstərmir: o, hazır olmayan child-ları tutan yerdir.',
  },
  {
    title: 'User render olur',
    caption: 'React xarici boundary-yə daxil olur və User-i çağırır. O, log yazır, sonra use(userP)-yə çatır.',
  },
  {
    title: 'use(userP) suspend edir',
    caption:
      'Promise hələ pending-dir, ona görə use() dəyər qaytara bilmir. Əvəzində throw edir və User yarıda dayanır. 21-ci sətirdən sonrakı heç nə işləmir.',
  },
  {
    title: 'Ən yaxın boundary tutur',
    caption:
      'React User-dən yuxarı, ən yaxın Suspense-ə, yəni xarici boundary-yə qalxır və child-lar əvəzinə onun fallback-ını render edir. Daxili boundary və Posts-a hələ baxılmayıb.',
  },
  {
    title: 'Fallback commit olunur',
    caption: 'React dərhal commit edir: ekranda "loading page…" görünür. İstifadəçi boş səhifə yox, dərhal nəsə görür.',
  },
  {
    title: 'Pre-warm: yenə User',
    caption:
      'Sonra React 19 suspend olmuş subtree-ni arxa planda bir daha render edir ki, başlanmalı başqa iş varsa tapsın. User işləyir və eyni promise-də suspend edir.',
  },
  {
    title: 'Pre-warm: Posts',
    caption:
      'Bu dəfə React daxili boundary-yə də girir. Posts postsP-də suspend edir və daxili fallback render olur. Bunların heç biri commit olunmur: ekran "loading page…"-də qalır.',
  },
  {
    title: 'userP resolve olur (500 ms)',
    caption:
      'use() userP-yə .then bağlamışdı. İndi o işləyir və React gözləyən boundary üçün retry planlaşdırır. App ondan yuxarıdadır və yenidən işləmir.',
  },
  {
    title: 'Retry: User "Ada" alır',
    caption: 'User yenidən əvvəldən işləyir. Bu dəfə use(userP) resolve olmuş promise tapır və dərhal "Ada" qaytarır.',
  },
  {
    title: 'Posts hələ gözləyir',
    caption:
      'Posts yenə suspend edir, amma indi ən yaxın boundary daxili olandır. O, Posts-u tutur, ona görə xarici boundary öz real content-ini göstərə bilir.',
  },
  {
    title: 'Commit: səhifənin bir hissəsi',
    caption: 'Başlıq görünür, daxili boundary-nin yerində isə "loading posts…" durur. İç-içə boundary-lər səhifəni hissə-hissə doldurur.',
  },
  {
    title: 'postsP resolve olur (1500 ms)',
    caption: 'İkinci promise da tamamlanır. React yalnız daxili boundary-ni retry edir: App, xarici boundary və User olduğu kimi qalır.',
  },
  {
    title: 'Retry: Posts render olur',
    caption: 'Posts yenidən işləyir və use(postsP) 3 qaytarır. Eyni component, eyni sətir, amma promise tamamlandığı üçün nəticə başqadır.',
  },
  {
    title: 'Commit: tam səhifə',
    caption: 'Daxili fallback "3 posts" ilə əvəzlənir. Bütün promise-lər resolve olub və hər boundary öz child-larını göstərir.',
  },
]

export const legend = ['indi render olur', 'render olub', 'suspend / pending', 'resolve olub']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>use(promise)</Code> component-ə hələ olmayan dəyəri oxumağa imkan verir. Promise resolve olubsa,{' '}
          <Code>use</Code> adi funksiya kimi onun dəyərini qaytarır. Hələ pending-dirsə, component <Term>suspend</Term> edir:{' '}
          <Code>use</Code> throw edir, həmin component-in render-i dayanır və React ağacda yuxarıda kömək axtarır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Suspend">
            component sona çata bilmir. React promise-i yadda saxlayır və ona <Code>.then</Code> bağlayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ən yaxın boundary">
            React ən yaxın <Code>{'<Suspense>'}</Code>-ə qalxır və həmin boundary-nin bütün child-ları əvəzinə onun{' '}
            <Code>fallback</Code>-ını render edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Resolve və retry">
            promise tamamlananda React boundary-nin child-larını yenidən render edir. Bu dəfə <Code>use</Code> dəyəri
            qaytarır və real content fallback-ı əvəz edir.
          </KeyItem>
        </KeyList>
        <p>
          Retry component-i əvvəldən təzə çağırmaqdır, 21-ci sətirdən davam etmək deyil. Ona görə promise hər çağırışda
          eyni obyekt olmalıdır: React onu tanıyır və saxladığı nəticəni oxuyur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'use(promise) resolve olmuş promise-in dəyərini qaytarır, pending olanda isə suspend edir. Reject olmuş promise ən yaxın error boundary-yə throw edir.',
            'Suspend olmuş component-i yuxarıdakı ən yaxın Suspense tutur. O boundary-nin içindəki hər şey, sibling-lər də daxil, fallback ilə əvəzlənir.',
            'İç-içə boundary-lər səhifəni bölür: daxili boundary içindəkini tutur, ona görə xarici content əvvəl görünə bilir.',
            'Promise resolve olanda React gözləyən boundary-dən retry edir. Ondan yuxarıdakı component-lər yenidən render olmur.',
            'React 19-da fallback göstərildikdən sonra React suspend olmuş subtree-ni arxa planda pre-warm edir ki, sibling-lər öz request-lərini tez başlasın.',
            'Digər hook-lardan fərqli olaraq use if və loop içində çağırıla bilər. Amma yenə də render zamanı çağırılmalıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Promise-i render zamanı yaratmaq">
            <Code>use(fetchUser())</Code> hər çağırışda yeni promise qurur. Hər retry yeni pending promise alır, yenə
            suspend edir və fallback heç vaxt getmir. Promise-i render-dən kənarda yarat: loader-də, cache-də, parent Server
            Component-də və ya key-ə görə cache edən library-də.
          </Trap>
          <Trap title="Artıq resolve olmuş promise də bir dəfə suspend edir">
            Adi promise öz vəziyyətini sinxron göstərmir. React onu ilk dəfə görəndə bir tick gözləməlidir, ona görə
            fallback qısa müddət görünə bilər. Library-lər dəyəri promise ilə birlikdə cache edərək bunun qarşısını alır.
          </Trap>
          <Trap title="Bütün səhifə üçün tək boundary">
            Yuxarıda tək Suspense ən yavaş promise bitənə qədər hər şeyi gizlədir. Boundary-ləri müstəqil yüklənən
            hissələrin ətrafına qoy ki, sürətli content yavaşı gözləməsin.
          </Trap>
          <Trap title="Fallback-lar throttle olunur">
            React yeni göstərilən fallback-ı content-i açmazdan əvvəl qısa müddət (təxminən 300 ms) ekranda saxlayır ki,
            sürətli promise-lər titrəmə yaratmasın. Nümunədəki gecikmələr kifayət qədər uzundur, ona görə bu görünmür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Render içində yaradılan promise: nə baş verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="fetchName()-in hər çağırışı yeni pending promise yaradır. Name suspend edir, React həmin promise-i gözləyir, retry edir və retry daha bir yeni promise yaradır. O heç vaxt resolve olmuş promise görmür, ona görə fallback həmişəlik qalır."
          />
          <Quiz
            question="İç-içə boundary-lər: hansı fallback görünür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Comments ən yaxın boundary olan daxili boundary-nin içində suspend edir, ona görə yalnız daxili fallback render olur. Xarici boundary-nin child-ları, Header də daxil, normal commit olunur. (Comments React 19-un pre-warm keçidində və promise resolve olanda bir dəfə də log yazır.)"
          />
          <Quiz
            question="Artıq resolve olmuş promise: fallback render olurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="React native promise-in vəziyyətini sinxron oxuya bilmir. İlk render-də use() .then bağlayır və suspend edir, ona görə fallback render olur. Bir tick sonra promise 'Ada' bildirir və React Name-i yenidən render edir."
          />
        </div>
      </Section>
    </Article>
  )
}
