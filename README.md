# Lab 3: ระบบยืม-คืนอุปกรณ์ v2 (React)

แอปเดียวกับ Lab 2 ใช้ข้อมูลและกฎเดิม แต่เขียนหน้าจอใหม่ด้วย React

## อะไรใช้ต่อ อะไรเขียนใหม่

| Lab 2                       | Lab 3                                    |         |
| --------------------------- | ---------------------------------------- | ------- |
| `src/types.ts`              | `src/types.ts`                           | ใช้ต่อ    |
| `src/domain/borrowRules.ts` | `src/domain/borrowRules.ts`              | ใช้ต่อ    |
| `src/data/store.ts`         | `src/data/store.ts`                      | ใช้ต่อ    |
| `src/ui/main.ts`            | `src/App.tsx` และไฟล์ใน `src/components/` | เขียนใหม่ |

## ไฟล์ในโปรเจกต์

| ไฟล์                                                              | หน้าที่                      | ใครเขียน                |
| ---------------------------------------------------------------- | ------------------------- | ---------------------- |
| `src/components/EquipmentRow.tsx`                                | อุปกรณ์หนึ่งแถว               | นักศึกษา (CP1, CP2)      |
| `src/components/EquipmentList.tsx`                               | รายการทั้งหมด               | นักศึกษา (CP1, CP2)      |
| `src/components/AddForm.tsx`                                     | ฟอร์มเพิ่มอุปกรณ์              | นักศึกษา (CP3)           |
| `src/App.tsx`                                                    | เก็บ state และส่งลงไปให้ลูก   | นักศึกษา (CP1–CP4)       |
| `src/hooks/useDocumentTitle.ts`                                  | custom hook ตั้งชื่อแท็บ       | นักศึกษาสร้างไฟล์เอง (CP4) |
| `src/types.ts`, `src/domain/borrowRules.ts`, `src/data/store.ts` | type, กฎ และข้อมูลจาก Lab 2 | ให้ไว้                   |
| `src/index.css`, `src/components/EquipmentRow.css`               | style                     | ให้ไว้ ปรับได้             |
| `src/main.tsx`, `index.html`, `vite.config.ts`                   | จุดเริ่มของแอปและการตั้งค่า     | ให้ไว้ ไม่ต้องแก้           |
| `test/app.test.tsx`                                              | เทสหน้าจอ (CP1–CP4)        | ให้ไว้ **ห้ามแก้**         |
| `test/borrowRules.test.ts`                                       | เทสกฎ ชุดเดียวกับ Lab 2      | ให้ไว้ **ห้ามแก้**         |

อยากใช้ `types.ts` และ `borrowRules.ts` ของตัวเองจาก Lab 2 ก็วางทับได้ แล้วรัน `npm test` ดูว่าเทสกลุ่ม "กฎ" ยังผ่าน

ข้อมูลอยู่ในหน่วยความจำ รีเฟรชหน้าแล้วกลับเป็นค่าเริ่มต้นเหมือน Lab 2

## กติกา

- ห้ามใช้ `any`, `as` และ `!` (ยกเว้น `main.tsx` ที่มาจาก template)
- ห้ามแก้ไฟล์ใน `test/`
- ใช้ AI ได้ แต่ต้องอธิบายโค้ดของตัวเองได้ทุกบรรทัด
- repo เป็น Public ห้ามใส่รหัสนักศึกษา รหัสผ่าน หรือ API key และใช้อีเมล `noreply` ของ GitHub

รหัสอย่าง B5 หรือ D4 ในไฟล์นี้ คือรหัสมุมขวาบนของสไลด์สัปดาห์ที่ 4

## CP0 รับงานและรันโปรเจกต์

1. เปิด repo ต้นแบบ กด **Use this template** สร้าง repo ของตัวเองแบบ **Public**
2. รันคำสั่ง

```bash
git clone <url ของ repo เรา>
cd <ชื่อโฟลเดอร์>
git config user.name "ชื่อ นามสกุล"
git config user.email "อีเมล noreply ของ GitHub"
npm install
npm run dev
```

3. เปิด Terminal ใหม่ แล้วรัน

```bash
npm test
npm run typecheck
```

ผลที่ควรเห็น: หน้าเว็บขึ้นหัวข้อ "ระบบยืม-คืนอุปกรณ์" อย่างเดียว typecheck ผ่าน เทสกฎเขียว 24 ข้อ
**เทสหน้าจอแดง 19 ข้อเป็นเรื่องปกติ** เพราะยังไม่ได้เขียนหน้าจอ

รันเฉพาะ checkpoint ที่กำลังทำ

```bash
npm test -- -t CP1
```

## CP1 หน้าจอนิ่ง

1. `EquipmentRow.tsx` รับ `item` แสดงชื่อ สถานะ และปุ่มตามสถานะ (สไลด์ B5, B6) สีของแถวเลือกจาก `className` (สไลด์ B8)
2. `EquipmentList.tsx` ใช้ `map` กับ `key={item.id}` (สไลด์ B7)
3. `App.tsx` เรียก `loadItems()` ส่งให้รายการ และแสดงบรรทัดสรุป (สไลด์ B2, B4)

ผลที่ควรเห็น: อุปกรณ์ 4 ชิ้น และ "มีอุปกรณ์ 4 รายการ · ว่าง 2" เทสกลุ่ม `CP1` ผ่าน
ปุ่มกดแล้วไม่เกิดอะไร เป็นเรื่องปกติ เพราะยังไม่มี state

## CP2 ยืม คืน ลบ

1. ใน `App.tsx` เก็บรายการด้วย `useState<Equipment[]>(loadItems)` (สไลด์ C2)
2. เขียน `handleBorrow`, `handleReturn`, `handleRemove`: เรียกกฎจาก `borrowRules.ts` → `setItems` → `saveItems` (สไลด์ C5)
3. ส่งฟังก์ชันเป็น prop ผ่าน `EquipmentList` ลงไปถึงปุ่มใน `EquipmentRow` (สไลด์ C6)

ผลที่ควรเห็น: กดยืมกล้องแล้วแถวนั้นเป็นของก้อง และว่างเหลือ 1 เทสกลุ่ม `CP2` ผ่าน

## CP3 ฟอร์มเพิ่มและข้อความ error

1. `AddForm.tsx` เป็น controlled input และใช้ `onSubmit` (สไลด์ D3)
2. ใน `App.tsx` เขียน `handleAdd` ด้วย `addItem` และเพิ่ม state `message` (สไลด์ D4)
3. ครอบการเพิ่ม ยืม และคืนด้วย `try/catch` คำนวณค่าใหม่ให้เสร็จก่อน แล้วค่อย set (สไลด์ D4)

ลองเอง: กดเพิ่มโดยไม่กรอกชื่อ แล้วเพิ่มอุปกรณ์ 2 ชิ้น และยืมให้ครบ 4 ชิ้น

ผลที่ควรเห็น: ขึ้นข้อความ error ทั้งสองกรณี และหน้าจอไม่ว่าง เทสกลุ่ม `CP3` ผ่าน

## CP4 ชื่อแท็บ และซ่อนฟอร์ม

1. ใน `App.tsx` ใช้ `useEffect` ตั้ง `document.title` เป็น "ว่าง 2 ชิ้น" จากจำนวนที่ว่าง (สไลด์ E3)
2. เพิ่มปุ่ม "ซ่อนฟอร์ม" / "เปิดฟอร์ม" ด้วย state `open` ที่เริ่มเป็น `true` แล้วแสดงฟอร์มด้วย `{open && <AddForm ... />}` (สไลด์ B6, E1)
   ลองพิมพ์ชื่อค้างไว้ กดซ่อน แล้วเปิดใหม่ สังเกตว่าอะไรหาย อะไรยังอยู่
3. หลังเรียนช่วง F: สร้างไฟล์ `src/hooks/useDocumentTitle.ts` ย้าย `useEffect` จากข้อ 1 ไปไว้ในนั้น แล้วให้ `App.tsx` เรียกใช้แทน (สไลด์ F2)

ผลที่ควรเห็น: กดยืมแล้วชื่อแท็บเปลี่ยนเป็น "ว่าง 1 ชิ้น" เปิดฟอร์มใหม่แล้วช่องกรอกว่าง `npm test` ผ่านทั้งหมด

## ลองดู: build แล้วได้อะไร (ไม่บังคับ)

```bash
npm run build
npm run preview
```

เปิด `http://localhost:4173` จะเห็นแอปเดียวกัน แต่รอบนี้ browser ใช้ไฟล์ในโฟลเดอร์ `dist/` ไม่ใช่ไฟล์ใน `src/`

| ไฟล์ใน `dist/`        | ข้างในมีอะไร                                 |
| -------------------- | ------------------------------------------ |
| `index.html`         | หน้าเปล่าที่มี `<div id="root">`                |
| `assets/index-….css` | style ทุกไฟล์รวมกัน                           |
| `assets/index-….js`  | โค้ดของเราที่แปลงเป็น JavaScript รวมกับตัว React |

- build ตรวจ type ก่อน ถ้า `npm run typecheck` ยังแดงจะไม่ได้ไฟล์
- ดับเบิลคลิก `dist/index.html` ตรง ๆ จะได้หน้าว่าง ต้องเปิดผ่าน `npm run preview` (สไลด์ A4)
- ไม่ต้อง commit `dist/` อยู่ใน `.gitignore` แล้ว

## ส่งงาน

1. `npm test` และ `npm run typecheck` ผ่าน
2. ตอบคำถาม 3 ข้อท้ายไฟล์นี้
3. ส่งขึ้น GitHub (ทำได้ตั้งแต่จบแต่ละ CP ไม่ต้องรอเสร็จทั้งหมด)

```bash
git add .
git commit -m "feat: หน้าจอยืม-คืนด้วย React"
git push
```

4. รอเครื่องหมายถูกสีเขียวข้าง commit ล่าสุด แล้วส่งลิงก์ repo ใน Google Classroom ภายในวันที่ผู้สอนกำหนด

GitHub Actions ตรวจทีละขั้นและหยุดที่ขั้นแรกที่แดง ขั้นนั้นคือ checkpoint ที่ติดอยู่

## เสร็จเร็ว ทำอะไรต่อ (ไม่บังคับ ไม่นับคะแนนเพิ่ม)

- แสดง "ก้องยืมอยู่ 1/3 ชิ้น" โดยคำนวณจาก `items` ไม่สร้าง state เพิ่ม (สไลด์ D1)
- กด Esc แล้วซ่อนฟอร์ม อย่าลืม cleanup (สไลด์ E4, E5)
- เก็บรายการลง `localStorage` รีเฟรชแล้วข้อมูลยังอยู่ (สไลด์ E5, E6)
- ช่องค้นหาที่กรองรายการตามชื่อ ใช้ `<input type="search">` แบบ controlled (สไลด์ D3)

## ปัญหาที่พบบ่อย

| อาการ                                                                 | วิธีแก้                                                           |
| --------------------------------------------------------------------- | -------------------------------------------------------------- |
| หน้าจอว่างทั้งหน้า                                                         | มี error ระหว่าง render เปิด Console อ่านบรรทัดแรก                  |
| กดแล้วหน้าไม่เปลี่ยน                                                       | แก้ของเดิมอยู่ (`push`, `=`) ต้องส่ง array ใหม่ให้ `setItems`          |
| `Too many re-renders`                                                 | เขียน `onClick={fn()}` ให้เปลี่ยนเป็น `onClick={() => fn(item.id)}` |
| พิมพ์ในช่องไม่ได้                                                          | มี `value` แต่ไม่มี `onChange`                                     |
| กดเพิ่มแล้วหน้าโหลดใหม่ รายการหาย                                          | เรียก `e.preventDefault()` เป็นบรรทัดแรกใน `handleSubmit`         |
| `Each child in a list should have a unique "key" prop`                | ใส่ `key={item.id}` ที่ component ใน `map`                        |
| `Property 'onBorrow' is missing in type ...`                          | component แม่ยังไม่ได้ส่ง prop นั้นลงมา                               |
| `Cannot find name 'USER_ID'`                                          | ลบ `//` หน้าบรรทัด `const USER_ID` ใน `App.tsx`                  |
| `'...' is declared but its value is never read`                       | ประกาศหรือ import ไว้แต่ยังไม่ได้ใช้ ใช้ให้ครบหรือลบออก                  |
| `'Equipment' is a type and must be imported using a type-only import` | เขียน `import type { Equipment } from "../types"`               |
| `Type 'SubmitEvent' is not generic`                                   | เพิ่ม `import type { SubmitEvent } from "react"`                 |
| เปิด `dist/index.html` แล้วหน้าว่าง                                       | เปิดผ่าน `npm run preview`                                       |
| `npm run dev` ใช้ได้ แต่ typecheck แดง                                   | Vite ไม่ตรวจ type ให้อ่านข้อความจาก `npm run typecheck`            |

---

## คำตอบ

<!-- ตอบสั้น ๆ ข้อละ 1–3 บรรทัด จากการลองกับแอปของตัวเอง -->

1. ทำไม `items` เก็บที่ `App` แต่ชื่อที่กำลังพิมพ์เก็บที่ `AddForm`
   -เพราะ items มีหลาย component ใช้ร่วมกัน (รายการ, บรรทัดสรุป, ปุ่มยืม/คืน/ลบ) จึงต้องเก็บไว้ที่ App ซึ่งเป็นแม่ แล้วส่งลงไปทาง props แต่ชื่อที่กำลังพิมพ์มีแค่ฟอร์มใช้ จึงเก็บไว้ในฟอร์มก่อน แล้วค่อยส่งไปให้ App ตอนกดเพิ่ม
2. ซ่อนฟอร์มแล้วเปิดใหม่ ข้อความที่พิมพ์ค้างไว้หายเพราะอะไร และทำไมรายการอุปกรณ์ไม่หาย
   -ข้อความหายเพราะตอนซ่อน AddForm ถูก unmount (ถูกลบออกจากหน้าจอ) state ข้างในจึงหายไปด้วย พอเปิดใหม่ก็สร้างตัวใหม่ที่เริ่มจากค่าว่าง ส่วนรายการไม่หายเพราะ items เป็น state ที่อยู่ใน App ซึ่งไม่ได้ถูก unmount จึงยังอยู่ครบ
3. ทำไมต้องเรียก `borrowItem` ให้เสร็จก่อน แล้วค่อย `setItems`
   -เพราะ borrowItem อาจ throw ได้ถ้ายืมผิดกฎ ถ้าคำนวณให้เสร็จก่อน พอ throw ก็จะกระโดดไป catch ทันที setItems จึงไม่ทำงาน ข้อมูลเดิมไม่เสียหาย และแสดงข้อความ error แทน
