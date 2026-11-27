import { Fragment } from "react";

type PhraseTextProps = {
  /**
   * ข้อความเดียว: ตัดบรรทัดได้เฉพาะตรงช่องว่าง
   * หลายวลี (array): ตัดบรรทัดได้ระหว่างวลี โดยไม่แสดงช่องว่าง
   */
  text: string | string[];
};

/**
 * ภาษาไทยไม่มีช่องว่างระหว่างคำ เบราว์เซอร์จึงอาจตัดบรรทัดหัวข้อใหญ่ผิดที่
 * เช่น "แวะมานั่งที่ / ร้านได้ทุกวัน" คอมโพเนนต์นี้ทำให้แต่ละวลีไม่ถูกตัดกลาง
 * (ถ้าวลียาวเกินจอ ก็ยังตัดบรรทัดภายในวลีได้ ไม่ล้นจอ)
 */
export function PhraseText({ text }: PhraseTextProps) {
  const phrases = Array.isArray(text) ? text : [text];

  return phrases.map((phrase, phraseIndex) => (
    <Fragment key={phraseIndex}>
      {phraseIndex > 0 ? <wbr /> : null}
      {phrase.split(" ").map((chunk, chunkIndex) => (
        <Fragment key={chunkIndex}>
          {chunkIndex > 0 ? " " : null}
          <span className="inline-block">{chunk}</span>
        </Fragment>
      ))}
    </Fragment>
  ));
}
