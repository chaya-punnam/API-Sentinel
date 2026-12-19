import { useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  X,
  Server,
} from "lucide-react";

import useApiData from "../hooks/useApiData";

import {
  getAllApis,
  createApi,
  updateApi,
  deleteApi,
} from "../services/registryService";

const initialForm = {
  name: "",
  url: "",
  httpMethod: "GET",
  expectedStatusCode: 200,
  monitoringIntervalSeconds: 60,
  timeoutMs: 5000,
  enabled: true,
};

const inputStyle =
  "w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-400";

async function fetchApis() {

  const response = await getAllApis();

  return response.data;

}

export default function ApiRegistry() {

  const {
    data,
    loading,
    error,
    refresh,
  } = useApiData(fetchApis);

  const apis = data ?? [];

  const [form, setForm] = useState(initialForm);

  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");

  const [actionError, setActionError] = useState("");

  const [success, setSuccess] = useState("");

  function handleChange(event) {

    const { name, value, type, checked } =
      event.target;

    setForm((previous) => ({

      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
          ? value === ""
            ? ""
            : Number(value)
          : value,

    }));

  }

  function openCreateForm() {

    setEditingId(null);

    setForm({ ...initialForm });

    setShowForm(true);

    setActionError("");

    setSuccess("");

  }

  function openEditForm(api) {

    setEditingId(api.id);

    setForm({

      name: api.name,

      url: api.url,

      httpMethod: api.httpMethod,

      expectedStatusCode: api.expectedStatusCode,

      monitoringIntervalSeconds:
        api.monitoringIntervalSeconds,

      timeoutMs: api.timeoutMs,

      enabled: api.enabled,

    });

    setShowForm(true);

    setActionError("");

    setSuccess("");

  }

  function closeForm() {

    setShowForm(false);

    setEditingId(null);

    setForm({ ...initialForm });

  }

  async function handleSubmit(event) {

    event.preventDefault();

    try {

      setSaving(true);

      setActionError("");

      setSuccess("");

      if (editingId !== null) {

        await updateApi(editingId, form);

        setSuccess("API updated successfully!");

      } else {

        await createApi(form);

        setSuccess("API registered successfully!");

      }

      closeForm();

      refresh();

    } catch (err) {

      console.error(err);

      const message = err.response?.data?.message;

      setActionError(

        typeof message === "string"

          ? message

          : "Unable to save API."

      );

    } finally {

      setSaving(false);

    }

  }

  async function handleDelete(api) {

    if (!window.confirm(`Delete "${api.name}"?`)) {

      return;

    }

    try {

      setSaving(true);

      setActionError("");

      setSuccess("");

      await deleteApi(api.id);

      if (editingId === api.id) {

        closeForm();

      }

      setSuccess("API deleted successfully!");

      refresh();

    } catch (err) {

      console.error(err);

      setActionError("Unable to delete API.");

    } finally {

      setSaving(false);

    }

  }

  const filteredApis = apis.filter((api) => {

    const keyword = search.toLowerCase();

    return (

      api.name.toLowerCase().includes(keyword) ||

      api.url.toLowerCase().includes(keyword)

    );

  });

  const enabledCount = apis.filter(
    (api) => api.enabled
  ).length;

  const disabledCount = apis.length - enabledCount;

  const metrics = [

    {
      title: "Total APIs",
      value: apis.length,
      color: "text-blue-400",
    },

    {
      title: "Monitoring Enabled",
      value: enabledCount,
      color: "text-green-400",
    },

    {
      title: "Monitoring Disabled",
      value: disabledCount,
      color: "text-yellow-400",
    },

  ];

  return (

    <div className="space-y-6">

      {/* Page Heading */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">

            API Registry

          </h1>

          <p className="text-slate-400 mt-2">

            Register, configure and manage API endpoints.

          </p>

        </div>

        <button

          onClick={openCreateForm}

          disabled={saving}

          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-lg disabled:opacity-50"

        >

          <Plus size={20} />

          Register API

        </button>

      </div>

      {/* Summary Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        {metrics.map((metric) => (

          <div

            key={metric.title}

            className="bg-slate-900 border border-slate-800 p-5 rounded-xl"

          >

            <Server

              size={26}

              className={metric.color}

            />

            <p className="text-slate-400 mt-3">

              {metric.title}

            </p>

            <h2 className={`text-3xl font-bold mt-2 ${metric.color}`}>

              {data === null ? "—" : metric.value}

            </h2>

          </div>

        ))}

      </div>

      {/* Status Messages */}

      {(error || actionError) && (

        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg"
        >

          {actionError || error}

        </div>

      )}

      {success && (

        <div
          role="status"
          className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-lg"
        >

          {success}

        </div>

      )}

      {/* Registration / Update Form */}

      {showForm && (

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

          <div className="flex justify-between items-center mb-6">

            <h2 className="text-xl font-bold">

              {editingId !== null
                ? "Update API"
                : "Register New API"}

            </h2>

            <button
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
            >

              <X size={24} />

            </button>

          </div>

          <form

            onSubmit={handleSubmit}

            className="grid grid-cols-1 md:grid-cols-2 gap-5"

          >

            <label>

              <span className="block mb-2 text-slate-300">

                API Name

              </span>

              <input

                type="text"

                name="name"

                value={form.name}

                onChange={handleChange}

                maxLength={100}

                required

                className={inputStyle}

              />

            </label>

            <label>

              <span className="block mb-2 text-slate-300">

                API URL

              </span>

              <input

                type="url"

                name="url"

                value={form.url}

                onChange={handleChange}

                placeholder="http://localhost:8080/api/health"

                required

                maxLength={2048}

                className={inputStyle}

              />

            </label>

            <label>

              <span className="block mb-2 text-slate-300">

                HTTP Method

              </span>

              <select

                name="httpMethod"

                value={form.httpMethod}

                onChange={handleChange}

                className={inputStyle}

              >

                <option value="GET">GET</option>

              </select>

            </label>

            <label>

              <span className="block mb-2 text-slate-300">

                Expected Status Code

              </span>

              <input

                type="number"

                name="expectedStatusCode"

                value={form.expectedStatusCode}

                onChange={handleChange}

                min={100}

                max={599}

                required

                className={inputStyle}

              />

            </label>

            <label>

              <span className="block mb-2 text-slate-300">

                Monitoring Interval (Seconds)

              </span>

              <input

                type="number"

                name="monitoringIntervalSeconds"

                value={form.monitoringIntervalSeconds}

                onChange={handleChange}

                min={1}

                required

                className={inputStyle}

              />

            </label>

            <label>

              <span className="block mb-2 text-slate-300">

                Timeout (Milliseconds)

              </span>

              <input

                type="number"

                name="timeoutMs"

                value={form.timeoutMs}

                onChange={handleChange}

                min={1}

                required

                className={inputStyle}

              />

            </label>

            <label className="flex items-center gap-3">

              <input

                type="checkbox"

                name="enabled"

                checked={form.enabled}

                onChange={handleChange}

                className="w-5 h-5 accent-cyan-500"

              />

              Enable Monitoring

            </label>

            <div className="flex justify-end gap-3">

              <button

                type="button"

                disabled={saving}

                onClick={closeForm}

                className="bg-slate-800 px-5 py-3 rounded-lg"

              >

                Cancel

              </button>

              <button

                type="submit"

                disabled={saving}

                className="bg-cyan-500 text-slate-950 font-semibold px-5 py-3 rounded-lg disabled:opacity-50"

              >

                {saving
                  ? "Saving..."
                  : editingId !== null
                  ? "Update API"
                  : "Register API"}

              </button>

            </div>

          </form>

        </div>

      )}

      {/* Search and Refresh */}

      <div className="flex flex-wrap justify-between gap-3">

        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3">

          <Search size={20} className="text-slate-400" />

          <input

            value={search}

            onChange={(event) =>
              setSearch(event.target.value)
            }

            placeholder="Search APIs..."

            aria-label="Search APIs"

            className="bg-transparent outline-none"

          />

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

      {/* API Registry Table */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead className="bg-slate-800 text-slate-300">

            <tr>

              {[

                "ID",

                "API Name",

                "URL",

                "Method",

                "Expected",

                "Interval",

                "Timeout",

                "Monitoring",

                "Actions",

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

                <td colSpan={9} className="p-10 text-center text-slate-400">

                  Loading APIs...

                </td>

              </tr>

            ) : filteredApis.length === 0 ? (

              <tr>

                <td colSpan={9} className="p-10 text-center text-slate-400">

                  No APIs found.

                </td>

              </tr>

            ) : (

              filteredApis.map((api) => (

                <tr

                  key={api.id}

                  className="border-t border-slate-800 hover:bg-slate-800/50"

                >

                  <td className="p-4">{api.id}</td>

                  <td className="p-4 font-medium">{api.name}</td>

                  <td className="p-4 text-cyan-400 min-w-48 break-all">

                    {api.url}

                  </td>

                  <td className="p-4">{api.httpMethod}</td>

                  <td className="p-4">{api.expectedStatusCode}</td>

                  <td className="p-4">

                    {api.monitoringIntervalSeconds}s

                  </td>

                  <td className="p-4">{api.timeoutMs}ms</td>

                  <td className="p-4">

                    <span className={`px-3 py-1 rounded-full text-xs ${

                      api.enabled

                        ? "bg-green-500/15 text-green-400"

                        : "bg-slate-700 text-slate-400"

                    }`}>

                      {api.enabled ? "Enabled" : "Disabled"}

                    </span>

                  </td>

                  <td className="p-4">

                    <div className="flex gap-3">

                      <button

                        onClick={() => openEditForm(api)}

                        disabled={saving}

                        aria-label={`Edit ${api.name}`}

                        className="p-2 rounded-lg bg-blue-500/15 text-blue-400"

                      >

                        <Pencil size={18} />

                      </button>

                      <button

                        onClick={() => handleDelete(api)}

                        disabled={saving}

                        aria-label={`Delete ${api.name}`}

                        className="p-2 rounded-lg bg-red-500/15 text-red-400"

                      >

                        <Trash2 size={18} />

                      </button>

                    </div>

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