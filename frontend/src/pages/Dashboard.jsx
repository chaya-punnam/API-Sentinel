import { useState } from "react";

import {
  Server,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import useApiData from "../hooks/useApiData";

import { getAllApis } from "../services/registryService";

import {
  getAllMonitoringResults,
} from "../services/monitoringService";

import {
  getAllIncidents,
} from "../services/incidentService";

async function fetchDashboardData() {

  const [

    apiResponse,

    monitoringResponse,

    incidentResponse,

  ] = await Promise.all([

    getAllApis(),

    getAllMonitoringResults(),

    getAllIncidents(),

  ]);

  return {

    apis: apiResponse.data,

    results: monitoringResponse.data,

    incidents: incidentResponse.data,

  };

}

export default function Dashboard() {

  const {

    data,

    loading,

    error,

    lastUpdated,

    refresh,

  } = useApiData(fetchDashboardData, 30000);

  const apis = data?.apis ?? [];

  const results = data?.results ?? [];

  const incidents = data?.incidents ?? [];

  const [selectedApi, setSelectedApi] = useState("all");

  // Sort monitoring results by date

  const sortedResults = [...results].sort(

    (a, b) =>

      new Date(b.checkedAt) -
      new Date(a.checkedAt) ||
      b.id - a.id

  );

  // Latest result for each registered API

  const latestResultMap = new Map();

  sortedResults.forEach((result) => {

    if (!latestResultMap.has(result.apiId)) {

      latestResultMap.set(result.apiId, result);

    }

  });

  const enabledApis = apis.filter(

    (api) => api.enabled

  );

  const latestResults = enabledApis

    .map((api) => latestResultMap.get(api.id))

    .filter(Boolean);

  const healthyApis = latestResults.filter(

    (result) => result.status === "UP"

  ).length;

  const downApis = latestResults.filter(

    (result) => result.status === "DOWN"

  ).length;

  const pendingApis =
    enabledApis.length - latestResults.length;

  const disabledApis =
    apis.length - enabledApis.length;

  const averageResponse = latestResults.length

    ? Math.round(

        latestResults.reduce(

          (total, result) =>

            total + result.responseTimeMs,

          0

        ) / latestResults.length

      )

    : null;

  const openIncidents = incidents.filter(

    (incident) => incident.status === "OPEN"

  ).length;

  const resolvedIncidents = incidents.filter(

    (incident) => incident.status === "RESOLVED"

  ).length;

  // Dashboard metrics

  const metrics = [

    {
      title: "Total APIs",
      value: apis.length,
      icon: Server,
      color: "text-blue-400",
    },

    {
      title: "Healthy APIs",
      value: healthyApis,
      icon: CheckCircle,
      color: "text-green-400",
    },

    {
      title: "Down APIs",
      value: downApis,
      icon: XCircle,
      color: "text-red-400",
    },

    {
      title: "Avg. Latest Response",
      value: averageResponse !== null
        ? `${averageResponse} ms`
        : "—",
      icon: Clock,
      color: "text-purple-400",
    },

    {
      title: "Open Incidents",
      value: openIncidents,
      icon: AlertTriangle,
      color: "text-orange-400",
    },

    {
      title: "Resolved Incidents",
      value: resolvedIncidents,
      icon: ShieldCheck,
      color: "text-emerald-400",
    },

  ];

  // Pie chart data

  const healthData = [

    {
      name: "Healthy",
      value: healthyApis,
      color: "#22c55e",
    },

    {
      name: "Down",
      value: downApis,
      color: "#ef4444",
    },

    {
      name: "Pending",
      value: pendingApis,
      color: "#eab308",
    },

    {
      name: "Disabled",
      value: disabledApis,
      color: "#64748b",
    },

  ].filter((item) => item.value > 0);

  function getApiName(apiId) {

    return (

      apis.find((api) => api.id === apiId)?.name ||

      `API #${apiId}`

    );

  }

  // Response time chart

  const chartData = sortedResults

    .filter((result) =>

      selectedApi === "all"

        ? apis.some((api) => api.id === result.apiId)

        : String(result.apiId) === selectedApi

    )

    .slice(0, 20)

    .reverse()

    .map((result) => ({

      time: new Date(result.checkedAt).toLocaleTimeString(),

      checkedAt: new Date(result.checkedAt).toLocaleString(),

      responseTime: result.responseTimeMs,

      apiName: getApiName(result.apiId),

      status: result.status,

    }));

  const recentIncidents = [...incidents]

    .sort((a, b) => b.id - a.id)

    .slice(0, 5);

  return (

    <div className="space-y-6">

      {/* Dashboard Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">

            Overview

          </h1>

          <p className="text-slate-400 mt-2">

            API health, performance and incident overview.

          </p>

        </div>

        <button

          onClick={refresh}

          disabled={loading}

          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-3 rounded-lg disabled:opacity-50"

        >

          <RefreshCw

            size={18}

            className={loading ? "animate-spin" : ""}

          />

          Refresh

        </button>

      </div>

      <p className="text-sm text-slate-400">

        {lastUpdated

          ? `Last updated: ${lastUpdated.toLocaleString()}`

          : "Waiting for backend data..."}

      </p>

      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg"
        >

          {error}

        </div>

      )}

      {/* Metric Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

        {metrics.map(({ title, value, icon: Icon, color }) => (

          <div

            key={title}

            className="bg-slate-900 border border-slate-800 rounded-xl p-6"

          >

            <Icon size={28} className={color} />

            <p className="text-slate-400 mt-4">

              {title}

            </p>

            <h2 className={`text-3xl font-bold mt-2 ${color}`}>

              {data === null ? "—" : value}

            </h2>

          </div>

        ))}

      </div>

      {/* Charts */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Line Chart */}

        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 min-w-0">

          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

            <div>

              <h2 className="text-lg font-semibold">

                API Response Time

              </h2>

              <p className="text-sm text-slate-400 mt-1">

                Latest 20 monitoring checks

              </p>

            </div>

            <select

              value={selectedApi}

              onChange={(event) =>
                setSelectedApi(event.target.value)
              }

              aria-label="Select API chart"

              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"

            >

              <option value="all">All APIs</option>

              {apis.map((api) => (

                <option

                  key={api.id}

                  value={String(api.id)}

                >

                  {api.name}

                </option>

              ))}

            </select>

          </div>

          {chartData.length > 0 ? (

            <ResponsiveContainer width="100%" height={300}>

              <LineChart data={chartData}>

                <CartesianGrid

                  stroke="#334155"

                  strokeDasharray="4 4"

                  vertical={false}

                />

                <XAxis

                  dataKey="time"

                  stroke="#94a3b8"

                  fontSize={11}

                  minTickGap={30}

                />

                <YAxis

                  stroke="#94a3b8"

                  fontSize={11}

                  unit=" ms"

                  width={65}

                />

                <Tooltip

                  content={({ active, payload }) => {

                    if (!active || !payload?.length) {

                      return null;

                    }

                    const point = payload[0].payload;

                    return (

                      <div className="bg-slate-950 border border-slate-700 p-3 rounded-lg text-sm">

                        <p className="text-white font-semibold">

                          {point.apiName}

                        </p>

                        <p className="text-slate-400">

                          {point.checkedAt}

                        </p>

                        <p className="text-cyan-400">

                          Response: {point.responseTime} ms

                        </p>

                        <p className="text-slate-300">

                          Status: {point.status}

                        </p>

                      </div>

                    );

                  }}

                />

                <Line

                  type="linear"

                  dataKey="responseTime"

                  name="Response Time"

                  stroke="#22d3ee"

                  strokeWidth={3}

                  dot={false}

                />

              </LineChart>

            </ResponsiveContainer>

          ) : (

            <div className="h-[300px] flex items-center justify-center text-slate-400">

              No monitoring data available.

            </div>

          )}

        </div>

        {/* Pie Chart */}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 min-w-0">

          <h2 className="text-lg font-semibold mb-5">

            API Health Distribution

          </h2>

          {healthData.length > 0 ? (

            <ResponsiveContainer width="100%" height={300}>

              <PieChart>

                <Pie

                  data={healthData}

                  dataKey="value"

                  nameKey="name"

                  innerRadius="48%"

                  outerRadius="75%"

                  paddingAngle={4}

                  stroke="none"

                >

                  {healthData.map((entry) => (

                    <Cell

                      key={entry.name}

                      fill={entry.color}

                    />

                  ))}

                </Pie>

                <Tooltip

                  contentStyle={{

                    backgroundColor: "#0f172a",

                    border: "1px solid #334155",

                    borderRadius: "8px",

                  }}

                  itemStyle={{

                    color: "#ffffff",

                  }}

                />

                <Legend />

              </PieChart>

            </ResponsiveContainer>

          ) : (

            <div className="h-[300px] flex items-center justify-center text-slate-400">

              No registered APIs.

            </div>

          )}

        </div>

      </div>

      {/* Recent Incidents */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold mb-5">

          Recent Incidents

        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-800 text-slate-300">

              <tr>

                <th className="p-4">Incident ID</th>

                <th className="p-4">API Name</th>

                <th className="p-4">Status</th>

                <th className="p-4">Started At</th>

                <th className="p-4">Resolved At</th>

              </tr>

            </thead>

            <tbody>

              {recentIncidents.length === 0 ? (

                <tr>

                  <td colSpan={5} className="p-8 text-center text-slate-400">

                    {loading

                      ? "Loading incidents..."

                      : "No recent incidents."}

                  </td>

                </tr>

              ) : (

                recentIncidents.map((incident) => (

                  <tr

                    key={incident.id}

                    className="border-t border-slate-800"

                  >

                    <td className="p-4">

                      #{incident.id}

                    </td>

                    <td className="p-4">

                      {incident.apiName}

                    </td>

                    <td className="p-4">

                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${

                        incident.status === "OPEN"

                          ? "bg-red-500/15 text-red-400"

                          : incident.status === "RESOLVED"

                          ? "bg-green-500/15 text-green-400"

                          : "bg-slate-700 text-slate-400"

                      }`}>

                        {incident.status}

                      </span>

                    </td>

                    <td className="p-4 text-slate-400 whitespace-nowrap">

                      {incident.startedAt

                        ? new Date(incident.startedAt)
                            .toLocaleString()

                        : "—"}

                    </td>

                    <td className="p-4 text-slate-400 whitespace-nowrap">

                      {incident.resolvedAt

                        ? new Date(incident.resolvedAt)
                            .toLocaleString()

                        : "—"}

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

}