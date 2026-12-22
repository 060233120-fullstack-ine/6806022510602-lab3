// รายการอุปกรณ์ทั้งหมด
//
// CP1
//   - เขียน interface ListProps ที่มี items: Equipment[]
//   - คืน <ul> ที่ใช้ items.map สร้าง <EquipmentRow> ทีละชิ้น ใส่ key={item.id}
//
// CP2
//   - รับ onBorrow, onReturn, onRemove จาก App แล้วส่งต่อให้ EquipmentRow

import type { Equipment } from "../types";
import { EquipmentRow } from "./EquipmentRow";

interface ListProps {
  items: Equipment[];
  onBorrow: (id: number) => void;
  onReturn: (id: number) => void;
  onRemove: (id: number) => void;
}

export function EquipmentList({ items, onBorrow, onRemove, onReturn }: ListProps) {
  return (
    <ul>
      {items.map((item) => (
        <EquipmentRow
          key={item.id}
          item={item}
          onBorrow={onBorrow}
          onRemove={onRemove}
          onReturn={onReturn}
        />
      ))}
    </ul>
  );
}
