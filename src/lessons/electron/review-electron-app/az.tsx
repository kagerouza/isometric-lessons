import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Review an Electron app". Technical terms (handler, preload, nodeIntegration, contextIsolation,
 * contextBridge, ipcRenderer, will-navigate, userData, reply, require, sandbox…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Qeyd görüntüləyicisi',
    caption:
      'AI bu tətbiqi bir dəfəyə yazıb: doc oxumaq, settings saxlamaq və user-i almaq üçün handler-lər, pəncərə və səhifə. İşləyir və hər funksiya işləyir.',
  },
  {
    title: 'Əvvəlcə pəncərəyə bax',
    caption:
      'nodeIntegration: true və contextIsolation: false. Bu iki sətir hər digər bug-ın nə qədər pis olduğunu həll edir, ona görə hər şeydən əvvəl onları review et.',
  },
  {
    title: 'Səhifədə Node var',
    caption:
      'Səhifədə typeof require function-dır. Oraya düşən istənilən script, qeydin HTML-indən və ya ələ keçirilmiş kitabxanadan, Node-u işlədə bilər: fayllar, process-lər, şəbəkə.',
  },
  {
    title: 'Preload IPC-ni verir',
    caption:
      'window.ipc bütöv ipcRenderer-dir, ona görə səhifə istənilən kanalı istənilən arqumentlə invoke edə bilər. Node söndürülsə belə, bu main-in açdığı hər şeydir.',
  },
  {
    title: 'İstənilən yol',
    caption:
      'doc aldığı istənilən adı docs qovluğuna birləşdirir. ../main.js çölə çıxır və səhifə tətbiqin öz mənbəyini oxuyur. İstifadəçinin oxuya bildiyi istənilən faylı oxuya bilərdi.',
  },
  {
    title: 'Kodun yanında saxlanıb',
    caption:
      'save settings.json-u main.js-in yanına yazır. Burada işləyir; quraşdırılanda app folder read-only olur və hər save uğursuz olur.',
  },
  {
    title: 'Cavabda funksiya',
    caption:
      'user metodu olan object qaytarır. Funksiyalar clone oluna bilmir, ona görə bütün cavab uğursuz olur və səhifə user-i heç vaxt almır.',
  },
  {
    title: 'Link tətbiqdən çıxır',
    caption:
      'Qeyddəki link location.href-i dəyişir. Heç nə onu dayandırmır: tətbiqin öz pəncərəsi, bütün ayarları ilə, indi başqa saytı göstərir.',
  },
  {
    title: 'Digər saytda da Node var',
    caption:
      'Yüklədiyi səhifə də require alır və ondan done göndərmək üçün istifadə edir. Qeydin link verdiyi istənilən sayt istifadəçinin maşınında kod işlədə bilər. Bu ən pis deşikdir və ilk düzəldilməlidir.',
  },
  {
    title: 'Risk sırası ilə düzəlt',
    caption:
      'Node off və isolation on, dar contextBridge API-si, will-navigate guard-ı, siyahıya qarşı yoxlanan doc adları, userData-da settings, adi data cavabları.',
  },
]

export const legend = ['indi review olunur', 'hələ review olunmayıb', 'düzəliş', 'sübutu ilə deşik', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Electron tətbiqini review etmək <Term>səhifənin nə etməyə icazəsi olduğunu</Term> review etməkdir. Fərz et ki,
          nə vaxtsa səhifədə sənin yazmadığın script işləyəcək: qeydin HTML-i, ələ keçirilmiş dependency, linkin açdığı
          sayt. Sonra tətbiqi həmin script-in gözü ilə oxu: nəyə çata bilər (pəncərə ayarları), nə istəyə bilər (preload
          və IPC handler-ləri) və hara gedə bilər (naviqasiya). Hər cavab “mümkün qədər az” olmalıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Pəncərə ayarları">
            <Code>nodeIntegration: true</Code> və ya <Code>contextIsolation: false</Code> səhifədəki istənilən script-i
            istifadəçinin hüquqları olan koda çevirir.{' '}
            <LessonLink course="electron" slug="node-in-the-page">
              Səhifədə Node
            </LessonLink>{' '}
            dərsinə bax.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Preload">
            <Code>ipcRenderer</Code>-i və ya ümumi kanalı açmaq hər handler-i verir.{' '}
            <LessonLink course="electron" slug="exposing-too-much">
              Çox şey açmaq
            </LessonLink>{' '}
            dərsinə bax.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Handler-lər">
            hər biri etibarsız input qəbul edən API-dir: yollar, ölçülər, URL-lər yoxlanmalıdır.{' '}
            <LessonLink course="electron" slug="checking-the-sender">
              Göndərəni yoxlamaq
            </LessonLink>{' '}
            və{' '}
            <LessonLink course="electron" slug="custom-protocols">
              file:// və custom protocol-lar
            </LessonLink>{' '}
            dərslərinə bax.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Naviqasiya">
            <Code>will-navigate</Code> guard-ı olmadan link səlahiyyətli pəncərəni istənilən yerə aparır.{' '}
            <LessonLink course="electron" slug="navigation-and-new-windows">
              Naviqasiya və yeni pəncərələr
            </LessonLink>{' '}
            dərsinə bax.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Default-ları saxla: nodeIntegration off, contextIsolation on, sandbox on. Onlardan birini söndürən istənilən dəyişikliyi rədd et.',
            'contextBridge ilə adlı funksiyalar aç, heç vaxt ipcRenderer-in özünü və ya kanal adını səhifənin seçdiyi kanalı yox.',
            'Hər handler arqumentinə düşmən kimi bax: fayl adlarını allow-list et (və ya yolu resolve edib qovluğun içində qaldığını yoxla), ölçüləri məhdudlaşdır, tipləri yoxla.',
            'Öz səhifələrindən başqa hər yerə naviqasiyanı və yeni pəncərələri blokla; xarici linkləri scheme-i yoxladıqdan sonra shell.openExternal ilə aç.',
            'Data-nı kodun yanına yox, userData-ya yaz (Data harada yaşayır dərsinə bax).',
            'Handler-lərdən adi data qaytar (IPC-dən nə keçir dərsinə bax) və release-dən əvvəl tətbiqi bir dəfə düşmən səhifə ilə işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Hər şey işləyir">
            Bu deşiklərin heç biri demo-da görünmür: hər funksiya işləyir, təhlükəli ayarlar isə çox vaxt kodu qısaldır.
            Yalnız davranışı yox, ayarları və körpünü review et.
          </Trap>
          <Trap title="Yolu yox, string-i düzəltmək">
            Addan <Code>../</Code>-i silmək düzəliş deyil: <Code>....//</Code> bir keçiddən sonra yenidən{' '}
            <Code>../</Code> olur (quiz 1). Tam yolu resolve et və qovluqla başladığını yoxla, ya da adı siyahıda axtar.
          </Trap>
          <Trap title="Düzəlişlərin sırası">
            Əvvəlcə başqa kodun işləməsinə imkan verəni düzəlt (səhifədə Node, açıq preload, naviqasiya), sonra data
            sızdıranı (istənilən yol), sonra istifadəçilər üçün sınanı (kodun yanında settings, cavablarda funksiyalar).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə gizli pəncərəsi olan real Electron 39 tətbiqidir. “Digər sayt” linkin aça biləcəyi istənilən saytın
            yerinə duran 127.0.0.1-dəki lokal http server-dir, hər deşik isə zərərsiz bir şeylə göstərilir:{' '}
            <Code>typeof require</Code>, tətbiqin öz <Code>main.js</Code>-ini oxumaq, fayl yolu. Əvvəlki dərsləri oxu:{' '}
            <LessonLink course="electron" slug="main-and-renderer">
              Main və renderer
            </LessonLink>
            ,{' '}
            <LessonLink course="electron" slug="preload-and-isolation">
              Preload və context isolation
            </LessonLink>
            ,{' '}
            <LessonLink course="electron" slug="what-crosses-ipc">
              IPC-dən nə keçir
            </LessonLink>
            ,{' '}
            <LessonLink course="electron" slug="where-data-lives">
              Data harada yaşayır
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu düzəlişi approve edərdinmi? Doc oxuyucu indi addan ../-i silir. Üç oxuma nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. replace yalnız birinci ../-i silir, ....// isə yeni ../-ə çevrilir, ona görə üçüncü oxuma çölə çıxıb main.js-i qaytarır. Yolu resolve et və docs-un içində qaldığını yoxla, ya da yalnız tanınmış adlara icazə ver."
          />
          <Quiz
            filename="predict.js"
            question="Səhifə xarici sayta link-ə klik edir. Main-də yalnız file: səhifələrə icazə verən will-navigate guard-ı var. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="will-navigate request-dən əvvəl işləyir, ona görə preventDefault onu dayandırır: sayta heç vaxt müraciət olunmur və pəncərə öz səhifəsində qalır. Xarici linkləri isə shell.openExternal ilə browser-də aç."
          />
          <Quiz
            filename="predict.js"
            question="Default webPreferences ilə preload window.ipc-i də təyin edir. Səhifə nəyi görə bilir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Səhifədə require yoxdur, window.ipc isə preload-un öz isolated world-ündə təyin olunub, ona görə səhifə onu görmür. Yalnız contextBridge-in açdığı keçir: burada bir funksiya, done."
          />
        </div>
      </Section>
    </Article>
  )
}
