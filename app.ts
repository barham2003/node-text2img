
import { registerFont, UltimateTextToImage } from "ultimate-text-to-image";
import fs from "fs/promises";
import fso from "fs"
import path from "path";


const fonts = await fs.readdir("./fonts");


for (let fontName of fonts) {
  const fontPath = path.join("./fonts", fontName);
  try {
    registerFont(fontPath, { family: fontName });
  } catch (e) {
    console.log(e)
  }
}



const stream = fso.createReadStream("./input/input.txt", { highWaterMark: 5 * 1024 });



stream.on("data", async (chunk) => {

  const text = chunk.toString("utf8")
    .replace(/\d+/g, "")
    // @ts-ignore
    .replaceAll("ناو:", "")
    .replaceAll("نووسەر:", "")
    .replaceAll("نووسین:", "")
    .replaceAll("\n", "");

  stream.pause()

  for (let i = 0; i < fonts.length; i++) {
    const fontName = fonts[i]
    generateImg(text, fontName)
  }
  stream.resume()


})





async function generateImg(text: string, fontName: string) {

  const words = text.split(" ");
  console.log("Generating ", words.length, " words with ", fontName)
  for (let idx = 0; idx < words.length; idx += 10) {

    const chunk = words.slice(idx, idx + 10).join(" ");


    const safeFontName = fontName.replace(".ttf", "").replace(/[^\w\-]/g, "_");
    const randomSuffix = Math.floor(Math.random() * 100000);
    const filePath = `./output/${new Date().getTime()}_${randomSuffix}_${safeFontName}`;

    new UltimateTextToImage(chunk, {
      fontFamily: fontName,
      fontSize: 72,
    })
      .render()
      .toFile(filePath + ".png");


    await fs.writeFile(filePath + ".txt", chunk)
    await delay(1000);
  }
  console.log(fontName, " Finished Working")

}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
