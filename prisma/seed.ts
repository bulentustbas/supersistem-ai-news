import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
    },
  });

  // Create categories
  const categories = [
    { name: 'Yapay Zeka', slug: 'yapay-zeka', icon: 'Brain', color: '#3b82f6', order: 0 },
    { name: 'Makine Öğrenmesi', slug: 'makine-ogrenmesi', icon: 'Cpu', color: '#8b5cf6', order: 1 },
    { name: 'Doğal Dil İşleme', slug: 'dogal-dil-isleme', icon: 'MessageSquare', color: '#06b6d4', order: 2 },
    { name: 'Bilgisayarlı Görü', slug: 'bilgisayarli-gor', icon: 'Eye', color: '#f59e0b', order: 3 },
    { name: 'Robotik', slug: 'robotik', icon: 'Bot', color: '#ef4444', order: 4 },
    { name: 'Üretken AI', slug: 'uretken-ai', icon: 'Sparkles', color: '#10b981', order: 5 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  // Create menus
  const anaSayfa = await prisma.menu.upsert({
    where: { slug: 'ana-sayfa' },
    update: {},
    create: { title: 'Ana Sayfa', slug: 'ana-sayfa', url: '/', order: 0, isActive: true },
  });

  await prisma.menu.upsert({
    where: { slug: 'ai-haberleri' },
    update: {},
    create: { title: 'AI Haberleri', slug: 'ai-haberleri', url: '/kategori/yapay-zeka', order: 1, isActive: true },
  });

  await prisma.menu.upsert({
    where: { slug: 'makine-ogrenmesi-menu' },
    update: {},
    create: { title: 'Makine Öğrenmesi', slug: 'makine-ogrenmesi-menu', url: '/kategori/makine-ogrenmesi', order: 2, isActive: true },
  });

  await prisma.menu.upsert({
    where: { slug: 'dogal-dil-isleme-menu' },
    update: {},
    create: { title: 'Doğal Dil İşleme', slug: 'dogal-dil-isleme-menu', url: '/kategori/dogal-dil-isleme', order: 3, isActive: true },
  });

  const uretkenAi = await prisma.menu.upsert({
    where: { slug: 'uretken-ai-menu' },
    update: {},
    create: { title: 'Üretken AI', slug: 'uretken-ai-menu', url: '/kategori/uretken-ai', order: 4, isActive: true },
  });

  // Submenus for Üretken AI
  await prisma.menu.upsert({
    where: { slug: 'chatgpt' },
    update: {},
    create: { title: 'ChatGPT', slug: 'chatgpt', url: '/kategori/uretken-ai?tag=chatgpt', order: 0, parentId: uretkenAi.id, isActive: true },
  });

  await prisma.menu.upsert({
    where: { slug: 'midjourney' },
    update: {},
    create: { title: 'Midjourney', slug: 'midjourney', url: '/kategori/uretken-ai?tag=midjourney', order: 1, parentId: uretkenAi.id, isActive: true },
  });

  await prisma.menu.upsert({
    where: { slug: 'stable-diffusion' },
    update: {},
    create: { title: 'Stable Diffusion', slug: 'stable-diffusion', url: '/kategori/uretken-ai?tag=stable-diffusion', order: 2, parentId: uretkenAi.id, isActive: true },
  });

  await prisma.menu.upsert({
    where: { slug: 'robotik-menu' },
    update: {},
    create: { title: 'Robotik', slug: 'robotik-menu', url: '/kategori/robotik', order: 5, isActive: true },
  });

  await prisma.menu.upsert({
    where: { slug: 'hakkimizda' },
    update: {},
    create: { title: 'Hakkımızda', slug: 'hakkimizda', url: '/hakkimizda', order: 6, isActive: true },
  });

  // Create settings
  const settings = [
    { key: 'site_title', value: 'Supersistem' },
    { key: 'site_description', value: 'AI Haberleri ve Teknoloji Takibi' },
    { key: 'auto_collect_interval', value: '60' },
    { key: 'last_collect_time', value: new Date().toISOString() },
    { key: 'default_category_slug', value: 'yapay-zeka' },
  ];

  for (const setting of settings) {
    await prisma.settings.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  // Create sample news
  const yapayZeka = await prisma.category.findUnique({ where: { slug: 'yapay-zeka' } });
  const uretkenAiCat = await prisma.category.findUnique({ where: { slug: 'uretken-ai' } });
  const mlCat = await prisma.category.findUnique({ where: { slug: 'makine-ogrenmesi' } });
  const nlpCat = await prisma.category.findUnique({ where: { slug: 'dogal-dil-isleme' } });

  if (yapayZeka && uretkenAiCat && mlCat && nlpCat) {
    const sampleNews = [
      {
        title: 'OpenAI GPT-5 Modelini Duyurdu: Yapay Zekada Yeni Bir Çağ',
        slug: 'openai-gpt5-duyurdu',
        summary: 'OpenAI, en gelişmiş dil modeli GPT-5\'i resmi olarak duyurdu. Yeni model, önceki nesillere kıyasla çok daha güçlü akıl yürütme ve çoklu mod yeteneklerine sahip.',
        content: `OpenAI, beklenenden erken bir tarihte GPT-5 modelini resmi olarak duyurdu. Yeni model, önceki nesil GPT-4\'e kıyasla çığır açan iyileştirmeler sunuyor.

## GPT-5\'in Öne Çıkan Özellikleri

- **Gelişmiş Akıl Yürütme**: GPT-5, karmaşık mantıksal problemleri çözme konusunda önceki modellere göre %40 daha iyi performans gösteriyor.
- **Çoklu Mod Yetenekleri**: Metin, görüntü, ses ve videoyu aynı anda işleyebiliyor.
- **Daha Uzun Bağlam**: 1 milyon token\'a kadar bağlam penceresi destekliyor.
- **Gerçek Zamanlı Öğrenme**: Kullanıcı etkileşimlerinden sürekli öğrenme yeteneği.

## Endüstri Etkisi

Uzmanlar, GPT-5\'in yapay zeka endüstrisinde yeni bir dönemi başlatacağını düşünüyor. Özellikle sağlık, eğitim ve otomotiv sektörlerinde devrim niteliğinde değişiklikler bekleniyor.

"Bu model, yapay zekanın sınırlarını bir kez daha zorluyor" dedi AI araştırmacısı Dr. Sarah Chen.`,
        source: 'TechCrunch',
        sourceUrl: 'https://techcrunch.com',
        imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
        categoryId: yapayZeka.id,
        isPublished: true,
        isFeatured: true,
        publishedAt: new Date(),
      },
      {
        title: 'Google DeepMind\'den Tıbbi AI\'da Devrim: AlphaMed',
        slug: 'google-deepmind-alphamed',
        summary: 'Google DeepMind, tıbbi tanıda insan doktorları geride bırakan AlphaMed modelini tanıttı. Model, 50\'den fazla hastalık türünde %98 doğrulukla teşhis koyabiliyor.',
        content: `Google DeepMind, sağlık sektöründe çığır açacak bir duyuruya imza attı. AlphaMed adlı yeni yapay zeka modeli, tıbbi görüntüleme ve hasta verilerini analiz ederek 50\'den fazla hastalık türünde %98 doğruluk oranıyla tanı koyabiliyor.

## AlphaMed\'in Yetenekleri

- **Çoklu Veri Analizi**: Görüntüleme, laboratuvar sonuçları ve hasta geçmişini aynı anda değerlendiriyor.
- **Nadir Hastalık Tespiti**: Nadir görülen hastalıklarda bile yüksek doğrulukla çalışıyor.
- **Erken Teşhis**: Birçok kanser türünü erken evrede tespit edebiliyor.
- **Kişiselleştirilmiş Tedavi**: Hasta bazında tedavi önerileri sunuyor.

## Klinik Çalışmalar

AlphaMed, 12 ülkede 100\'den fazla hastanede klinik deneylerden geçti. Sonuçlar, modelin özellikle erken evre kanser tespitinde insan doktorları %15 oranında geride bıraktığını gösteriyor.`,
        source: 'Nature',
        sourceUrl: 'https://nature.com',
        imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
        categoryId: yapayZeka.id,
        isPublished: true,
        isFeatured: true,
        publishedAt: new Date(),
      },
      {
        title: 'Midjourney V7 Çıktı: Fotogerçekçi Görsel Üretimi',
        slug: 'midjourney-v7-cikti',
        summary: 'Midjourney, V7 sürümünü yayınladı. Yeni sürüm, ayırt edilemez düzeyde fotogerçekçi görseller üretebiliyor ve video oluşturma desteği de eklenmiş durumda.',
        content: `Midjourney, en yeni sürümü V7\'yi kullanıcılarına sundu. Bu sürüm, görsel üretim kalitesinde devrim niteliğinde bir adım anlamına geliyor.

## V7\'nin Yenilikleri

- **Fotogerçekçilik**: Üretilen görseller, profesyonel fotoğraflardan ayırt edilemiyor.
- **Video Üretimi**: 4K çözünürlüğe kadar kısa video klipleri oluşturabiliyor.
- **3D Model Desteği**: Üretilen görsellerden 3D modeller çıkarabiliyor.
- **Tutarlı Karakter**: Aynı karakteri farklı sahnelerde tutarlı şekilde üretebiliyor.

## Kullanıcı Tepkileri

Sanatçılar ve tasarımcılar, V7\'nin kalitesine hayran kaldıklarını belirtirken, bazıları yapay zekanın yaratıcı endüstrilere etkisi konusunda endişelerini dile getiriyor.`,
        source: 'The Verge',
        sourceUrl: 'https://theverge.com',
        imageUrl: 'https://images.unsplash.com/photo-1547954575-855750c574e0?w=800',
        categoryId: uretkenAiCat.id,
        isPublished: true,
        isFeatured: false,
        publishedAt: new Date(),
      },
      {
        title: 'Meta\'dan Açık Kaynaklı LLM: LLaMA 4',
        slug: 'meta-llama4-acik-kaynak',
        summary: 'Meta, LLaMA 4 modelini açık kaynak olarak yayınladı. 400 milyar parametreli model, ticari kullanıma da uygun.',
        content: `Meta, yapay zeka dünyasını heyecanlandıran bir duyuruya imza attı. LLaMA 4 modelini tamamen açık kaynak olarak yayımladı.

## LLaMA 4 Detayları

- **400 Milyar Parametre**: Daha önce açık kaynak olarak yayınlanmış en büyük model.
- **Çoklu Mod Desteği**: Metin ve görsel girdilerini işleyebiliyor.
- **Ticari Kullanım**: İşletmeler ücretsiz olarak entegre edebilir.
- **Fine-tuning Kolaylığı**: Özel veri setleriyle kolayca eğitilebiliyor.

## Topluluk Tepkisi

Açık kaynak topluluğu, Meta\'nın bu hamlesini olumlu karşıladı. Birçok araştırmacı ve geliştirici, LLaMA 4 üzerine projeler geliştirmeye başladı.`,
        source: 'Ars Technica',
        sourceUrl: 'https://arstechnica.com',
        imageUrl: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=800',
        categoryId: mlCat.id,
        isPublished: true,
        isFeatured: true,
        publishedAt: new Date(),
      },
      {
        title: 'Tesla Optimus Robotları Fabrikalarda Çalışmaya Başladı',
        slug: 'tesla-optimus-fabrika',
        summary: 'Tesla\'nın humanoid robotu Optimus, ilk kez Tesla fabrikalarında seri üretim hattında çalışmaya başladı.',
        content: `Tesla, humanoid robotu Optimus\'un fabrika ortamında aktif olarak çalışmaya başladığını duyurdu.

## Optimus\'un Fabrikadaki Rolü

- **Malzeme Taşıma**: Ağır parçaları insan yardımı olmadan taşıyabiliyor.
- **Montaj Desteği**: Basit montaj işlemlerini otonom olarak gerçekleştirebiliyor.
- **Kalite Kontrol**: Ürünleri kamera sistemiyle denetleyebiliyor.
- **7/24 Çalışma**: Vardiyasız, kesintisiz çalışabiliyor.

## Gelecek Planları

Elon Musk, 2026 yılına kadar binlerce Optimus robotunun Tesla fabrikalarında çalışmasını hedeflediklerini belirtti.`,
        source: 'Reuters',
        sourceUrl: 'https://reuters.com',
        imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800',
        categoryId: yapayZeka.id,
        isPublished: true,
        isFeatured: false,
        publishedAt: new Date(),
      },
      {
        title: 'Yapay Zeka Destekli Çeviri Sistemleri Dildeki Bariyerleri Kaldırıyor',
        slug: 'ai-ceviri-sistemleri',
        summary: 'Yeni nesil AI çeviri sistemleri, gerçek zamanlı ve kültürel bağlama duyarlı çeviriler sunarak iletişim bariyerlerini ortadan kaldırıyor.',
        content: `Yapay zeka destekli çeviri sistemleri, son yıllarda inanılmaz bir gelişme gösterdi. Özellikle büyük dil modellerinin yükselişiyle birlikte, çeviri kalitesi insan seviyesine ulaştı.

## Gelişmeler

- **Gerçek Zamanlı Çeviri**: Video konferanslarda anlık çeviri desteği.
- **Kültürel Duyarlılık**: Deyimler ve kültürel referanslar doğru şekilde aktarılıyor.
- **Düşük Kaynaklı Diller**: Az veriye sahip diller için bile yüksek kaliteli çeviri.
- **Sesli Çeviri**: Farklı dillerdeki konuşmaları anında çeviren cihazlar.

Bu gelişmeler, küresel iletişimi kolaylaştırırken, yerel dillerin korunması konusunda da yeni fırsatlar sunuyor.`,
        source: 'Wired',
        sourceUrl: 'https://wired.com',
        imageUrl: 'https://images.unsplash.com/photo-1501139083538-0139583c060f?w=800',
        categoryId: nlpCat.id,
        isPublished: true,
        isFeatured: false,
        publishedAt: new Date(),
      },
    ];

    for (const news of sampleNews) {
      await prisma.news.upsert({
        where: { slug: news.slug },
        update: {},
        create: news,
      });
    }
  }

  console.log('Seed data created successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
