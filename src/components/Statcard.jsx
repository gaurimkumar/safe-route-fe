
import { Card } from "flowbite-react";
import {
  HiCheckCircle,
  HiClock,
  HiDocumentText,
  HiUsers
} from "react-icons/hi";

function Statcard({ stats = {} }) {
  const cards = [
    {
      title: "Total Users",
      count: stats.totalUsers ?? 0,
      subtitle: "Registered users",
      icon: HiUsers,
      bg: "bg-blue-100",
      color: "text-blue-600"
    },
    {
      title: "Total Reports",
      count: stats.totalReports ?? 0,
      subtitle: "Community reports",
      icon: HiDocumentText,
      bg: "bg-purple-100",
      color: "text-purple-600"
    },
    {
      title: "Pending Reports",
      count: stats.pending ?? 0,
      subtitle: "Awaiting review",
      icon: HiClock,
      bg: "bg-orange-100",
      color: "text-orange-600"
    },
    {
      title: "Resolved Reports",
      count: stats.resolved ?? 0,
      subtitle: "Successfully resolved",
      icon: HiCheckCircle,
      bg: "bg-green-100",
      color: "text-green-600"
    }
  ];

  return (
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((item) => {
        const Icon = item.icon;

        return (
          <Card key={item.title} className="shadow-sm p-2">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>
                <h2 className="text-3xl font-bold mt-3">
                  {item.count}
                </h2>
                <p className="text-xs text-green-600 mt-2">
                  {item.subtitle}
                </p>
              </div>

              <div className={`${item.bg} ${item.color} p-3 rounded-xl text-2xl`}>
                <Icon />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default Statcard;
