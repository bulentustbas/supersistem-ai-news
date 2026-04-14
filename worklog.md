---
Task ID: 5
Agent: main
Task: Saat başı otomatik AI haber toplama cron job

Work Log:
- Cron job endpoint için auth gerektiğini fark ettim
- /home/z/my-project/scripts/collect-news.ts scripti oluşturuldu
- 4 farklı arama sorgusu ile AI haber toplandı
- Toplanan haberler LLM ile Türkçe makaleye dönüştürüldü
- 10 haber başarıyla toplandı ve otomatik yayınlandı
- API rate limit nedeniyle 3-4. aramalar kısmen başarısız oldu
- last_collect_time ayarı güncellendi

Stage Summary:
- 10 yeni AI haberi toplandı ve yayınlandı
- scripts/collect-news.ts scripti bir sonraki cron job için hazır
- Rate limit sorunu için arama sayısı 4'ten 2'ye düşürülmeli
