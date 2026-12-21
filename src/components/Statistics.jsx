
import { Card } from "flowbite-react";
import { HiChartBar } from "react-icons/hi";

function Statistics({ monthlyReports = [] }) {
  const maxCount = Math.max(
    ...monthlyReports.map(item => item.count),
    1
  );

  return (
    <Card className="shadow-sm border border-gray-100 p-3">

      <h2 className="font-bold text-lg flex items-center gap-2 text-[#173D34]">
        <HiChartBar className="text-[#26745B] text-2xl" />
        Historical Hazard Statistics
      </h2>

      {monthlyReports.length > 0 ? (
        <div className="flex items-end justify-around gap-2 h-52 mt-8 border-b">

          {monthlyReports.map((item, index) => (
            <div
              key={`${item.month}-${index}`}
              className="flex-1 flex flex-col justify-end items-center gap-2 h-full"
            >
              <span className="text-xs text-gray-600">
                {item.count}
              </span>

              <div
                className="w-full max-w-10 bg-[#26745B] rounded-t-md"
                style={{
                  height: `${(item.count / maxCount) * 75}%`,
                  minHeight: item.count > 0 ? "5px" : "0px"
                }}
                title={`${item.count} reports`}
              />

              <span className="text-xs text-gray-500">
                {item.month}
              </span>
            </div>
          ))}

        </div>
      ) : (
        <p className="text-center text-gray-500 py-16">
          No monthly statistics available.
        </p>
      )}

      <p className="text-xs text-gray-400 mt-3">
        Monthly hazard reports for the last 12 months
      </p>

    </Card>
  );
}

export default Statistics;
