import { getAuthUser, hasRole } from "@/lib/server/auth";
import { shippingConfig, paymentConfig } from "@/lib/server/settings";
import { PageTitle, Card } from "@/components/admin/ui";
import SettingsForms from "@/components/admin/SettingsForms";

export default async function SettingsPage() {
  const me = await getAuthUser();
  if (!me || !hasRole(me.role, "SUPER_ADMIN")) {
    return (<><PageTitle title="Settings" /><Card><p className="text-sm">Only super admins can change settings.</p></Card></>);
  }
  const [shipping, payments] = await Promise.all([shippingConfig(), paymentConfig()]);
  return (
    <>
      <PageTitle title="Settings" subtitle="Changes affect checkout straight away." />
      <SettingsForms shipping={shipping} payments={payments} />
    </>
  );
}
