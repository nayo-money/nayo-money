import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NumberPageEditor from "./NumberPageEditor";

export default async function AdminLifeNumberPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const n = Number(number);
  if (!Number.isInteger(n) || n < 1 || n > 9) redirect("/admin");

  const supabase = await createClient();
  if (!supabase) redirect("/admin");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin");

  // Match /admin's compatibility behavior: prefer is_admin(), but fall back
  // to the existing admins table when the RPC is absent or unavailable.
  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  let authorized = !rpcError && isAdmin === true;

  if (!authorized) {
    const { data: adminRow, error: adminError } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    authorized = !adminError && !!adminRow;
  }

  if (!authorized) redirect("/admin");

  return <NumberPageEditor number={n} />;
}
