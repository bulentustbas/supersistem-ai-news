import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAdminFromCookie } from '@/lib/auth';

export async function POST() {
  try {
    const admin = await getAdminFromCookie();
    if (!admin) {
      return NextResponse.json({ error: 'Yetkilendirme gerekli' }, { status: 401 });
    }

    const intervalSetting = await db.settings.findUnique({ where: { key: 'auto_collect_interval' } });
    const lastCollectSetting = await db.settings.findUnique({ where: { key: 'last_collect_time' } });

    const intervalMinutes = parseInt(intervalSetting?.value || '60');
    const lastCollect = lastCollectSetting?.value ? new Date(lastCollectSetting.value) : new Date(0);
    const now = new Date();

    const diffMinutes = (now.getTime() - lastCollect.getTime()) / (1000 * 60);

    if (diffMinutes < intervalMinutes) {
      return NextResponse.json({
        shouldCollect: false,
        nextCollectIn: Math.ceil(intervalMinutes - diffMinutes),
        message: `Son toplamadan ${Math.ceil(intervalMinutes - diffMinutes)} dakika sonra tekrar toplanabilir`,
      });
    }

    return NextResponse.json({
      shouldCollect: true,
      message: 'Toplama işlemi başlatılabilir',
    });
  } catch (error) {
    console.error('Auto-collect error:', error);
    return NextResponse.json({ error: 'Otomatik toplama hatası' }, { status: 500 });
  }
}
