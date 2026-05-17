import { cookies } from "next/headers";
import { AdminLogin } from "./_components/admin-login";
import { getAllBookings } from "../_data/get-all-future-bookings";
import { AdminTabs } from "./_components/admin-tabs";
import { db } from "../_lib/prisma";

const AgendamentosPage = async () => {
  const cookieStore = cookies();
  const isAuthenticated = cookieStore.get("admin_access")?.value === "true";

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  const [allBookings, establishment] = await Promise.all([
    getAllBookings(),
    db.establishment.findFirst({
      include: {
        services: true,
      },
    }),
  ]);

  if (!establishment) {
    return <p>Estabelecimento não encontrado.</p>;
  }

  return (
    <div className="mx-auto max-w-[1200px] p-5">
      <AdminTabs 
        establishment={JSON.parse(JSON.stringify(establishment))}
        allBookings={JSON.parse(JSON.stringify(allBookings))}
      />
    </div>
  );
};

export default AgendamentosPage;

