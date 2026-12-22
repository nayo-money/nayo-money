import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

type Row = { setting_key?: string | null; setting_value?: string | null };

export default async function LifeNumberPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const n = Number(number);
  const safeNumber = Number.isInteger(n) && n >= 1 && n <= 9 ? n : 1;
  const supabase = await createClient();
  const settings: Record<string,string> = {};

  if (supabase) {
    const { data: settingsRows } = await supabase.from("site_settings").select("setting_key,setting_value");
    for (const row of (settingsRows || []) as Row[]) {
      if (row.setting_key) settings[row.setting_key] = row.setting_value || "";
    }
  }

  const title = settings[`life_${safeNumber}_title`] || `生命靈數 ${safeNumber}`;
  const subtitle = settings[`life_${safeNumber}_subtitle`] || "查看對應水晶";
  // 對應水晶直接由各生命靈數內容頁的文字欄位提供，不依賴獨立水晶資料表。
  const typedCrystalNames = (settings[`life_${safeNumber}_crystals`] || "")
    .split(/[,，、;；\n\r/]+/).map(x => x.trim()).filter(Boolean);

  return (
    <main className="container page life-number-page">
      <div className="eyebrow">LIFE NUMBER × CRYSTAL</div>
      <h1>{title}</h1>
      <p className="page-intro">{subtitle}</p>

      {settings[`life_${safeNumber}_content`] && (
        <section className="life-number-content post-content">
          <div dangerouslySetInnerHTML={{ __html: settings[`life_${safeNumber}_content`] }} />
        </section>
      )}

      <section className="life-number-detail" id="life-detail">
        <div className="section-kicker">生命靈數 {safeNumber}</div>
        <h2>適合你的水晶</h2>
        {typedCrystalNames.length ? (
          <div className="life-crystal-grid">
            {typedCrystalNames.map((name, index) => (
              <article className="crystal-card" key={`${name}-${index}`}>
                <div className="crystal-art" aria-hidden="true">✧</div>
                <div className="crystal-name">{name}</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">目前尚未設定生命靈數 {safeNumber} 的對應水晶。請至後台該生命靈數內容頁直接填寫。</div>
        )}
      </section>

      <div className="life-number-nav">
        {Array.from({length:9}, (_, i) => i + 1).map(i => (
          <Link key={i} href={`/crystal/number/${i}`} className={i === safeNumber ? "active" : ""}>生命靈數 {i}</Link>
        ))}
      </div>
      <Link className="more" href="/crystal">← 回到生命靈數 × 水晶</Link>
    </main>
  );
}
