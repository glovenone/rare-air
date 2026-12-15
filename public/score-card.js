// The card deliberately contains no answers, names, dates or invitation tokens.
export async function saveCard(meters, link) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  const [sky, balloon, owl] = await Promise.all(["dawn-sky", "aerostat", "owl"].map(async name => {
    const img = new Image();
    img.src = "/art/" + name + ".webp";
    await img.decode();
    return img;
  }));
  const width = sky.width * 1350 / sky.height;
  ctx.drawImage(sky, (1080 - width) / 2, 0, width, 1350);
  ctx.drawImage(balloon, 290, 400, 480, 720);
  ctx.drawImage(owl, 725, 727, 320, 213);
  ctx.fillStyle = "#103749";
  ctx.textAlign = "center";
  ctx.font = '800 76px "Bricolage Grotesque", sans-serif';
  ctx.fillText("RARE Air", 540, 155);
  ctx.font = '800 158px "Bricolage Grotesque", sans-serif';
  ctx.fillText(meters + " m", 540, 333);
  if (link) {
    ctx.font = 'bold 42px "DM Sans", sans-serif';
    ctx.fillText(new URL(link).hostname, 540, 1235);
  }
  const anchor = document.createElement("a");
  anchor.href = canvas.toDataURL("image/png");
  anchor.download = "rare-air-" + meters + "m.png";
  anchor.click();
}
