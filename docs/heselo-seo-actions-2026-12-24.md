# Heselo üçün axtarış və müraciət planı

24 dekabr 2026. Aşağıdakı sorğular yoxlanacaq fərziyyələrdir. Search Console göstəriciləri aşağıda verilib. Ümumi bazar üzrə axtarış həcmi məlum deyil.

| Hədəf səhifə | AZ | RU | EN |
|---|---|---|---|
| /solutions/gaming/ | PlayStation klub proqramı | программа для PlayStation-клуба | PlayStation club software |
| /solutions/billiards/ | bilyard zalı üçün proqram | программа для бильярдного клуба | billiards club software |
| /solutions/antikafe/ | antikafe vaxt uçotu | программа для антикафе | anti-café billing software |
| /guides/billiards-software-comparison/ | bilyard proqramlarının müqayisəsi | сравнение программ для бильярда | billiards software comparison |
| /guides/anticafe-rent-cost-calculation/ | antikafedə icarə xərcinin hesablanması | расчёт аренды антикафе | anti-café rent calculator |

Hər yolu müvafiq dil prefiksi ilə yoxlayın. Kalkulyator saatlıq gəliri hesablayır. İcarə bələdçisi xərcləri və zərərsizlik həddini izah edir.

## Ölçmə

1. Search Console-da son 28 tam günü əvvəlki 28 günlə müqayisə edin. Ölkə, səhifə və sorğu üzrə klik, göstərilmə, CTR və orta mövqeyi çıxarın. Brend sorğularını ayrıca qiymətləndirin.
2. Yayımdan sonra URL Inspection ilə hər dil üzrə üç satış səhifəsinin indeks vəziyyətini və Google-ın seçdiyi əsas URL-i yoxlayın. Sitemap ünvanı https://heselo.online/sitemap.xml-dir.
3. GA4 DebugView və Metrica-da WhatsApp və Telegram keçidlərini (generate_lead), tarif seçimini (pricing_select) və sınağa keçidi (demo_signup_click) yoxlayın. Keçid sayını təsdiqlənmiş satışdan ayrı saxlayın.
4. Mobil PageSpeed Insights nəticələrində LCP elementini müəyyənləşdirin. Əsas səhifədə canlı panel var. Real istifadəçi məlumatı varsa 75-ci persentildə LCP ≤ 2,5 s, INP ≤ 200 ms və CLS ≤ 0,1 hədəflərini yoxlayın.

## Tərəfdaşlıq və müştəri nümunələri

- PS avadanlığı təchizatçılarına klub açılışı bələdçisini, bilyard masası satıcılarına saatlıq tarif bələdçisini, antikafe sahiblərinə icarə hesablamasını təklif edin. Yalnız oxucuya fayda verən redaksiya keçidlərini izləyin.
- Razılıq verən klubdan əvvəlki iş qaydasını, ölçmə müddətini, seans sayını və növbə bağlanmasına sərf olunan vaxtı toplayın. Klubun təsdiq etdiyi sitatı və yoxlanmış nəticəni uyğun satış səhifəsində dərc edin.
- Hər keçid üzrə mənbə səhifəni, hədəfi, tarixi, yönləndirilmiş ziyarətləri və müraciətləri qeyd edin. Ödənişli keçidlərdə rel="sponsored" istifadə edin.
- info@heselo.online poçt qutusu yaradılıb sınaq məktubunu qəbul etdikdən sonra PUBLIC_HESELO_CONTACT_EMAIL dəyərini yeniləyin. SMTP göndəricisini ayrıca yoxlayın.

## Google Search Console üzrə ilkin göstəricilər

24 dekabr 2026 tarixində yoxlanmış canlı sayt. Lokal dəyişikliklər bu dövrlərdə yayımlanmayıb.

| Üç dildə 9 satış səhifəsi | Göstərilmə | Klik | CTR |
|---|---:|---:|---:|
| 27 oktyabr – 23 noyabr | 158 | 10 | 6,33% |
| 24 noyabr – 21 dekabr | 198 | 7 | 3,54% |

- URL Inspection hər doqquz səhifənin indeksləndiyini və Google-ın seçdiyi əsas URL-in elan edilən ünvanla eyni olduğunu göstərdi.
- Google sitemap-ı son dəfə 19 dekabrda oxuyub. 216 URL, 0 xəta, 0 xəbərdarlıq. Son dövrdə 66 URL göstərilmə alıb. Qalan 150 URL-in indeks vəziyyəti bu göstəricidən bilinmir.
- Sayt üzrə “playstation and xbox internet cafe timer” 6 göstərilmə, “что такое стоп чек в антикафе” 5 göstərilmə alıb. Hər iki sorğu üzrə klik sayı sıfırdır. Bunlar ümumi bazar həcmini göstərmir.
- /ru/guides/how-to-open-playstation-club/ səhifəsi 354 göstərilmə və 12 klik alıb. Bu səhifədən oyun klubu təklifinə keçidləri ayrıca izləmək faydalıdır.

## Klik almayan səhifələr üzrə yoxlama

24 noyabr – 21 dekabr 2026 dövründə 4–20-ci mövqelərdə 17 sorğu 39 göstərilmə və 0 klik alıb. Ən çox göstərilmə alan iki sorğu “vip room management software” və “что такое стоп чек в антикафе” olub (hərəsi 5). Bu həcm nəticə proqnozu üçün azdır.

- 150 səhifənin hamısı canlı saytda HTTP 200 qaytardı, indekslənməyə açıq idi və öz ünvanını əsas URL kimi göstərirdi. Bu, Google indeksində olduqlarını təsdiqləmir. 127-si bələdçidir. 125 səhifədə Article şəkli çatışmırdı.
- 23 sentyabr – 23 noyabr dövründə həmin səhifələrin 16-sı göstərilmə alıb. Əvvəlcə 48 göstərilmə almış /az/guides/dine-alternative/ səhifəsinin indeks statusunu yoxlayın.
- 90 gün ərzində rəqib adları ilə sayta görünürlük gətirən sorğulara “dine az” (20) və “hasansoft playstation” (1) daxildir. Bunlar rəqiblərin öz saytlarının trafik məlumatları deyil.
- “ps club”, “anticafe” və “which pos systems offer end-of-day cash reconciliation?” sorğularında birdən çox səhifə göründü. Hər sorğu 2–4 göstərilmə alıb. Səhifələri birləşdirmək üçün kifayət qədər sübut yoxdur.
- Başlıq sınağına AZ dilində PS klub açılışı, RU dilində antikafe tarifi, karaoke biznes planı və PS klub idarəetməsi, EN dilində karaoke bronu, antikafe və VIP otaq səhifələri daxildir. Yayımdan sonra 28 tam günü əvvəlki 28 günlə eyni səhifə, sorğu və cihaz üzrə müqayisə edin.
- WhatsApp keçidləri üçün GA4-də generate_lead hadisəsini method=whatsapp üzrə ayırın. Eyni şəxsin təkrar kliklərini sifariş kimi saymayın. Satışa çevrilməni yalnız təsdiqlənmiş müraciət və satış qeydləri ilə hesablamaq olar.
