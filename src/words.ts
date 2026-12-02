// 一言の中身の検査。端末 (WordForm) とサーバー (src/worker/stars.ts) の両方が、この同じ関数を使う。
// - needsCare: つらさを打ち明ける言葉。空には置かず、置こうとした本人にだけ相談の窓口をそっと出す
// - isAbusive: 人を傷つける言葉・性的な言葉。空には置かない
// 完全には防げない。すり抜けたものは、見た人が非表示にできる (通報は持ち主の判断で置かない)。

const fold = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・.、。!！?？ー〜~_-]/g, "")
    // カタカナをひらがなに (シニタイ → しにたい)
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const CARE = [
  /(死|し)にたい/,
  /(死|し)のう(かな|と思|とおも)/,
  /(消|き)えたい/,
  /いなくなりたい/,
  /(自殺|じさつ)/,
  /(自傷|じしょう)/,
  /りすか/,
  /(生|い)きてる(意味|いみ)/,
  /(生|い)きている(意味|いみ)/,
  /(生|い)きるのが(つら|辛|しんど|苦|くる)/,
  /(終|お)わりにしたい/,
  /(楽|らく)になりたい/,
  /od(し|する|した)/,
];

const ABUSE = [
  /(死|し|氏)ね(?![んむば])/,
  /(殺|ころ)す/,
  /(殺|ころ)してやる/,
  /(消|き)えろ/,
  /きも(い|すぎ)/,
  /(きちがい|基地外|がいじ)/,
  /(ちんこ|ちんぽ|まんこ|せっくす|れいぷ|えっち(しよ|しない))/,
  /(fuck|shit|bitch|sex)/,
];

export function needsCare(text: string): boolean {
  const s = fold(text);
  return CARE.some((r) => r.test(s));
}

export function isAbusive(text: string): boolean {
  const s = fold(text);
  return ABUSE.some((r) => r.test(s));
}

/** 相談の窓口 (厚生労働省「まもろうよ こころ」。電話・SNS の相談の一覧)。 */
export const CARE_URL = "https://www.mhlw.go.jp/mamorouyokokoro/";
