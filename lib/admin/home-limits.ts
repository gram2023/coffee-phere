// จำนวนแถวในฟอร์มข้อมูลร้าน (ใช้ร่วมกันทั้งฟอร์มและ Server Action)

/** จุดเด่นของร้านในหน้าแรก */
export const HIGHLIGHT_ROWS = 3;
/** แถวเวลาเปิดปิด */
export const OPEN_HOURS_ROWS = 4;

export const HIGHLIGHT_ICON_OPTIONS = [
  { value: "flame", label: "เปลวไฟ (การคั่ว)" },
  { value: "mountain", label: "ภูเขา (แหล่งปลูก)" },
  { value: "wifi", label: "Wi-Fi (นั่งทำงาน)" },
] as const;
