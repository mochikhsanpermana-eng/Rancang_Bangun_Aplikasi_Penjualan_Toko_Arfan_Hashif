import jsQR from "jsqr";

function calculateCRC16(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc =
        (crc & 0x8000) !== 0
          ? ((crc << 1) ^ 0x1021) & 0xffff
          : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function parseTLV(qrisString) {
  const tags = [];
  let idx = 0;
  const clean = qrisString.trim();

  while (idx + 4 <= clean.length) {
    const tag = clean.substring(idx, idx + 2);
    const length = parseInt(clean.substring(idx + 2, idx + 4), 10);
    if (isNaN(length) || idx + 4 + length > clean.length) break;
    tags.push({ tag, value: clean.substring(idx + 4, idx + 4 + length) });
    idx += 4 + length;
  }
  return tags;
}

export function generateDynamicQrisPayload(staticQrisString, nominalRupiah) {
  if (!staticQrisString || !staticQrisString.startsWith("000201")) return null;

  const amountInt = Math.round(Number(nominalRupiah) || 0);
  if (amountInt <= 0) return staticQrisString;

  const amountStr = String(amountInt);
  const tags = parseTLV(staticQrisString);
  const updatedTags = [];
  let amountInserted = false;

  for (const { tag, value } of tags) {
    if (tag === "63") continue;

    if (tag === "01") {
      updatedTags.push({ tag: "01", value: "12" }); // 12 = QRIS Dinamis
    } else if (tag === "54") {
      updatedTags.push({ tag: "54", value: amountStr });
      amountInserted = true;
    } else {
      if (tag === "58" && !amountInserted) {
        updatedTags.push({ tag: "54", value: amountStr });
        amountInserted = true;
      }
      updatedTags.push({ tag, value });
    }
  }

  if (!amountInserted) {
    updatedTags.push({ tag: "54", value: amountStr });
  }

  const bodyWithoutCrc =
    updatedTags
      .map(
        (t) => `${t.tag}${String(t.value.length).padStart(2, "0")}${t.value}`,
      )
      .join("") + "6304";

  return bodyWithoutCrc + calculateCRC16(bodyWithoutCrc);
}

export function decodeQrisFromImageUrl(imageUrl) {
  return new Promise((resolve) => {
    const cacheKey = `decoded_qris_payload_${imageUrl}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached && cached.startsWith("000201")) {
      resolve(cached);
      return;
    }

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const scanRegion = (sx, sy, sw, sh, targetSize = 1000) => {
        const scale = Math.min(1, targetSize / Math.max(sw, sh));
        const w = Math.floor(sw * scale);
        const h = Math.floor(sh * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        return jsQR(imageData.data, w, h, { inversionAttempts: "attemptBoth" });
      };

      // Coba pindai seluruh gambar, lalu area tengah-bawah jika gambar berbentuk poster
      const code =
        scanRegion(0, 0, img.width, img.height, 1200) ||
        scanRegion(
          0,
          Math.floor(img.height * 0.2),
          img.width,
          Math.floor(img.height * 0.75),
          1000,
        );

      if (code && code.data && code.data.startsWith("000201")) {
        localStorage.setItem(cacheKey, code.data);
        resolve(code.data);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}
