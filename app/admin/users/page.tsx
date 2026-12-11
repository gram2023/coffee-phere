import type { Metadata } from "next";
import { Search } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { UserRoleForm } from "@/components/admin/user-role-form";
import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { Button } from "@/components/ui/button";
import { getAdminUsers, type AdminUser } from "@/lib/admin/queries";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = { title: "ผู้ใช้และสิทธิ์" };

const BACK = { href: "/admin", label: "หลังร้าน" };

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <ProtectedPage returnTo="/admin/users" roles={["admin"]}>
      {(user) => <UsersContent searchParams={searchParams} currentUserId={user.id} />}
    </ProtectedPage>
  );
}

async function UsersContent({
  searchParams,
  currentUserId,
}: {
  searchParams: PageProps<"/admin/users">["searchParams"];
  currentUserId: string;
}) {
  const search = (firstParam((await searchParams).q) ?? "").trim().slice(0, 100);
  let users: AdminUser[] | null = null;
  try {
    users = await getAdminUsers(search);
  } catch (error) {
    console.error(error);
  }

  return (
    <>
      <AdminPageHeader
        title="ผู้ใช้และสิทธิ์"
        description="ตั้งพนักงานให้เข้าจอออร์เดอร์ได้ หรือเพิ่มแอดมิน ผู้ใช้ต้องสมัครสมาชิกก่อนถึงจะขึ้นในรายการ"
        back={BACK}
      />
      <div className="page-shell max-w-3xl space-y-4 pb-16">
        <form role="search" className="flex gap-2">
          <label htmlFor="user-search" className="sr-only">
            ค้นหาด้วยอีเมล
          </label>
          <input
            id="user-search"
            name="q"
            type="search"
            defaultValue={search}
            placeholder="ค้นหาด้วยอีเมล"
            autoComplete="off"
            className="h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <Button type="submit" variant="outline" className="h-11 gap-2 px-4">
            <Search className="size-4" aria-hidden="true" />
            ค้นหา
          </Button>
        </form>

        {!users ? (
          <FormMessage tone="error">โหลดรายชื่อผู้ใช้ไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง</FormMessage>
        ) : users.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card px-6 py-10 text-center text-muted-foreground">
            {search ? `ไม่พบอีเมลที่มี “${search}”` : "ยังไม่มีผู้ใช้"}
          </p>
        ) : (
          <ul className="divide-y rounded-2xl border bg-card">
            {users.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.full_name || item.email.split("@")[0]}</p>
                  <p className="truncate text-sm text-muted-foreground">{item.email}</p>
                </div>
                {item.id === currentUserId ? (
                  <p className="text-sm text-muted-foreground">
                    {ROLE_LABELS[item.role]} (คุณ เปลี่ยนสิทธิ์ตัวเองไม่ได้)
                  </p>
                ) : (
                  // key มี role: สิทธิ์ในฐานข้อมูลเปลี่ยน → ฟอร์มเริ่มใหม่ ไม่ค้างค่าที่เลือกไว้
                  <UserRoleForm key={`${item.id}:${item.role}`} userId={item.id} email={item.email} role={item.role} />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
