export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const { url } = req.body || {};
    if (!url || typeof url !== "string") {
      return res.status(400).json({ ok: false, error: "กรุณาวางลิงก์รูปภาพสินค้าก่อนครับ" });
    }

    const response = await fetch(url.trim(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Referer": "https://shopee.co.th/",
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
      }
    });

    if (!response.ok) {
      return res.status(502).json({ ok: false, error: `ไม่สามารถดึงรูปได้ (HTTP ${response.status})` });
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const ext = contentType.includes("png") ? "png" : (contentType.includes("webp") ? "webp" : "jpg");

    return res.status(200).json({
      ok: true,
      filename: `shopee_product_${Date.now()}.${ext}`,
      data_url: `data:${contentType};base64,${base64}`
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: `ดาวน์โหลดไม่สำเร็จ: ${err.message}` });
  }
}
