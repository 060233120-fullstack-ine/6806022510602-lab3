// App: component แม่ เก็บข้อมูลและส่งลงไปให้ลูก
//
// CP1 หน้าจอนิ่ง (ยังไม่มี state)
//   - const items = loadItems();
//   - ใส่ <EquipmentList items={items} />
//   - แสดงบรรทัดสรุป "มีอุปกรณ์ 4 รายการ · ว่าง 2" นับที่ว่างด้วย listAvailable(items)
//
// CP2 ยืม คืน ลบ
//   - เปลี่ยน items เป็น useState<Equipment[]>(loadItems)
//   - เขียน handleBorrow, handleReturn, handleRemove
//     แต่ละตัว: เรียกกฎจาก borrowRules.ts ได้ array ใหม่ → setItems → saveItems
//   - ส่งฟังก์ชันลงไปทาง props: onBorrow, onReturn, onRemove
//
// CP3 ฟอร์มและข้อความ error
//   - เพิ่ม state message แล้วแสดงด้วย <p role="alert"> เมื่อมีข้อความ
//   - เขียน handleAdd ส่งให้ <AddForm> คืน true เมื่อเพิ่มสำเร็จ
//   - ครอบด้วย try/catch คำนวณค่าใหม่ให้เสร็จก่อน แล้วค่อย set
//
// CP4 ชื่อแท็บ และซ่อนฟอร์ม
//   1. useEffect ตั้ง document.title เป็น "ว่าง 2 ชิ้น" ตามจำนวนที่ว่าง
//   2. เพิ่ม state open (เริ่มที่ true) กับปุ่ม "ซ่อนฟอร์ม" / "เปิดฟอร์ม"
//      แล้วแสดงฟอร์มด้วย {open && <AddForm ... />}
//   3. หลังเรียนช่วง F: ย้าย useEffect จากข้อ 1 ไปไว้ที่ src/hooks/useDocumentTitle.ts

import { useState } from "react";
import { EquipmentList } from "./components/EquipmentList";
import { AddForm } from "./components/AddForm";
import { loadItems, saveItems } from "./data/store";
import type { Equipment } from "./types";
import { addItem, borrowItem, listAvailable, removeItem, returnItem } from "./domain/borrowRules";
import { useDocumentTitle } from "./hooks/useDocumentTitle";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// error ใน catch มีชนิด unknown จึงต้องเช็กก่อนอ่าน .message (ห้ามใช้ as)
function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "เกิดข้อผิดพลาด";
}

export default function App() {
  const [open, setOpen] = useState(true);
  const [items, setItems] = useState<Equipment[]>(loadItems);
  const [message, setMessage] = useState("");

  // คำนวณค่าใหม่ให้เสร็จก่อน ถ้า throw จะข้ามไป catch และไม่มีการ set ข้อมูลที่ผิด
  function commit(next: Equipment[]) {
    setItems(next);
    saveItems(next);
    setMessage("");
  }

  function handleAdd(name: string): boolean {
    try {
      commit(addItem(items, name));
      return true;
    } catch (error) {
      setMessage(errorText(error));
      return false;
    }
  }

  function handleBorrow(id: number) {
    try {
      commit(borrowItem(items, id, USER_ID));
    } catch (error) {
      setMessage(errorText(error));
    }
  }

  function handleReturn(id: number) {
    try {
      commit(returnItem(items, id));
    } catch (error) {
      setMessage(errorText(error));
    }
  }

  // removeItem ไม่ throw จึงไม่ต้องครอบ try/catch
  function handleRemove(id: number) {
    commit(removeItem(items, id));
  }

  useDocumentTitle(`ว่าง ${listAvailable(items).length} ชิ้น`);

  return (
    <main>
      <h1>ระบบยืม-คืนอุปกรณ์</h1>
      <p>
        มีอุปกรณ์ {items.length} รายการ · ว่าง {listAvailable(items).length}
      </p>
      {message !== "" && <p role="alert">{message}</p>}
      <button onClick={() => setOpen(!open)}>
        {open ? "ซ่อนฟอร์ม" : "เปิดฟอร์ม"}
      </button>
      {open && <AddForm onAdd={handleAdd} />}
      <EquipmentList
        items={items}
        onBorrow={handleBorrow}
        onReturn={handleReturn}
        onRemove={handleRemove}
      />
    </main>
  );
}
