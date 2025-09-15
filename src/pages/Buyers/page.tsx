"use client";
import React, { useEffect, useState, useMemo } from "react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import debounce from "lodash.debounce";

type Buyer = {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  city: string;
  propertyType: string;
  bhk?: string;
  purpose: string;
  budgetMin?: number;
  budgetMax?: number;
  timeline: string;
  status: string;
  notes?: string;
  updatedAt: string;
  owner?: { name?: string; email?: string };
};

const cities = ["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"];
const propertyTypes = ["Apartment", "Villa", "Plot", "Office", "Retail"];
const statuses = ["New", "Qualified", "Contacted", "Visited", "Negotiation", "Converted", "Dropped"];
const timelines = ["0-3m", "3-6m", ">6m", "Exploring"];

export default function BuyerListPage() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterProperty, setFilterProperty] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterTimeline, setFilterTimeline] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<keyof Buyer>("updatedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const navigate = useNavigate();
  const pageSize = 10;

  // Fetch buyers
  useEffect(() => {
    const fetchBuyers = async () => {
      try {
        const res = await fetch("/api/buyers");
        const data = await res.json();
        setBuyers(data.buyers || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBuyers();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure to delete this buyer?")) return;
    const res = await fetch(`/api/buyers/${id}`, { method: "DELETE" });
    if (res.ok) setBuyers((prev) => prev.filter((b) => b.id !== id));
  };

  // Debounced search input
  const debouncedSearch = useMemo(() => debounce((value: string) => setSearch(value), 300), []);

  const filteredBuyers = useMemo(() => {
    let filtered = buyers;

    if (search)
      filtered = filtered.filter(
        (b) =>
          b.fullName.toLowerCase().includes(search.toLowerCase()) ||
          b.email?.toLowerCase().includes(search.toLowerCase()) ||
          b.phone.includes(search)
      );

    if (filterCity) filtered = filtered.filter((b) => b.city === filterCity);
    if (filterProperty) filtered = filtered.filter((b) => b.propertyType === filterProperty);
    if (filterStatus) filtered = filtered.filter((b) => b.status === filterStatus);
    if (filterTimeline) filtered = filtered.filter((b) => b.timeline === filterTimeline);

    // Sorting
   filtered.sort((a, b) => {
  const valA = a[sortKey] ?? ""; // fallback if undefined
  const valB = b[sortKey] ?? ""; // fallback if undefined

  if (valA === valB) return 0;

  if (sortOrder === "asc") return valA > valB ? 1 : -1;
  else return valA < valB ? 1 : -1;
});

    return filtered;
  }, [buyers, search, filterCity, filterProperty, filterStatus, filterTimeline, sortKey, sortOrder]);

  const pageCount = Math.ceil(filteredBuyers.length / pageSize);
  const paginatedBuyers = filteredBuyers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key: keyof Buyer) => {
    if (sortKey === key) setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold">Buyer List</h1>
        <button
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          onClick={() => navigate("/buyers/new")}
        >
          + Create Buyer
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name, email, phone..."
          className="border rounded px-3 py-2 w-full md:w-64"
          onChange={(e) => debouncedSearch(e.target.value)}
        />
        <select className="border rounded px-3 py-2" onChange={(e) => setFilterCity(e.target.value)}>
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select className="border rounded px-3 py-2" onChange={(e) => setFilterProperty(e.target.value)}>
          <option value="">All Properties</option>
          {propertyTypes.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select className="border rounded px-3 py-2" onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select className="border rounded px-3 py-2" onChange={(e) => setFilterTimeline(e.target.value)}>
          <option value="">All Timelines</option>
          {timelines.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <p className="text-center mt-6">Loading buyers...</p>
      ) : filteredBuyers.length === 0 ? (
        <div className="text-center mt-10">
          <p className="text-gray-500 mb-4">No buyers found.</p>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            onClick={() => navigate("/buyers/new")}
          >
            + Create Buyer
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto shadow-lg rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th
                    className="px-4 py-2 text-left text-sm font-semibold cursor-pointer"
                    onClick={() => handleSort("fullName")}
                  >
                    Name
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Phone</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Email</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">City</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Property</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">BHK</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Purpose</th>
                  <th
                    className="px-4 py-2 text-left text-sm font-semibold cursor-pointer"
                    onClick={() => handleSort("budgetMin")}
                  >
                    Budget
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Timeline</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Status</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Owner</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {paginatedBuyers.map((b) => {
                  const updatedRecently =
                    new Date().getTime() - new Date(b.updatedAt).getTime() < 48 * 60 * 60 * 1000;
                  return (
                    <tr
                      key={b.id}
                      className={`hover:bg-gray-50 transition ${updatedRecently ? "bg-yellow-50" : ""}`}
                    >
                      <td className="px-4 py-2">{b.fullName}</td>
                      <td className="px-4 py-2">{b.phone}</td>
                      <td className="px-4 py-2">{b.email || "-"}</td>
                      <td className="px-4 py-2">{b.city}</td>
                      <td className="px-4 py-2">{b.propertyType}</td>
                      <td className="px-4 py-2">{b.bhk || "-"}</td>
                      <td className="px-4 py-2">{b.purpose}</td>
                      <td className="px-4 py-2">{b.budgetMin ?? "-"} - {b.budgetMax ?? "-"} INR</td>
                      <td className="px-4 py-2">{b.timeline}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded-full text-white text-xs font-semibold ${
                            b.status === "New"
                              ? "bg-blue-500"
                              : b.status === "Converted"
                              ? "bg-green-500"
                              : b.status === "Dropped"
                              ? "bg-red-500"
                              : "bg-gray-500"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-2">{b.owner?.name || "-"}</td>
                      <td className="px-4 py-2 flex flex-col md:flex-row gap-2">
                        <button
                          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                          onClick={() => navigate(`/buyers/${b.id}`)}
                        >
                          View
                        </button>
                        <button
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                          onClick={() => navigate(`/buyers/${b.id}/edit`)}
                        >
                          Edit
                        </button>
                        <button
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                          onClick={() => handleDelete(b.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-center items-center gap-3 mt-4">
            <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Prev
            </button>
            <span>
              Page {currentPage} of {pageCount}
            </span>
            <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              disabled={currentPage === pageCount}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
