# Heselo məhsul və marketinq konteksti

**Versiya** v1

**Son yenilənmə** 2026-12-02

## Məhsul və auditoriya

Heselo vaxtla xidmət göstərən məkanlar üçün bulud əsaslı bron və kassa sistemidir. Məkan sahibləri və administratorlar masa, stansiya və otaq bronlarını, sessiyaları və ödənişləri bir paneldən idarə edirlər.

- Əsas auditoriya PlayStation klubları, bilyard zalları və antikafelərdir.
- Karaoke, launj və digər dəstəklənən məkan növləri hero-nun dərhal altındakı məkanlar bölməsində aydın göstərilir.
- Məkan sahibi doluluğu, gəliri və növbə bağlanışını izləyir. Administrator bronu idarə edir, vaxtı uzadır, məhsulu hesaba əlavə edir və ödənişi qəbul edir.
- Tipik problemlər bronların ayrı-ayrı yerlərdə qeyd edilməsi, sessiya vaxtının əl ilə hesablanması və məhsul sifarişlərinin yekun hesabda gözdən qaçmasıdır. Bunlar məhsulun həll etdiyi iş ssenariləridir.

## Məhsul funksiyaları

- Bron cədvəli masa, stansiya və otaqların bronunu yaratmağa, köçürməyə və ləğv etməyə imkan verir.
- Canlı zal paneli aktiv, boş və vaxtı bitmiş resursları göstərir. Sessiya vaxtını izləmək və uzatmaq, vaxtla məhsul sifarişlərini bir hesabda toplamaq mümkündür.
- Kassa növbə və günün bağlanışını dəstəkləyir. Anbarda məhsul qalığı və sayım izlənir.
- Müştəri kartında ziyarət tarixçəsi göstərilir. İşçilər üçün icazələr və qoruma kodu mövcuddur.
- Hesabatların əhatəsi, resurs və işçi limitləri plana bağlıdır. Daha geniş planlar bir hesabda bir neçə məkan idarəetməsini və geniş analitikanı dəstəkləyir.

Funksiya istinadı [Azərbaycan dilində plan təsvirləri](../src/i18n/messages/az.ts).

## Qiymət və sınaq

Starter, Plus və Pro abunələrinin qiyməti və resurs limiti məkan növünə görə dəyişir. Səhifə aktual qiymətləri açıq abunə kataloqundan alır. Kataloq əlçatan olmadıqda repodakı ehtiyat qiymətlər tətbiq olunur.

- **PlayStation və oyun klubu** — 25 / 39 / 55 AZN aylıq, 8 / 16 / 24 stansiyaya qədər.
- **Bilyard** — 29 / 45 / 59 AZN aylıq, 6 / 12 / 18 masaya qədər.
- **Antikafe** — 32 / 49 / 65 AZN aylıq, 8 / 16 / 24 zonaya qədər.
- **Karaoke və launj** — hər biri üçün 39 / 55 / 75 AZN aylıq, 4 / 8 / 12 otağa qədər.

Rəqəmlər Starter / Plus / Pro sırası ilə ehtiyat kataloqdan götürülüb. Həmin kataloqda illik məbləğ aylıq məbləğin 10 mislidir. Cari təklif və limitlər üçün [qiymət kataloquna](../src/lib/venueOffers.ts) və [qiymət səhifəsinə](https://heselo.online/az/pricing/) baxın.

Sınaq iki gün pulsuzdur və kart tələb olunmur. Əsas düymə istifadəçini birbaşa [Heselo qeydiyyatına](https://app.heselo.online/register) aparır. WhatsApp və qiymət keçidləri ikinci dərəcəlidir. [Qeydiyyat keçidinin mənbəyi](../src/lib/site.ts).

## Təsdiqlənmiş Azərbaycan dilində hero

- **H1** — PlayStation klubları, bilyard zalları və antikafelər üçün bron və kassa sistemi
- **Alt mətn** — Bronu, oyun vaxtını və ödənişi bir paneldən idarə edin.
- **Əsas düymə** — Pulsuz sınağa başla
- **Düymə qeydi** — 2 gün pulsuz sınaq, kart tələb olunmur
- **Məhsul görüntüsü** — İlk baxışda bir masa və ya stansiyanın statusu, canlı taymeri və hesab məbləği oxunur. Mobil görünüşdə bir iri aktiv kart göstərilir.
- **Mobil ilk ekran** — 375–430 px enlərdə başlıq, alt mətn və əsas düymə sürüşdürmədən görünür. Düymə tam enlidir və hündürlüyü ən azı 48 px-dir.

## Ana səhifənin təsdiqlənmiş axını

1. Bu mənim məkanıma uyğundur?
2. Hansı işimi asanlaşdırır?
3. Necə işləyir?
4. Qiyməti nədir?
5. Necə başlayım?

## Mesaj və məhsul sübutu

Əsas məqsəd ziyarətçini pulsuz sınaq qeydiyyatına yönəltməkdir. Mətnlərdə məkan sahibinin gündəlik sözlərinə üstünlük verin. «Bron», «oyun vaxtı», «hesab», «kassa» və «anbar» işlədin. Funksiyaları «masanı açın, vaxtı izləyin, sifarişi əlavə edin, hesabı bağlayın» kimi konkret nümunələrlə izah edin. İnteraktiv zal demosu status, taymer və hesabı göstərir. Müştəri rəyi və nəticə rəqəmləri üçün təsdiqlənmiş mənbə tələb olunur.

## Dəyişiklik tarixçəsi

- v1 (2026-12-02) — İlkin kontekst, təsdiqlənmiş ana səhifə qərarları və repodakı məhsul faktları.
