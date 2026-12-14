import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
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
 * Azerbaijani copy for "Migrations and deploy order". Technical terms (deploy, migration, column, rename, backfill,
 * rollback, rolling deploy, server, query…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Versiya 1 işləyir',
    caption:
      'Tətbiqin v1-i istifadəçinin adını name adlı column-da saxlayır. Göndərdiyi hər query bu column-u adlandırır. Burada bir pg client hər versiyanın query-lərini göndərərək onu oynayır.',
  },
  {
    title: 'Bir dəfəyə rename et',
    caption:
      'v2 column-un full_name adlanmasını istəyir. Ağla gələn migration onu rename edir, migration-lar isə yeni kod deploy olunmazdan əvvəl işləyir. Bir müddət traffic-i hələ v1 qəbul edir.',
  },
  {
    title: 'Köhnə kod, yeni schema',
    caption:
      'v1 name istəyir, amma artıq name adlı column yoxdur. İstifadəçiləri göstərən hər səhifə migration commit olandan son v1 server-i əvəz olunana qədər fail olur.',
  },
  {
    title: 'Yazılar da fail olur',
    caption:
      'Qeydiyyat da eyni cür fail olur. Rolling deploy dəqiqələr çəkir, yəni bu, dəqiqələrlə xətadır. Əvvəl kodu deploy etmək kömək etmir: onda v2 hələ olmayan column-u istəyəcək.',
  },
  {
    title: 'Expand: rename yox, əlavə et',
    caption:
      'Rename-i geri al və üç deploy ilə yenidən başla. Deploy 1 name-in yanına yalnız full_name əlavə edir. Nullable column əlavə etmək onu tanımayan kod üçün heç nəyi dəyişmir.',
  },
  {
    title: 'Köhnə kod hələ işləyir',
    caption:
      'v1 adı əvvəlki kimi insert edir. Yeni sətrində full_name boşdur və bu hələlik normaldır: full_name-i hələ heç kim oxumur.',
  },
  {
    title: 'v2 hər ikisini yazır',
    caption:
      'Deploy 1 həm də v2-ni göndərir: o, hər iki column-a yazır və hələ name-i oxuyur. v1 və v2 yan-yana işləyərkən hər ikisi işləməyə davam edir.',
  },
  {
    title: 'Köhnə sətirləri doldur',
    caption:
      'Heç bir v1 qalmayanda artıq heç kim yalnız name yazmır. Backfill full_name-i olmayan sətirlərə name-i köçürür: Ana və Ben. İndi hər sətirdə hər ikisi var.',
  },
  {
    title: 'Deploy 2: oxumanı dəyiş',
    caption:
      'v3 full_name-i oxuyur və name yazmağı dayandırır. Bu təhlükəsizdir, çünki hər sətirdə artıq full_name var. v3 pis işləsə, v2-yə rollback da hələ təhlükəsizdir: name hələ yerindədir.',
  },
  {
    title: 'Deploy 3: contract',
    caption:
      'Yalnız heç bir v1 və ya v2 server-i qalmayanda və artıq onlara rollback etmək istəmədikdə son migration name-i drop edir. İşləyən heç nə onu istifadə etmir.',
  },
  {
    title: 'Üç deploy, sıfır xəta',
    caption:
      'Expand, migrate, contract. Hər addım özündən əvvəlki və sonrakı kodla işləyir, ona görə deploy heç vaxt ani olmalı deyil və heç vaxt sınıq ortası olmur.',
  },
]

export const legend = [
  'işləyən statement və ya migration',
  'işləyən versiya / column',
  'işlədi, uyğundur',
  'fail: köhnə kod, yeni schema',
  'sətir sayı',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Deploy heç vaxt bir an deyil. Migration işləyir, sonra server-lər bir-bir əvəz olunur və dəqiqələrlə database{' '}
          <Term>köhnə kodla yeni koda eyni vaxtda xidmət edir</Term>. Ona görə hər schema dəyişikliyi iki versiya ilə
          işləməlidir: ondan əvvəl işləyən və ondan sonra deploy olunan. Rename bunu bacarmır: köhnə koda köhnə ad, yeni
          koda yeni ad lazımdır. Cavab dəyişikliyi elə addımlara bölməkdir ki, hər biri hər iki tərəfi işlək saxlasın.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Expand">
            yenini köhnənin yanına əlavə et (nullable column, yeni table) və hər ikisinə yazan kodu göndər. Köhnə kod
            fərqinə varmır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Migrate">
            heç nə yalnız köhnə formada yazmayanda köhnə sətirləri backfill et, sonra yeni formanı oxuyan kodu göndər.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Contract">
            heç bir işləyən versiya və rollback edə biləcəyin heç bir versiya köhnəni istifadə etmədikdə onu drop et.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sınıq orta">
            rename, drop, default-u olmayan yeni NOT NULL column, dəyişən tip: hər biri onu gözləməyən versiyanı deploy
            nə qədər çəkirsə, o qədər sındırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Fərz et ki, köhnə və yeni kod eyni schema üzərində eyni vaxtda işləyir. Hər migration-ı hər ikisinə qarşı yoxla.',
            'İşləyən kodun istifadə etdiyi column-u heç vaxt rename və ya drop etmə. Yenisini əlavə et, sonrakı deploy-larda keç, ən sonda drop et.',
            'Yeni column-lar nullable olsun və ya default-u olsun ki, onları çəkməyən köhnə insert-lər işləsin.',
            'Backfill-i yalnız hər server yeni column-a yazandan sonra et, yoxsa arada yazılan sətirlər buraxılacaq.',
            'Köhnə column-u ayrıca, sonrakı deploy-da drop et: onu oxuyan koda rollback etməyəcəyinə əmin olanda.',
            'Hər deploy-u rollback ediləcək qədər kiçik saxla. Expand, migrate və contract bir yox, üç deploy-dur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ORM sənin əvəzinə rename edir">
            Kodda adı dəyişən model field-i column-u rename edən migration yarada bilər. Review-da bir səliqəli dəyişiklik
            kimi görünür. Yalnız model diff-ini yox, yaranan SQL-i oxu.
          </Trap>
          <Trap title="Tez işləyən backfill">
            Backfill-i dual-write ilə eyni deploy-da işlətmək boşluq qoyur: köhnə server-lər hələ yeni column-suz sətir
            yazır (quiz 3). Oxumanı dəyişməzdən əvvəl çatışmayan dəyərləri yenidən say.
          </Trap>
          <Trap title="Migration zamanı lock-lar">
            Bəzi ALTER-lər table-ı yenidən yazır və ya güclü lock gözləyib arxasındakı hər query-ni bloklayır. Bu,
            uyğunluqdan ayrı problemdir: PostgreSQL kursundakı{' '}
            <LessonLink course="pg" slug="safe-migrations">
              Safe migrations
            </LessonLink>{' '}
            dərsinə və backfill haqqında növbəti dərsə bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Database real PostgreSQL 18-dir. Tətbiq versiyaları simulyasiyadır: bir pg client hər versiyanın göndərəcəyi
            query-ləri rolling deploy-un göndərəcəyi ardıcıllıqla göndərir. Real deploy-larda onlar dəqiqələr boyu
            qarışır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="v2 üçün migration full_name-i NOT NULL kimi əlavə edir və v2 deploy olunmazdan əvvəl işləyir. Sonra v1 iki istifadəçi saxlayır, arada default əlavə olunur. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="v1 full_name göndərmir, ona görə column null olur və constraint sətri rədd edir. Default ilə eyni insert işləyir. Köhnə kod hələ insert edərkən yeni column-lar nullable olmalı və ya default-u olmalıdır."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, v3-ü göndərir və eyni release-də name column-unu drop edir. Rolling deploy zamanı nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Migration əvvəl işləyir, ona görə hələ name yazan hər v2 server-i əvəz olunana qədər fail olur, v2-yə rollback da artıq sınıqdır. Column-u sonrakı deploy-da, v2 tam gedəndən sonra drop et."
          />
          <Quiz
            filename="predict.js"
            question="Backfill v2 (hər iki column-a yazan) hələ yayılarkən işləyir. Neçə sətirdə full_name yoxdur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Backfill sıfır qoyur, sonra bir v1 server-i yalnız name ilə sətir yazır. v3 indi full_name-i oxumağa başlasa, Cy-nin dəyəri yoxdur. Backfill-i son v1 gedəndən sonra et və oxumanı dəyişməzdən əvvəl sayı yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
