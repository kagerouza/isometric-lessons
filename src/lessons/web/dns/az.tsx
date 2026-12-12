import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "DNS". Technical terms (DNS, resolver, cache, TTL, zone, record, query, UDP, datagram,
 * header, label, NXDOMAIN, authoritative, recursive, lookup, threadpool…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Kiçik DNS server',
    caption:
      'Nümunə UDP üzərində öz DNS server-ini işə salır. Onun zone-u bircə ad bilir: shop.test 10.0.0.7-dir. O, bu ad üçün authoritative-dir: heç kimdən soruşmur.',
  },
  {
    title: 'Resolver-i ona yönəlt',
    caption:
      'Adətən maşının recursive resolver-dən soruşur, o da sənin üçün root → .test → authoritative server yolunu gəzir. Burada Resolver birbaşa bizim port-dakı 127.0.0.1-ə gedir.',
  },
  {
    title: 'İlk lookup: cache boşdur',
    caption:
      'shop.test cache-də yoxdur, ona görə client sual göndərir: shop.test-in A record-unu (IPv4 ünvanı) soruşan bir kiçik UDP datagram.',
  },
  {
    title: 'Sual byte-lar kimi gəlir',
    caption:
      '12 byte-lıq header, sonra uzunluq prefiksli label-lər şəklində ad: 4 shop 4 test 0. Server query-ni sayır və label-ləri yenidən shop.test-ə çevirir.',
  },
  {
    title: 'Zone-da tapıldı',
    caption: 'zone["shop.test"] [10, 0, 0, 7]-dir. Server xəta əvəzinə record ilə cavab verəcək.',
  },
  {
    title: 'Cavab TTL daşıyır',
    caption:
      'Cavab sualı kopyalayır və bir A record əlavə edir: type, class, 300 saniyəlik TTL (byte-lar 0 0 1 44) və 4 byte-lıq ünvan. TTL onu hər kəsin nə qədər cache edə biləcəyini deyir.',
  },
  {
    title: 'Çap olundu və cache-ləndi',
    caption:
      'Client ünvanı və TTL-i çap edir və cavabı cache-ində saxlayır. Brauzer, OS və yoldakı hər resolver də eyni şeyi edir, hər biri TTL-ə qədər.',
  },
  {
    title: 'İkinci lookup: heç bir paket yoxdur',
    caption:
      'shop.test cache-dədir, ona görə şəbəkəyə heç nə getmir. Cavab ani gəlir və server bundan xəbər tutmur. Sayta ikinci girişin DNS-i ötürməsinin səbəbi budur.',
  },
  {
    title: 'x.test: yenidən soruş',
    caption: 'x.test cache-də yoxdur, ona görə yeni sual çıxır. Server ikinci query-ni sayır.',
  },
  {
    title: 'Zone-da yoxdur: NXDOMAIN',
    caption:
      'Zone-da x.test yoxdur. Server record-suz və response code 3, NXDOMAIN ilə cavab verir: “bu ad mövcud deyil”. Bu, timeout deyil, real cavabdır.',
  },
  {
    title: 'Node bunu ENOTFOUND adlandırır',
    caption:
      'resolve4 ENOTFOUND code-u ilə reject olunur. Nümunə uğursuzluğu cache-ləmir; real resolver-lər isə NXDOMAIN-i zone-un təyin etdiyi müddətə cache-ləyir.',
  },
  {
    title: 'Üç lookup, iki sual',
    caption:
      'Server üç lookup üçün iki dəfə cavab verdi. Cache-in hər qatı belə işləyir: TTL bitənə qədər növbəti lookup heç nəyə başa gəlmir və server onu görmür.',
  },
]

export const legend = ['indi işləyir', 'yoldadır / saxlanılıb', 'tapıldı / cache hit', 'belə ad yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>DNS</Term> adlardan record-lara gedən paylanmış lookup cədvəlidir. <Term>Authoritative</Term> server öz
          zone-u üçün həqiqi cavabı saxlayır. <Term>Recursive resolver</Term> gəzintini sənin əvəzinə edir: root
          server-lər <Code>.test</Code>-ə, o da zone-un server-inə yönəldir. Hər cavab <Term>TTL</Term> ilə gəlir və onu
          görən hər qat (resolver, OS, brauzer) onu o qədər saxlaya bilər. Lookup-ların çoxunun maşından heç çıxmamasının
          səbəbi budur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Sual və cavab">
            adətən hər tərəfə bir UDP datagram. Sual record tipini adlandırır: IPv4 üçün A, IPv6 üçün AAAA, CNAME, MX,
            TXT.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="TTL">
            cavabın cache-lənə biləcəyi saniyələr. Qısa TTL saytı tez köçürməyə imkan verir; uzun TTL lookup-ları qənaət
            edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="NXDOMAIN">
            adın mövcud olmadığını bildirən real cavab (response code 3). Resolver-lər onu da cache-ləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Cache-lənmiş cavab heç nəyə başa gəlmir: TTL bitənə qədər nə paket, nə round trip.',
            'IP literal-lar ümumiyyətlə lookup olunmur; dns.lookup onları olduğu kimi qaytarır.',
            'dns.lookup libuv threadpool-da əməliyyat sistemindən (hosts faylı, OS cache) istifadə edir; dns.resolve* isə real DNS query-ləri göndərir və hosts faylını ötürür.',
            'DNS record-unu dəyişmək hər client üçün yalnız onun cache-dəki nüsxəsi bitəndə qüvvəyə minir.',
            'Cavabsızlıq və rədd olunmuş port uğursuzluqdur; NXDOMAIN isə cavabdır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Nə müşahidə olundu, nə izah olundu">
            Konsol, byte-lar və query sayı realdır: nümunə özü DNS server-dir. Root və TLD server-lərindən keçən recursive
            gəzinti izah olunur, işə salınmır; nümunə 127.0.0.1-də authoritative cavab verir.
          </Trap>
          <Trap title="Köçməzdən əvvəl TTL-i azalt">
            Record-un TTL-i bir gündürsə, client-lər onu dəyişdikdən sonra köhnə ünvanı bir gün saxlaya bilər. TTL-i bir gün
            əvvəl azalt, köç, sonra yenidən artır.
          </Trap>
          <Trap title="dns.lookup threadpool-u bloklaya bilər">
            <Code>dns.lookup</Code> <Code>fs</Code> və <Code>crypto</Code> ilə paylaşılan dörd thread-lik libuv pool-unda
            işləyir. Yavaş lookup-lar fayl oxumalarını ləngidə bilər. <Code>dns.resolve4</Code> şəbəkədən istifadə edir və
            bunu etmir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="dns.lookup-a iki IP ünvanı verilir. Nə qayıdır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="IP literal lookup tələb etmir: Node onu tanıyır və family-si (4 və ya 6) ilə olduğu kimi qaytarır. Heç yerə sual göndərilmir."
          />
          <Quiz
            filename="predict.js"
            question="Cache cavabları 300 saniyəlik TTL müddətində saxlayır. Bu anlarda hansı lookup-lar hit olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="t=0 miss olur və 300-ə qədər cache-lənir. 100 və 299 hit olur. Düz 300-də entry bitib (expires > now false-dur), ona görə miss olur və 600-ə qədər cache-lənir, bu da 450-ni hit edir."
          />
          <Quiz
            filename="predict.js"
            question="Resolver artıq heç kimin dinləmədiyi port-a yönəlib. Hansı xətanı alırsan?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="localhost-da əməliyyat sistemi UDP datagram-a “port unreachable” ilə cavab verir, Node isə bunu ECONNREFUSED kimi bildirir. Real DNS server cavab verərdi; susan server isə timeout ilə bitərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
