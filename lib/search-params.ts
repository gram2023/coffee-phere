/** ค่าจาก ?key= อาจมาเป็น array ถ้าซ้ำกัน (เช่น ?a=1&a=2) ใช้ค่าแรก */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
