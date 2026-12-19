import { useState } from "react";

import {
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  Play,
  RefreshCw,
} from "lucide-react";

import useApiData from "../hooks/useApiData";

import { getAllApis } from "../services/registryService";

import {
  checkApi,
  getAllMonitoringResults,
} from "../services/monitoringService";

async function fetchMonitoringData() {

  const [apiResponse, monitoringResponse] =
    await Promise.all([

      getAllApis(),

      getAllMonitoringResults(),

    ]);

  return {

    apis: apiResponse.data,

    results: monitoringResponse.data,

  };

}

function formatDate(value) {

  return value
    ? new Date(value).toLocaleString()
    : "—";

}

export default function Monitoring() {

  const {
    data,
    loading,
    error,
    refresh,
  } = useApiData(fetchMonitoringData, 30000);

  const apis = data?.apis ?? [];

  const results = data?.results ?? [];

  const [selectedApi, setSelectedApi] = useState("all");

  const [checkingId, setCheckingId] = useState(null);

  const [actionError, setActionError] = useState("");

  const [message, setMessage] = useState("");

  // Latest monitoring results first

  const sortedResults = [...results].sort(

    (a, b) =>

      new Date(b.checkedAt) -
      new Date(a.checkedAt) ||
      b.id - a.id

  );

  function getLatestResult(apiId) {

    return sortedResults.find(

      (result) => result.apiId === apiId

    );

  }

  function getApiName(apiId) {

    return (

      apis.find((api) => api.id === apiId)?.name ||

      `API #${apiId}`

    );

  }

  // Manual API monitoring

  async function handleCheck(apiId) {

    try {

      setCheckingId(apiId);

      setActionError("");

      setMessage("");

      const response = await checkApi(apiId);

      const result = response.data;

      setMessage(

        `Check completed: ${result.status}. Response time: ${result.responseTimeMs} ms`

      );

      refresh();

    } catch (err) {

      console.error(err);

      const message = err.response?.data?.message;

      setActionError(

        typeof message === "string"

          ? message

          : "Monitoring request failed."

      );

    } finally {

      setCheckingId(null);

    }

  }

  // Calculate health statistics

  const enabledApis = apis.filter(

    (api) => api.enabled

  );

  const latestResults = enabledApis

    .map((api) => getLatestResult(api.id))

    .filter(Boolean);

  const healthyCount = latestResults.filter(

    (result) => result.status === "UP"

  ).length;

  const downCount = latestResults.filter(

    (result) => result.status === "DOWN"

  ).length;

  const pendingCount =
    enabledApis.length - latestResults.length;

  const avgResponse =
    latestResults.length > 0

      ? Math.round(

          latestResults.reduce(

            (total, result) =>
              total + result.responseTimeMs,

            0

          ) / latestResults.length

        )

      : null;

  const metrics = [

    {
      title: "Healthy APIs",
      value: healthyCount,
      icon: CheckCircle,
      color: "text-green-400",
    },

    {
      title: "Down APIs",
      value: downCount,
      icon: XCircle,
      color: "text-red-400",
    },

    {
      title: "Not Checked",
      value: pendingCount,
      icon: Activity,
      color: "text-yellow-400",
    },

    {
      title: "Avg. Latest Response",
      value: avgResponse !== null
        ? `${avgResponse} ms`
        : "—",
      icon: Clock,
      color: "text-purple-400",
    },

  ];

  const filteredResults =

    selectedApi === "all"

      ? sortedResults

      : sortedResults.filter(

          (result) =>
            String(result.apiId) === selectedApi

        );

  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">

            API Monitoring

          </h1>

          <p className="text-slate-400 mt-2">

            Track API health, availability and response times.

          </p>

        </div>

        <button

          onClick={refresh}

          disabled={loading}

          className="flex items-center gap-2 bg-slate-800 px-4 py-3 rounded-lg disabled:opacity-50"

        >

          <RefreshCw

            size={18}

            className={loading ? "animate-spin" : ""}

          />

          Refresh

        </button>

      </div>

      {/* Metrics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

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

      {/* Messages */}

      {(error || actionError) && (

        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg"
        >

          {actionError || error}

        </div>

      )}

      {message && (

        <div
          role="status"
          className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 p-4 rounded-lg"
        >

          {message}

        </div>

      )}

      {/* Current Status */}

      <div className="flex flex-wrap justify-between items-center gap-3">

        <h2 className="text-xl font-bold">

          Current API Status

        </h2>

        <p className="text-sm text-slate-400">

          Refreshes every 30 seconds

        </p>

      </div>

      {loading && data === null && (

        <p className="text-slate-400">Loading APIs...</p>

      )}

      {!loading && apis.length === 0 && (

        <p className="text-slate-400">No APIs available.</p>

      )}

      {/* API Cards */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {apis.map((api) => {

          const result = getLatestResult(api.id);

          const status = !api.enabled

            ? "DISABLED"

            : result?.status || "PENDING";

          const statusColor =

            status === "UP"

              ? "bg-green-500/15 text-green-400"

              : status === "DOWN"

              ? "bg-red-500/15 text-red-400"

              : "bg-slate-700 text-slate-400";

          return (

            <div

              key={api.id}

              className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5"

            >

              <div className="flex justify-between items-start gap-3">

                <div className="min-w-0">

                  <h3 className="font-semibold text-lg">

                    {api.name}

                  </h3>

                  <p className="text-cyan-400 text-sm mt-1 break-all">

                    {api.url}

                  </p>

                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor}`}>

                  {status}

                </span>

              </div>

              <div className="grid grid-cols-3 gap-3">

                <div className="bg-slate-950 p-3 rounded-lg">

                  <p className="text-xs text-slate-400">

                    Expected

                  </p>

                  <p className="text-lg font-bold mt-1">

                    {result?.expectedStatusCode ??
                      api.expectedStatusCode}

                  </p>

                </div>

                <div className="bg-slate-950 p-3 rounded-lg">

                  <p className="text-xs text-slate-400">

                    Actual

                  </p>

                  <p className="text-lg font-bold mt-1">

                    {result?.actualStatusCode ?? "—"}

                  </p>

                </div>

                <div className="bg-slate-950 p-3 rounded-lg">

                  <p className="text-xs text-slate-400">

                    Response

                  </p>

                  <p className="text-lg font-bold mt-1">

                    {result
                      ? `${result.responseTimeMs} ms`
                      : "—"}

                  </p>

                </div>

              </div>

              <p className="text-sm text-slate-400">

                Last checked: {formatDate(result?.checkedAt)}

              </p>

              {result?.errorMessage && (

                <p className="text-sm text-red-400 break-words">

                  {result.errorMessage}

                </p>

              )}

              <button

                onClick={() => handleCheck(api.id)}

                disabled={
                  checkingId !== null ||
                  !api.enabled
                }

                className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold py-3 rounded-lg disabled:opacity-40"

              >

                <Play size={18} />

                {checkingId === api.id
                  ? "Checking..."
                  : "Run Check"}

              </button>

            </div>

          );

        })}

      </div>

      {/* Monitoring History */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h2 className="text-xl font-bold">

            Monitoring History

          </h2>

          <p className="text-sm text-slate-400 mt-1">

            Showing {Math.min(filteredResults.length, 100)}

            {" "}of {filteredResults.length} results

          </p>

        </div>

        <select

          value={selectedApi}

          onChange={(event) =>
            setSelectedApi(event.target.value)
          }

          aria-label="Filter monitoring history"

          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"

        >

          <option value="all">All APIs</option>

          {apis.map((api) => (

            <option key={api.id} value={String(api.id)}>

              {api.name}

            </option>

          ))}

        </select>

      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead className="bg-slate-800 text-slate-300">

            <tr>

              {[

                "Result ID",

                "API Name",

                "Status",

                "Expected",

                "Actual",

                "Response Time",

                "Checked At",

                "Error Message",

              ].map((heading) => (

                <th key={heading} className="p-4 whitespace-nowrap">

                  {heading}

                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {filteredResults.length === 0 ? (

              <tr>

                <td colSpan={8} className="p-10 text-center text-slate-400">

                  {loading
                    ? "Loading monitoring results..."
                    : "No monitoring results found."}

                </td>

              </tr>

            ) : (

              filteredResults.slice(0, 100).map((result) => (

                <tr

                  key={result.id}

                  className="border-t border-slate-800 hover:bg-slate-800/50"

                >

                  <td className="p-4">{result.id}</td>

                  <td className="p-4">

                    {getApiName(result.apiId)}

                  </td>

                  <td className="p-4">

                    <span className={`px-3 py-1 rounded-full text-xs ${

                      result.status === "UP"

                        ? "bg-green-500/15 text-green-400"

                        : "bg-red-500/15 text-red-400"

                    }`}>

                      {result.status}

                    </span>

                  </td>

                  <td className="p-4">

                    {result.expectedStatusCode}

                  </td>

                  <td className="p-4">

                    {result.actualStatusCode ?? "—"}

                  </td>

                  <td className="p-4">

                    {result.responseTimeMs} ms

                  </td>

                  <td className="p-4 text-slate-400 whitespace-nowrap">

                    {formatDate(result.checkedAt)}

                  </td>

                  <td className="p-4 text-red-400 min-w-40 break-words">

                    {result.errorMessage || "—"}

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