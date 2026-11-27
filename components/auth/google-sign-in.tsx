import { GoogleSubmitButton } from "@/components/auth/google-submit-button";
import { signInWithGoogle } from "@/lib/auth/actions";

/** ปุ่มเข้าสู่ระบบ/สมัครด้วย Google (ใช้ฟอร์ม จึงทำงานได้แม้ JavaScript ยังโหลดไม่เสร็จ) */
export function GoogleSignInForm({ next, label }: { next: string; label: string }) {
  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="next" value={next} />
      <GoogleSubmitButton label={label} />
    </form>
  );
}
