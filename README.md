# Alp Antrenör

Kişiye özel **antrenman + beslenme + takviye** programı hazırlayıp **PDF** olarak indiren, sadece antrenörün kullandığı web paneli.

- Danışanın bilgilerini gir: kilo, boy, yaş, hedef, seviye, uyku, iş ve idman saatleri, alerjiler, sağlık durumu, sakatlıklar.
- Program kural tabanlı motorla saniyeler içinde hazırlanır: kalori, makrolar, öğün saatleri, gramajlı menü, alternatifler, takviyeler, haftalık idman bölünmesi, hareket fotoğrafları ve video linkleri, 4 haftalık ilerleme planı.
- PDF'ten önce her satırı düzenleyebilirsin.
- **PDF indir** ya da telefonda **Paylaş** ile doğrudan WhatsApp'a gönder.
- **Danışanlar** sekmesinde geçmiş programlar durur. **Sonraki ay programı** ile 2. ay, 3. ay programları hazırlanır; hareketler her ay değişir.
- **Ayarlar** sekmesinden marka adı, logo, renk, Instagram ve WhatsApp, takviye listesi (marka, link, indirim kodu) ve PDF'teki sabit notlar değiştirilir.

## Veriler nerede?

Sunucu ve veritabanı yok, tamamen ücretsiz. Danışan bilgileri sadece kullandığın cihazın tarayıcısında saklanır; site adresini bilen biri bile senin danışanlarını göremez. Telefon ile bilgisayar arasında taşımak için **Ayarlar → Yedek indir / Yedek yükle** kullanılır. Ara ara yedek almanı öneririm.

## Nasıl hesaplıyor?

| Konu | Yöntem |
|---|---|
| Bazal metabolizma | Mifflin-St Jeor; yağ oranı girildiyse Katch-McArdle |
| Günlük harcama | İş tipi ve haftalık idman gününe göre aktivite katsayısı |
| Kalori hedefi | Yağ yakımı −%20 (en fazla −600 kcal), kas +%10, sıkılaşma −%5. Güvenli alt sınır uygulanır |
| Protein | Hedefe göre 1,8–2,2 g/kg; kilolu danışanlarda düzeltilmiş kilo |
| Öğün saatleri | Kalkıştan 30 dk sonra kahvaltı, idmandan 1,5–3 saat önce spor öncesi öğün, idmandan 40 dk sonra öğün, uykudan en az 1,5–2 saat önce son öğün; aralar en fazla 4,5 saat |
| İdman | 2 gün tüm vücut · 3 gün tüm vücut ya da itiş/çekiş/bacak · 4 gün üst/alt · 5–6 gün itiş/çekiş/bacak |
| Güvenlik | Sakatlıkta riskli hareketler çıkar. Sağlık sorunu, 18 yaş altı ya da hamilelikte uyarıcı takviyeler eklenmez ve ekranda uyarı çıkar |

## Yayınlama (ücretsiz)

Site tamamen statik (HTML + JS). İki ücretsiz yol var:

1. **GitHub Pages:** Repoyu herkese açık yap (Settings → General → Change visibility). Settings → Pages → Source: **GitHub Actions** seç. Her `main` güncellemesinde test edilip yayınlanır. Kodda kişisel veri yok; danışan bilgileri sadece senin tarayıcında.
2. **Netlify / Cloudflare Pages:** Ücretsiz hesap aç, bu repoyu bağla. Build komutu boş, yayın klasörü `/`. Repo gizli kalabilir.

Telefonda siteyi açıp **Ana ekrana ekle** dersen uygulama gibi açılır.

## Geliştirme

```bash
npm test          # motor testleri (120 farklı profil)
npm start         # http://localhost:8080
```

Klasörler:

- `js/data`: egzersiz kütüphanesi, besin tablosu, varsayılan ayarlar
- `js/engine`: hesaplama motoru
- `js/pdf.js`: PDF tasarımı
- `js/app.js`: arayüz

Hareket fotoğrafları [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain) projesinden alındı. PDF kütüphanesi pdfmake (MIT).
