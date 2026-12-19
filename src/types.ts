// type ของข้อมูล (จาก Lab 2 ให้ไว้ ไม่ต้องแก้)
export type Status = "available" | "borrowed";

export interface Equipment {
  id: number;
  name: string;
  status: Status;
  borrowedBy?: string;
}
