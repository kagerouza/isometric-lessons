import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Guards and roles". Technical terms (guard, metadata, Reflector, handler, route, role, token,
 * session, request, provider…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər route üçün bir guard',
    caption:
      'AuthGuard-ı APP_GUARD provider-i kimi qeydiyyatdan keçirmək onu tətbiqdəki hər handler-dən əvvəl işlədir və Nest-ə onun asılılıqlarını (burada Reflector-u) inject etməyə imkan verir. Yeni route-lar default olaraq qorunur.',
  },
  {
    title: 'Roles və Public sadəcə etiketdir',
    caption:
      "SetMetadata class-a və ya metoda dəyər bağlayır və başqa heç nə etmir. Api üzərindəki @Roles('admin') və health üzərindəki @Public() guard-ın oxuyacağı etiketlərdir.",
  },
  {
    title: 'Public route',
    caption:
      'GET /health-in header-i yoxdur. Guard public-i əvvəl handler-dən, sonra class-dan oxuyur və health-də true tapır. true qaytarır: 200, user lazım deyil.',
  },
  {
    title: 'User yoxdur: 401',
    caption:
      'GET /report public deyil və x-user yoxdur. Guard UnauthorizedException throw edir, ona görə cavab 401-dir: sən login olmamısan. Handler heç vaxt işləmir.',
  },
  {
    title: 'Səhv rol: 403',
    caption:
      'İndi rolu user olan user var. Report-a class-dan götürülmüş admin lazımdır. Guard false qaytarır, Nest isə false-u ForbiddenException-a çevirir: 403, login olub, amma icazə yoxdur.',
  },
  {
    title: 'Düzgün rol: 200',
    caption: 'admin rolu ilə hər yoxlama keçir, guard true qaytarır və nəhayət handler işləyir.',
  },
  {
    title: 'Əvvəl metod, sonra class',
    caption:
      'getAllAndOverride əvvəl handler-ə, sonra class-a baxır və tapdığı ilk dəyəri qaytarır. Metoddakı @Roles class-ın rollarını əvəz edir. Yalnız class-ı oxumaq onu nəzərə almazdı.',
  },
  {
    title: 'Açılana qədər hər route bağlıdır',
    caption:
      'Guard qlobal olduğu üçün yeni controller kiminsə onu əlavə etməyi xatırlamasına ehtiyac olmadan qorunur. Bunun qiyməti @Public() çıxış yoludur: health check-də onu unut, load balancer 401 alsın.',
  },
]

export const legend = ['diqqətdəki request və ya yoxlama', 'sakit duran metadata', 'keçdi və ya lazım olduğu kimi rədd olundu', 'fail olan yoxlama', 'istifadə olunmur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Guard</Term> handler-dən əvvəl işləyən və bəli və ya xeyr cavabı verən funksiyadır. O,{' '}
          <Code>ExecutionContext</Code> alır, ona görə request-i və onu hansı class və metodun emal edəcəyini bilir,{' '}
          <Term>Reflector</Term> ilə isə decorator-ların onlara qoyduğu <Term>metadata</Term>-nı oxuya bilir.{' '}
          <Code>@Roles()</Code> və <Code>@Public()</Code> kimi decorator-lar yalnız etiketdir; onlara məna verən yeganə
          şey guard-dır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Etiketlər">
            <Code>SetMetadata(key, value)</Code> class-da və ya metodda dəyər saxlayır. Guard-ın oxumasa, onu heç nə
            oxumur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Cavab">
            davam etmək üçün <Code>true</Code>, 403 Forbidden üçün <Code>false</Code> qaytar, ya da öz exception-ını throw
            et (heç user olmayanda 401 Unauthorized).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Default olaraq qlobal">
            <Code>APP_GUARD</Code> provider-i hər route-da işləyir və service-ləri inject edə bilir. Route-lar qoşulmaq
            əvəzinə public etiketi ilə çıxır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Harada baxmalı">
            metadata-nı handler-dən və class-dan oxu (<Code>getAllAndOverride</Code>), yoxsa metod səviyyəsindəki
            etiketlər səssizcə nəzərə alınmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Düzgün user olmayanda 401, icazəsi olmayan user olanda 403 işlət. false qaytarmaq həmişə 403 deməkdir.',
            'Controller-ə görə @UseGuards əvəzinə açıq @Public() ilə bir qlobal guard-a üstünlük ver: unudulmuş guard açıq fail olur, unudulmuş @Public isə bağlı.',
            'Metodun class-ını əvəz edə bilməsi üçün etiketləri getAllAndOverride([handler, class]) ilə, birləşdirmək üçün getAllAndMerge ilə oxu. Heç vaxt ikisindən yalnız birini oxuma.',
            'Guard-lar route-a girişi həll edir, record-a yox. "Bu user invoice 7-ni redaktə edə bilərmi?" handler-də və ya service-də data-ya qarşı yoxlama tələb edir.',
            'Kimliyi client-in idarə etdiyi header-lərdən kənarda saxla: real guard token və ya session-u yoxlayır və yalnız sonra içindəki rollara etibar edir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Səhv yerdən oxunan metadata">
            <Code>reflector.get(key, context.getClass())</Code> yalnız class etiketlərini görür.{' '}
            <Code>@Roles(&apos;admin&apos;)</Code>-i bir metoda qoy, guard bunu heç vaxt görməyəcək (quiz 1).
          </Trap>
          <Trap title="Route-a giriş record-a giriş deyil">
            Hər user-ə <Code>GET /invoices/:id</Code> çağırmağa icazə verən guard yenə də invoice-un onun olduğuna əmin
            olmalıdır. Bu, Security kursundakı broken-authorization dərsidir.
          </Trap>
          <Trap title="Guard-lar və başqa transport-lar">
            Eyni guard HTTP request olmayan WebSocket-lər və ya microservice-lər üçün də işləyə bilər.{' '}
            <Code>switchToHttp()</Code> onda faydalı heç nə qaytarmır; əvvəlcə <Code>context.getType()</Code>-ı yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 və 127.0.0.1-də real HTTP request-lərlə işləyir (port heç vaxt çap olunmur). x-user və
            x-role header-ləri guard-ın məntiqi qısa qalsın deyə yoxlanmış token-in yerini tutur. Listing Nest
            import-larını və <Code>opts</Code>-u buraxır; checker onları əlavə edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu PR-ı approve edərdinmi? Delete-i yalnız admin üçün edir. Rolu user olan user onu çağırır."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Guard rolları yalnız class-dan oxuyur, class-ın isə rolu yoxdur, ona görə need undefined-dır və hər request keçir. Metoddakı @Roles('admin') heç vaxt oxunmur. [c.getHandler(), c.getClass()] ilə getAllAndOverride işlət."
          />
          <Quiz
            filename="predict.ts"
            question="Class-a admin lazımdır; /me user deyir. User hər iki route-u çağırır. Nə qayıdır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="getAllAndOverride tapdığı ilk dəyəri qaytarır, class-dan əvvəl handler. /me-nin öz @Roles('user')-i var, ona görə user keçir. /report-un yoxdur, ona görə class-ın admin-i tətbiq olunur: 403."
          />
          <Quiz
            filename="predict.ts"
            question="Bir guard false qaytarır, digəri UnauthorizedException throw edir. Hər route hansı status və mesajı qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="false Nest-ə Forbidden resource mesajı ilə ForbiddenException throw etdirir. Öz exception-ını throw etmək status-u özün həll etmək deməkdir: 401 Unauthorized."
          />
        </div>
      </Section>
    </Article>
  )
}
