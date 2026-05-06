import { cookies } from "next/headers";
import { AdminLogin } from "./_components/admin-login";
import { getTodayBookings } from "../_data/get-today-bookings";
import BookingItem from "../_components/booking-item";

const AgendamentosPage = async () => {
  const cookieStore = cookies();
  const isAuthenticated = cookieStore.get("admin_access")?.value === "true";

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  const todayBookings = await getTodayBookings();

  return (
    <div className="mx-auto max-w-[1200px] space-y-3 p-5">
      <h1 className="text-xl font-bold lg:text-2xl">Agendamentos de Hoje</h1>
      
      {todayBookings.length === 0 && (
        <p className="text-gray-400">Não há agendamentos para hoje.</p>
      )}

      {todayBookings.length > 0 && (
        <>
          <h2 className="mb-3 mt-6 text-xs font-bold uppercase text-gray-400 lg:text-sm">
            Hoje
          </h2>
          {todayBookings.map((booking) => (
            <BookingItem
              key={booking.id}
              booking={JSON.parse(JSON.stringify(booking))}
            />
          ))}
        </>
      )}
    </div>
  );
};

export default AgendamentosPage;

