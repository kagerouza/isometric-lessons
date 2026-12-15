import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Pipes and validation". Technical terms (DTO, pipe, ValidationPipe, whitelist, transform,
 * decorator, handler, body, request…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'DTO tipdir, yoxlama yox',
    caption:
      'CreateUser deyir ki, name ən azı 2 simvoldan ibarət string-dir. Decorator-lar yalnız qaydaları saxlayır. ValidationPipe işləyənə qədər onları heç nə tətbiq etmir.',
  },
  {
    title: 'Pipe yoxdur: hər şey içəri girir',
    caption:
      'Pipe olmadan parse olunmuş JSON birbaşa handler-ə gedir. Client isAdmin: true əlavə edib və o, saxlayacağın object-in içindədir. Onu heç kim istəməyib.',
  },
  {
    title: 'Runtime-da tiplər yoxdur',
    caption:
      'name: 1 rəqəmdir, amma handler-in parametr tipi string deyir. TypeScript tipləri kod işləyəndə mövcud deyil, ona görə heç nə fərq etmir: 201.',
  },
  {
    title: 'ValidationPipe qaydaları tətbiq edir',
    caption:
      'ValidationPipe ilə class-validator body-ni CreateUser-in decorator-larına görə yoxlayır. Hər iki qayda fail olur, ona görə pipe throw edir: hər qayda üçün bir mesajla 400. Handler heç vaxt işləmir.',
  },
  {
    title: 'Düzgündür, isAdmin isə hələ içəridə',
    caption:
      'Eyni pipe pis body-ni buraxır: name düzgündür, pipe isə yalnız qaydası olan property-ləri yoxlayır. isAdmin-in qaydası yoxdur, ona görə nə yoxlanır, nə silinir.',
  },
  {
    title: 'whitelist artıqları silir',
    caption:
      'whitelist: true decorator-u olmayan hər property-ni handler görməzdən əvvəl silir. Response yalnız name-i göstərir: isAdmin heç vaxt sənin koduna çatmır.',
  },
  {
    title: 'Və ya onları rədd et',
    caption:
      'forbidNonWhitelisted: true silməni error-a çevirir: 400, property isAdmin should not exist. Client-lər field-in səssizcə nəzərə alınmamasının əvəzinə yazı səhvindən xəbər tutur.',
  },
  {
    title: 'Bir dəfə qur, hər route üçün',
    caption:
      'app.useGlobalPipes pipe-ı hər handler üçün işlədir. Route-a ayrıca əlavə olunan pipe vacib olan həmin route-da asanlıqla unudulur; onu qlobal qur, ya da injection işlədə bilsin deyə APP_PIPE ilə.',
  },
  {
    title: 'Save-ə nə çatır',
    caption:
      'Handler aldığını olduğu kimi qaytarır. Pipe olmadan bu client-in xam JSON-udur, göndərməyi seçdiyi hər field ilə. whitelist ilə isə yalnız sənin DTO-nun elan etdiyidir.',
  },
]

export const legend = [
  'işləyən pipe option-u',
  'sakit duran field və ya qayda',
  'istənildiyi kimi yoxlanıb, silinib və ya rədd olunub',
  'yoxlanmadan keçib, fail olan qayda',
  'pipe yoxdur, silinib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          class-validator decorator-ları olan <Term>DTO</Term> class-ı qaydalar siyahısıdır, başqa heç nə. TypeScript
          tipləri runtime-da yox olur, ona görə <Code>@Body() dto: CreateUser</Code> client-in göndərdiyi hansı JSON
          olsa, odur. <Term>Pipe</Term> request ilə handler-in argument-ləri arasında işləyən qatdır;{' '}
          <Term>ValidationPipe</Term> DTO-nun decorator-larını oxuyub tətbiq edəndir. Onun option-ları DTO-nun
          qeyd etmədiyi field-lərə nə olacağını həll edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Pipe yoxdur">
            handler xam JSON-u alır: səhv tiplər və artıq field-lər də daxil.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="ValidationPipe">
            decorator-lu property-ləri yoxlayır və hər fail olan qayda üçün bir mesajla 400 cavab verir. Decorator-suz
            property-lərə toxunmur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="whitelist">
            decorator-u olmayan hər property-ni silir. <Code>forbidNonWhitelisted</Code> bunu əvəzinə 400-ə çevirir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="transform">
            adi object-i DTO-nun real instance-ına çevirir və bacardığı yerdə tipləri çevirir. Onsuz{' '}
            <Code>dto instanceof CreateUser</Code> false-dur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'ValidationPipe-ı whitelist: true ilə qlobal qeydiyyatdan keçir (useGlobalPipes və ya APP_PIPE provider-i). Route-a görə pipe kiminsə unutduğu olur.',
            'Hər DTO property-sinə decorator ver, hətta @IsOptional() və ya @IsString() kimi boşunu da. whitelist ilə decorator-suz property səssizcə atılır.',
            'Request DTO-nu heç vaxt birbaşa database save-ə və ya update-ə ötürmə: isAdmin, role və ya ownerId-ni client belə təyin edir.',
            'Route və query parametrləri həmişə string-dir. Onları rəqəm kimi işlətməzdən əvvəl ParseIntPipe, ParseUUIDPipe və oxşarlarını və ya transform: true işlət.',
            'İç-içə object-lərə @ValidateNested() və @Type(() => Child) lazımdır, yoxsa onların məzmunu heç vaxt yoxlanmır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Mass assignment">
            Yoxlanmamış body ilə <Code>repo.save(dto)</Code> və ya <Code>Object.assign(user, dto)</Code> client-ə
            təxmin edə bildiyi istənilən column-u təyin etməyə imkan verir. whitelist qoruyucu barmaqlıqdır; field-ləri
            əllə map etmək daha güclü həlldir. Daha geniş problemi Security kursu <Code>broken-authorization</Code>-da
            göstərir.
          </Trap>
          <Trap title="Yox olan field">
            whitelist açıq olanda decorator-u olmayan property error-suz silinir (quiz 1). Bu update kodunda bug kimi
            görünür, halbuki DTO sadəcə <Code>@IsEmail()</Code>-i unudub.
          </Trap>
          <Trap title="Interface-lər yoxlaya bilmir">
            <Code>interface</Code> və ya <Code>type</Code> kimi yazılmış DTO runtime-da heç nə qoymur: ValidationPipe-ın
            qaydaları oxuyacağı class yoxdur və hər şeyi buraxır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 və class-validator ilə işləyir; hər <Code>post()</Code> 127.0.0.1-də (port heç vaxt çap
            olunmur) fərqli pipe ilə təzə tətbiq başladır və status ilə body-ni çap edir. Handler aldığını qaytarır, bu da
            saxlayacağı şeyin yerini tutur. Listing Nest import-larını və <Code>opts</Code>-u buraxır; checker onları
            əlavə edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu PR-ı approve edərdinmi? İstifadəçilərə email-lərini dəyişməyə imkan verir. Handler nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. email-in decorator-u yoxdur, ona görə whitelist onu handler işləməzdən əvvəl silir: email heç vaxt saxlanmır və heç bir error səbəbini demir. DTO-ya @IsEmail() əlavə et."
          />
          <Quiz
            filename="predict.ts"
            question="Hər iki parametrin tipi number-dir. Hər handler-də typeof nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Route parametrləri həmişə string-dir; number tipi TypeScript-in runtime-da yoxlaya bilmədiyi iddiadır. ParseIntPipe onu həqiqətən çevirir (bacarmasa, 400 cavab verir)."
          />
          <Quiz
            filename="predict.ts"
            question="Eyni body iki dəfə göndərilir, əvvəl transform söndürülmüş, sonra açıq. dto CreateUser-in instance-ıdırmı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="transform olmadan pipe adi object-i yoxlayır və elə həmin object-i ötürür. transform: true ilə class-transformer-in qurduğu CreateUser instance-ını ötürür, ona görə class-dakı metodlar və default-lar işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
