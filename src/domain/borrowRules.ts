// กฎของระบบยืม-คืน (จาก Lab 2 ให้ไว้ ไม่ต้องแก้)
// ทุกฟังก์ชันคืน array ใหม่ ไม่แก้ของเดิม จึงส่งผลลัพธ์ให้ setItems ได้ทันที
// ทำผิดกฎจะ throw Error ที่มีข้อความให้แสดงบนหน้าจอ
import type { Equipment } from "../types";

/** ยืมพร้อมกันได้ไม่เกินกี่ชิ้นต่อคน */
export const MAX_BORROW = 3;

// ใช้ภายในไฟล์นี้เท่านั้น จึงไม่ export
function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

/** เฉพาะอุปกรณ์ที่ว่าง */
export function listAvailable(items: readonly Equipment[]): Equipment[] {
  return items.filter((item) => item.status === "available");
}

/** ยืมได้ไหม: มีอุปกรณ์นี้ ว่างอยู่ และถือไว้ไม่ถึง MAX_BORROW ชิ้น */
export function canBorrow(items: readonly Equipment[], id: number, userId: string): boolean {
  const item = items.find((it) => it.id === id);
  if (item === undefined) return false;
  if (item.status !== "available") return false;
  return countHeld(items, userId) < MAX_BORROW;
}

/** ยืม: ผิดกฎจะ throw */
export function borrowItem(items: readonly Equipment[], id: number, userId: string): Equipment[] {
  if (!canBorrow(items, id, userId)) {
    throw new Error(`ยืมไม่ได้: ไม่มีอุปกรณ์นี้ ถูกยืมไปแล้ว หรือยืมครบ ${MAX_BORROW} ชิ้นแล้ว`);
  }
  return items.map((item) =>
    item.id === id ? { ...item, status: "borrowed", borrowedBy: userId } : item,
  );
}

/** คืน: ไม่มีอุปกรณ์นี้ หรือไม่ได้ถูกยืมอยู่ จะ throw */
export function returnItem(items: readonly Equipment[], id: number): Equipment[] {
  const item = items.find((it) => it.id === id);
  if (item === undefined || item.status !== "borrowed") {
    throw new Error("คืนไม่ได้: ไม่มีอุปกรณ์นี้ หรือไม่ได้ถูกยืมอยู่");
  }
  return items.map((it) =>
    it.id === id ? { id: it.id, name: it.name, status: "available" } : it,
  );
}

/** เพิ่ม: ตัดช่องว่างหน้าหลังชื่อให้ ชื่อว่างจะ throw */
export function addItem(items: readonly Equipment[], name: string): Equipment[] {
  const trimmed = name.trim();
  if (trimmed === "") throw new Error("กรุณากรอกชื่ออุปกรณ์");
  const id = Math.max(0, ...items.map((item) => item.id)) + 1;
  return [...items, { id, name: trimmed, status: "available" }];
}

/** ลบ: ไม่ throw */
export function removeItem(items: readonly Equipment[], id: number): Equipment[] {
  return items.filter((item) => item.id !== id);
}
