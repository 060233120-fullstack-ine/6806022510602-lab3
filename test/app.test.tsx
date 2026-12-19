// @vitest-environment jsdom
// เทสหน้าจอ (ให้ไว้ ห้ามแก้ไฟล์นี้)
// เปิด <App /> ในหน้าจำลอง แล้วพิมพ์และกดปุ่มจริง ๆ
// ตรวจจากสิ่งที่ผู้ใช้เห็น จึงตั้งชื่อตัวแปรและ props เองได้
// ชื่อกลุ่มบอก checkpoint: เขียน CP ไหนเสร็จ เทสกลุ่มนั้นควรผ่าน
import { cleanup, configure, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// เปิด StrictMode เหมือนใน main.tsx
configure({ reactStrictMode: true });

// จดคำเตือนใน Console ไว้ตลอดทั้งไฟล์ เพราะ React เตือนเรื่อง key แค่ครั้งแรก
const warnings: string[] = [];
const printError = console.error;
console.error = (...args: unknown[]): void => {
  warnings.push(String(args[0]));
  printError(...args);
};

// ---------- ตัวช่วย ----------

function rows(): HTMLElement[] {
  return screen.queryAllByRole("listitem");
}

// หาแถวจากชื่อ โดย "กล้อง" ต้องไม่ไปเจอ "ขาตั้งกล้อง"
function row(name: string): HTMLElement {
  const pattern = new RegExp(`(^|[^\\u0E00-\\u0E7F])${name}`);
  const li = rows().find((el) => pattern.test(el.textContent ?? ""));
  if (li === undefined) throw new Error(`ไม่พบ <li> ของ "${name}" บนหน้าจอ`);
  return li;
}

type Action = "ยืม" | "คืน" | "ลบ";

function button(name: string, action: Action): HTMLElement | null {
  return within(row(name)).queryByRole("button", { name: new RegExp(action) });
}

function press(name: string, action: Action): void {
  const target = button(name, action);
  if (target === null) throw new Error(`ไม่พบปุ่ม "${action}" ในแถวของ "${name}"`);
  fireEvent.click(target);
}

// บรรทัดสรุป เช่น มีอุปกรณ์ 4 รายการ · ว่าง 2
function expectSummary(total: number, free: number): void {
  expect(document.body.textContent, `บรรทัดสรุปต้องเป็น "มีอุปกรณ์ ${total} รายการ · ว่าง ${free}"`).toMatch(
    new RegExp(`มีอุปกรณ์\\s*${total}\\s*รายการ\\D*ว่าง\\s*${free}(?!\\d)`),
  );
}

function addForm(): { form: HTMLFormElement; input: HTMLInputElement; submit: HTMLElement } {
  const submit = screen.queryByRole("button", { name: /เพิ่ม/ });
  if (submit === null) throw new Error('ไม่พบปุ่ม "เพิ่ม" (App.tsx ใส่ <AddForm> แล้วหรือยัง)');
  const form = submit.closest("form");
  if (form === null) throw new Error('ปุ่ม "เพิ่ม" ต้องอยู่ใน <form>');
  const input = within(form).queryByRole("textbox");
  if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input> ใน <form>");
  return { form, input, submit };
}

function type(text: string): void {
  fireEvent.change(addForm().input, { target: { value: text } });
}

function add(name: string): void {
  type(name);
  fireEvent.click(addForm().submit);
}

function toggleForm(label: "ซ่อนฟอร์ม" | "เปิดฟอร์ม"): void {
  const target = screen.queryByRole("button", { name: label });
  if (target === null) throw new Error(`ไม่พบปุ่ม "${label}"`);
  fireEvent.click(target);
}

function message(): string {
  return (screen.queryByRole("alert")?.textContent ?? "").trim();
}

// ไฟล์นี้นักศึกษาสร้างเองใน CP4 ตอนแรกจึงยังไม่มี
const hookFiles = import.meta.glob<{ useDocumentTitle?: (title: string) => void }>(
  "../src/hooks/useDocumentTitle.{ts,tsx}",
);

// ---------- เริ่มใหม่ทุกเทส ----------

let openApp: () => () => void;

beforeEach(async () => {
  localStorage.clear();
  document.title = "";
  // โหลดไฟล์ใหม่ ข้อมูลใน store.ts จึงกลับเป็นค่าเริ่มต้น
  vi.resetModules();
  const { default: App } = await import("../src/App");
  openApp = () => render(<App />).unmount;
});

afterEach(cleanup);

// ---------- เทส ----------

describe("CP1 หน้าจอนิ่ง", () => {
  test("แสดงอุปกรณ์ครบ 4 ชิ้นเป็น <li>", () => {
    openApp();
    expect(rows(), "ต้องมี <li> ครบ 4 รายการ").toHaveLength(4);
    for (const name of ["กล้อง", "โปรเจกเตอร์", "ไมโครโฟน", "ขาตั้งกล้อง"]) row(name);
  });

  test("ชิ้นที่ว่างมีปุ่ม ยืม ชิ้นที่ถูกยืมบอกผู้ยืมและมีปุ่ม คืน ทุกแถวมีปุ่ม ลบ", () => {
    openApp();
    expect(row("กล้อง").textContent).toContain("ว่าง");
    expect(button("กล้อง", "ยืม"), "กล้องว่างอยู่ ต้องมีปุ่ม ยืม").not.toBeNull();
    expect(button("กล้อง", "คืน"), "กล้องว่างอยู่ ต้องไม่มีปุ่ม คืน").toBeNull();

    expect(row("โปรเจกเตอร์").textContent).toContain("อาจารย์");
    expect(button("โปรเจกเตอร์", "คืน"), "โปรเจกเตอร์ถูกยืมอยู่ ต้องมีปุ่ม คืน").not.toBeNull();
    expect(button("โปรเจกเตอร์", "ยืม"), "โปรเจกเตอร์ถูกยืมอยู่ ต้องไม่มีปุ่ม ยืม").toBeNull();

    for (const name of ["กล้อง", "โปรเจกเตอร์", "ไมโครโฟน", "ขาตั้งกล้อง"]) {
      expect(button(name, "ลบ"), `แถวของ "${name}" ต้องมีปุ่ม ลบ`).not.toBeNull();
    }
  });

  test("บรรทัดสรุปบอกจำนวนทั้งหมดและจำนวนที่ว่าง", () => {
    openApp();
    expectSummary(4, 2);
  });

  test("ทุกแถวมี key (ไม่มีคำเตือนจาก React)", () => {
    openApp();
    expect(rows().length, "ต้องมีรายการก่อน จึงจะตรวจ key ได้").toBeGreaterThan(0);
    const warned = warnings.some((text) => text.includes('unique "key" prop'));
    expect(warned, "ใส่ key={item.id} ที่ component ใน map (สไลด์ B7)").toBe(false);
  });
});

describe("CP2 ยืม คืน ลบ", () => {
  test("กดยืม: เป็นของก้อง เปลี่ยนเป็นปุ่ม คืน และจำนวนที่ว่างลดลง", () => {
    openApp();
    press("กล้อง", "ยืม");
    expect(row("กล้อง").textContent).toContain("ก้อง");
    expect(button("กล้อง", "คืน")).not.toBeNull();
    expect(button("กล้อง", "ยืม")).toBeNull();
    expectSummary(4, 1);
  });

  test("ยืมแล้วคืนชิ้นเดิม: กลับมาว่าง", () => {
    openApp();
    press("กล้อง", "ยืม");
    press("กล้อง", "คืน");
    expect(row("กล้อง").textContent).toContain("ว่าง");
    expect(row("กล้อง").textContent).not.toContain("ก้อง");
    expectSummary(4, 2);
  });

  test("คืนชิ้นที่อาจารย์ยืม: กลับมาว่าง", () => {
    openApp();
    press("โปรเจกเตอร์", "คืน");
    expect(row("โปรเจกเตอร์").textContent).toContain("ว่าง");
    expectSummary(4, 3);
  });

  test("ลบแถวแรก: แถวอื่นอยู่ครบ และยังเป็น element เดิม", () => {
    openApp();
    const mic = row("ไมโครโฟน");
    press("กล้อง", "ลบ");
    expect(rows()).toHaveLength(3);
    expectSummary(3, 1);
    expect(
      row("ไมโครโฟน") === mic,
      "React สร้างแถวใหม่หรือสลับแถว ใช้ key={item.id} ไม่ใช้ index (สไลด์ B7) และไม่ประกาศ component ซ้อนข้างใน (สไลด์ B2)",
    ).toBe(true);
  });

  test("บันทึกด้วย saveItems: ปิดแล้วเปิดแอปใหม่ ข้อมูลยังอยู่", () => {
    const closeApp = openApp();
    press("กล้อง", "ยืม");
    closeApp();
    openApp();
    expect(row("กล้อง").textContent, "เรียก saveItems(next) หลัง setItems(next)").toContain("ก้อง");
  });
});

describe("CP3 ฟอร์มและข้อความ error", () => {
  test("พิมพ์ในช่องได้ (value คู่กับ onChange)", () => {
    openApp();
    type("แท็บเล็ต");
    expect(addForm().input.value, "มี value ต้องมี onChange ที่ set ค่าใหม่ด้วย").toBe("แท็บเล็ต");
  });

  test("กดเพิ่ม: มีรายการใหม่ ตัดช่องว่าง และล้างช่องกรอก", () => {
    openApp();
    add("  แท็บเล็ต ");
    expect(rows()).toHaveLength(5);
    expect(row("แท็บเล็ต").textContent).not.toContain("  แท็บเล็ต");
    expect(button("แท็บเล็ต", "ยืม")).not.toBeNull();
    expectSummary(5, 3);
    expect(addForm().input.value, "เพิ่มสำเร็จแล้วต้องล้างช่องกรอก").toBe("");
  });

  test("กด Enter ก็เพิ่มได้ และหน้าไม่โหลดใหม่", () => {
    openApp();
    type("ลำโพง");
    let prevented = false;
    const watch = (event: Event): void => {
      prevented = event.defaultPrevented;
    };
    window.addEventListener("submit", watch);
    fireEvent.submit(addForm().form);
    window.removeEventListener("submit", watch);
    expect(prevented, "ต้องเรียก e.preventDefault() ใน onSubmit ของ <form>").toBe(true);
    row("ลำโพง");
  });

  test("ชื่อว่าง: ไม่เพิ่มรายการ ขึ้นข้อความ และข้อความหายเมื่อเพิ่มสำเร็จ", () => {
    openApp();
    add("   ");
    expect(rows()).toHaveLength(4);
    expect(message(), 'ต้องแสดงข้อความใน <p role="alert">').not.toBe("");
    add("ลำโพง");
    expect(rows()).toHaveLength(5);
    expect(message(), 'ทำสำเร็จแล้วต้อง setMessage("")').toBe("");
  });

  test("ชื่อที่เป็น HTML แสดงเป็นข้อความ ไม่กลายเป็น element (XSS)", () => {
    openApp();
    add("<img src=x onerror=alert(1)>");
    expect(document.querySelectorAll("img")).toHaveLength(0);
    expect(document.body.textContent).toContain("<img src=x onerror=alert(1)>");
  });

  test("ยืมชิ้นที่ 4: ขึ้นข้อความ ไม่ยืมเพิ่ม และหน้าจอไม่ว่าง", () => {
    openApp();
    add("ลำโพง");
    add("แท็บเล็ต");
    press("กล้อง", "ยืม");
    press("ไมโครโฟน", "ยืม");
    press("ลำโพง", "ยืม");
    expect(message(), "ยืมสำเร็จต้องไม่มีข้อความค้าง").toBe("");

    try {
      press("แท็บเล็ต", "ยืม");
    } catch {
      // error หลุดออกมาตอน render บรรทัดถัดไปจะบอกว่าหน้าจอว่าง
    }
    expect(rows().length, "หน้าจอว่างทั้งหน้า ต้องคำนวณก่อน แล้วค่อย set (สไลด์ D4)").toBe(6);
    expect(message(), "ยืมเกิน 3 ชิ้นต้องแสดงข้อความ").not.toBe("");
    expect(row("แท็บเล็ต").textContent).toContain("ว่าง");
    expect(rows().filter((li) => (li.textContent ?? "").includes("ก้อง"))).toHaveLength(3);

    // ทำอย่างอื่นต่อได้
    press("กล้อง", "คืน");
    expect(message(), "ทำสำเร็จแล้วข้อความเก่าต้องหาย").toBe("");
  });
});

describe("CP4 ชื่อแท็บ ซ่อนฟอร์ม และ custom hook", () => {
  test("เปิดแอปแล้วชื่อแท็บบอกจำนวนที่ว่าง", () => {
    openApp();
    expect(document.title, 'document.title ต้องเป็น "ว่าง 2 ชิ้น"').toMatch(/ว่าง\s*2\s*ชิ้น/);
  });

  test("ยืมและคืนแล้วชื่อแท็บเปลี่ยนตาม", () => {
    openApp();
    press("กล้อง", "ยืม");
    expect(document.title, "ใส่จำนวนที่ว่างใน dependency array (สไลด์ E3)").toMatch(/ว่าง\s*1\s*ชิ้น/);
    press("กล้อง", "คืน");
    expect(document.title).toMatch(/ว่าง\s*2\s*ชิ้น/);
  });

  test("ซ่อนฟอร์มแล้วเปิดใหม่: ข้อความที่พิมพ์ค้างหายไป แต่รายการอุปกรณ์ยังอยู่", () => {
    openApp();
    press("กล้อง", "ยืม");
    type("แท็บเล็ต");
    toggleForm("ซ่อนฟอร์ม");
    expect(screen.queryByRole("button", { name: /เพิ่ม/ }), "กดซ่อนแล้วต้องไม่เห็นฟอร์ม").toBeNull();
    expect(row("กล้อง").textContent).toContain("ก้อง");
    toggleForm("เปิดฟอร์ม");
    expect(
      addForm().input.value,
      "ถอดฟอร์มออกด้วย {open && <AddForm />} ไม่ใช่ซ่อนด้วย CSS และเก็บชื่อที่พิมพ์ไว้ใน AddForm (สไลด์ E1)",
    ).toBe("");
    expect(row("กล้อง").textContent).toContain("ก้อง");
  });

  test("useDocumentTitle: ตั้งชื่อแท็บ และเปลี่ยนตามค่าที่รับมา", async () => {
    const load = Object.values(hookFiles)[0];
    if (load === undefined) throw new Error("ยังไม่มีไฟล์ src/hooks/useDocumentTitle.ts (สไลด์ F2)");
    const { useDocumentTitle } = await load();
    if (useDocumentTitle === undefined) throw new Error("ต้อง export function useDocumentTitle");
    const hook = renderHook(({ title }) => useDocumentTitle(title), { initialProps: { title: "ทดสอบ 1" } });
    expect(document.title).toBe("ทดสอบ 1");
    hook.rerender({ title: "ทดสอบ 2" });
    expect(document.title, "ใส่ title ใน dependency array").toBe("ทดสอบ 2");
  });
});
