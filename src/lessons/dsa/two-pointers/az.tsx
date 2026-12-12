import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Two pointers and sliding windows". Technical terms (two pointers, brute force, pointer,
 * index, sliding window, target, lo, hi, O(n)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Sıralı array və target',
    caption: 'nums-da cəmi 10 olan iki ədəd tap. Array kiçikdən böyüyə sıralanıb və daha sürətli üsul məhz bu sıraya arxalanır.',
  },
  {
    title: 'Brute force: hər cüt',
    caption: 'bruteForce hər ədədi özündən sonrakı hər ədədlə cütləşdirir: (1, 3), (1, 4), (1, 6)… Altı ədəd 15 cüt verir; n ədəd n(n − 1) / 2.',
  },
  {
    title: '10-cu cütdə tapıldı',
    caption: '1 ilə beş cütün hamısı, 3 ilə dörd cütün hamısı alınmır, (4, 6) isə yoxlanan 10-cu cütdür. Sıralı düzülüşdən heç istifadə olunmadı.',
  },
  {
    title: 'Two pointers uclardan başlayır',
    caption: 'lo ən kiçik ədədi, hi ən böyüyü göstərir. Onların cəmi ən geniş ehtimaldır: qalan hər şey bir tərəfdə daha kiçik ədəddir.',
  },
  {
    title: '1 + 11 çox böyükdür: 11-i at',
    caption: '12 > 10. 11 ən kiçik ədədlə birlikdə artıq çox böyükdür, deməli başqa istənilən ədədlə də. 11 çıxır, hi sola keçir.',
  },
  {
    title: '1 + 8 çox kiçikdir: 1-i at',
    caption: '9 < 10. 1 qalan ən böyük ədədlə birlikdə çox kiçikdir, ona görə 1 cavabda ola bilməz. lo sağa keçir.',
  },
  {
    title: '3 + 8 çox böyükdür: 8-i at',
    caption: '11 > 10. 8 qalan ən kiçik ədədlə çox böyükdür, ona görə 8 çıxır və hi sola keçir.',
  },
  {
    title: '3 + 6 çox kiçikdir: 3-ü at',
    caption: '9 < 10. Hər yoxlama bir ədədi birdəfəlik kənara qoyur, pointer-lər isə yalnız bir-birinə doğru hərəkət edir.',
  },
  {
    title: '4 + 6 = 10',
    caption: 'Beşinci yoxlama target-ə düşür. On yox, beş yoxlama, n böyüdükcə fərq də böyüyür.',
  },
  {
    title: 'Bütün cütlər yox, bir keçid',
    caption: 'Hər yoxlama bir ədədi atır, ona görə ən çoxu n − 1 yoxlama olur: O(n). 1 000 ədəd üçün bu ən çoxu 999 yoxlamadır, 499 500-ə qədər cütə qarşı.',
  },
]

export const legend = ['indi müqayisə olunur', 'bu yoxlama ilə atıldı', 'atılıb', 'cüt']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brute force hər cüt haqqında eyni sualı verir və cavablardan heç nə öyrənmir. Two pointers isə hər cavabın
          dediyindən istifadə edir. Sıralı array-də <Code>nums[lo] + nums[hi]</Code> çox böyükdürsə,{' '}
          <Code>nums[hi]</Code> qalan <em>hər</em> tərəfdaşla çox böyükdür, çünki <Code>nums[lo]</Code> onların ən
          kiçiyidir. Bir müqayisə bütöv bir cüt sırasını kənara qoyur, ona görə bir index irəliləyə bilər və heç vaxt
          geri qayıtmır. Yalnız irəli gedən iki index cəmi ən çoxu n mövqedən keçir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Əks uclar">
            <Code>lo</Code> soldan, <Code>hi</Code> sağdan, bir-birinə doğru. Cüt cəmləri, palindrome-lar, yerində
            tərsinə çevirmə. Sıralı data və ya simmetrik sual tələb edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Eyni istiqamət">
            yavaş və sürətli index. Sürətli oxuyur, yavaş yazır: ikinci array olmadan dublikatları silmək və ya yerində
            filtrləmək.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sliding window">
            iki index arasındakı aralıq. Sağa getmək bir element əlavə edir, sola getmək birini çıxarır, ona görə
            pəncərənin cəmi və ya sayı yenidən hesablanmır, O(1)-də yenilənir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Cütlər üzrə brute force O(n²)-dir: n(n − 1) / 2 cüt.',
            'Hər addım ən azı bir pointer-i tərpədirsə və heç bir pointer geri qayıtmırsa, two pointers O(n)-dir.',
            'Hər hərəkətin niyə təhlükəsiz olduğunu yaz: hansı elementləri kənara qoyur və niyə onların heç biri cavabda ola bilməz.',
            'Two pointers ilə cüt cəmi sıralı array tələb edir. Input sıralı deyilsə, əvvəlcə sıralamaq O(n log n)-dir, ya da O(n) üçün görülmüş dəyərlərin Set-indən istifadə et.',
            'Sliding window cari cəmi saxlayır: sağdan girən elementi əlavə et, soldan çıxanı çıx.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="lo <= hi yox, lo < hi">
            Cüt üçün iki fərqli element lazımdır. <Code>{'lo <= hi'}</Code> ilə loop elementi özü ilə cütləşdirə və
            yalnız bir 5 olduğu halda 10 target-i üçün 5 + 5 qaytara bilər.
          </Trap>
          <Trap title="Sıralanmamış input arqumenti sındırır">
            “Çox böyükdür, sağ ucu at” qaydası yalnız sağ uc ən böyük olanda doğrudur. Sıralanmamış data-da two pointers
            səssizcə cütləri buraxır.
          </Trap>
          <Trap title="Sıralama ilkin index-ləri itirir">
            Sual ilkin array-dəki mövqeləri soruşursa, <Code>[value, index]</Code> cütlərindən ibarət array-i sırala və
            ya əvəzində dəyərdən index-ə <Code>Map</Code> istifadə et.
          </Trap>
          <Trap title="String-lər üzərində pəncərəyə cəm yox, say lazımdır">
            “Təkrarsız ən uzun substring” üçün pəncərənin vəziyyəti simvol saylarının <Code>Map</Code>-idir. Pattern
            eynidir: sağda böyüt, pəncərə yanlış olduqca solda kiçilt.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Heç bir cüt 100 etmir. Neçə yoxlama olur və pointer-lər harada dayanır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Bütün cəmlər 100-dən kiçikdir, ona görə yalnız lo hərəkət edir: 0, 1, 2, 3, 4, 5. lo hi-yə çatanda loop bitir. Altı ədəd üçün beş yoxlama, brute force isə 15 cütün hamısını yoxlayardı."
          />
          <Quiz
            question="Pəncərə cəmləri hansılardır və ən böyüyü hansıdır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birinci pəncərə 2 + 1 + 5 = 8-dir. Hər sürüşmə yeni elementi əlavə edir və çıxanı çıxır: 8 + 1 − 2 = 7, 7 + 3 − 1 = 9, 9 + 2 − 5 = 6. k nə olursa olsun, hər pəncərə iki əməliyyata başa gəlir."
          />
          <Quiz
            question="Sonda slow + 1 və array necə görünür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="fast hər elementi oxuyur; slow yalnız fast yeni dəyər tapanda irəliləyir və onu oraya yazır. İlk 4 slot 1 2 3 4 saxlayır. Qalanı ilkin array-dən qalıb: yerində işləyən alqoritmlər uzunluq qaytarır, ondan sonrakı hər şey zibildir."
          />
        </div>
      </Section>
    </Article>
  )
}
