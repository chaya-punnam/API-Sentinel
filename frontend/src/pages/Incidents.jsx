import { useState } from "react";

import {
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
  RefreshCw,
  Search,
  Clock,
} from "lucide-react";

import useApiData from "../hooks/useApiData";

import {
  getAllIncidents,
} from "../services/incidentService";

async function fetchIncidents() {

  const response = await getAllIncidents();

  return response.data;

}

function formatDate(value) {

  return value
    ? new Date(value).toLocaleString()
    : "—";

}

function formatDuration(seconds) {

  if (seconds == null) return "—";

  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const remainingSeconds = seconds % 60;

  return `${hours}h ${minutes}m ${remainingSeconds}s`;

}

export default function Incidents() {

  const {
    data,
    loading,
    error,
    refresh,
  } = useApiData(fetchIncidents, 30000);

  const incidents = data ?? [];

  const [filter, setFilter] = useState("ALL");

  const [search, setSearch] = useState("");

  const openCount = incidents.filter(

    (incident) => incident.status === "OPEN"

  ).length;

  const resolvedCount = incidents.filter(

    (incident) => incident.status === "RESOLVED"

  ).length;

  const resolvedIncidents = incidents.filter(

    (incident) =>

      incident.status === "RESOLVED" &&

      incident.durationSeconds != null

  );

  const avgRecoveryTime = resolvedIncidents.length

    ? Math.round(

        resolvedIncidents.reduce(

          (total, incident) =>

            total + incident.durationSeconds,

          0

        ) / resolvedIncidents.length

      )

    : null;

  const filteredIncidents = incidents

    .filter((incident) => {

      const matchesStatus =

        filter === "ALL" ||

        incident.status === filter;

      const matchesSearch =

        incident.apiName

          .toLowerCase()

          .includes(search.toLowerCase());

      return matchesStatus && matchesSearch;

    })

    .sort((a, b) => b.id - a.id);

  const metrics = [

    {
      title: "Total Incidents",
      value: incidents.length,
      icon: ShieldAlert,
      color: "text-blue-400",
    },

    {
      title: "Open Incidents",
      value: openCount,
      icon: AlertTriangle,
      color: "text-red-400",
    },

    {
      title: "Resolved Incidents",
      value: resolvedCount,
      icon: CheckCircle,
      color: "text-green-400",
    },

    {
      title: "Avg. Recovery Time",
      value: formatDuration(avgRecoveryTime),
      icon: Clock,
      color: "text-purple-400",
    },

  ];

  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">

            Incident Management

          </h1>

          <p className="text-slate-400 mt-2">

            Track API failures and recovery events.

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

      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg"
        >

          {error}

        </div>

      )}

      {/* Summary Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {metrics.map(({ title, value, icon: Icon, color }) => (

          <div

            key={title}

            className="bg-slate-900 border border-slate-800 p-5 rounded-xl"

          >

            <Icon size={28} className={color} />

            <p className="text-slate-400 mt-4">

              {title}

            </p>

            <h2 className={`text-2xl font-bold mt-2 ${color}`}>

              {data === null ? "—" : value}

            </h2>

          </div>

        ))}

      </div>

      {/* Search and Filter */}

      <div className="flex flex-wrap justify-between gap-4">

        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3">

          <Search size={20} className="text-slate-400" />

          <input

            value={search}

            onChange={(event) =>
              setSearch(event.target.value)
            }

            placeholder="Search incidents..."

            aria-label="Search incidents"

            className="bg-transparent outline-none"

          />

        </div>

        <select

          value={filter}

          onChange={(event) =>
            setFilter(event.target.value)
          }

          aria-label="Filter incidents"

          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"

        >

          <option value="ALL">All Incidents</option>

          <option value="OPEN">Open Incidents</option>

          <option value="RESOLVED">Resolved Incidents</option>

        </select>

      </div>

      {/* Incident History Table */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead className="bg-slate-800 text-slate-300">

            <tr>

              {[

                "Incident ID",

                "API Name",

                "Status",

                "Failure Reason",

                "Started At",

                "Resolved At",

                "Duration",

              ].map((heading) => (

                <th key={heading} className="p-4 whitespace-nowrap">

                  {heading}

                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>

                <td colSpan={7} className="p-10 text-center text-slate-400">

                  Loading incidents...

                </td>

              </tr>

            ) : filteredIncidents.length === 0 ? (

              <tr>

                <td colSpan={7} className="p-10 text-center text-slate-400">

                  No incidents found.

                </td>

              </tr>

            ) : (

              filteredIncidents.map((incident) => (

                <tr

                  key={incident.id}

                  className="border-t border-slate-800 hover:bg-slate-800/50"

                >

                  <td className="p-4">

                    #{incident.id}

                  </td>

                  <td className="p-4 font-medium">

                    {incident.apiName}

                  </td>

                  <td className="p-4">

                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${

                      incident.status === "OPEN"

                        ? "bg-red-500/15 text-red-400"

                        : incident.status === "RESOLVED"

                        ? "bg-green-500/15 text-green-400"

                        : "bg-slate-700 text-slate-400"

                    }`}>

                      {incident.status}

                    </span>

                  </td>

                  <td className="p-4 text-red-400 min-w-48 break-words">

                    {incident.errorMessage || "—"}

                  </td>

                  <td className="p-4 text-slate-400 whitespace-nowrap">

                    {formatDate(incident.startedAt)}

                  </td>

                  <td className="p-4 text-slate-400 whitespace-nowrap">

                    {formatDate(incident.resolvedAt)}

                  </td>

                  <td className="p-4 whitespace-nowrap">

                    {incident.status === "OPEN"

                      ? "Ongoing"

                      : formatDuration(incident.durationSeconds)}

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </div>

  );

}