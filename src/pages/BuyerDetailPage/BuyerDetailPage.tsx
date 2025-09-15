// src/pages/BuyerDetailPage.tsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

type Buyer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  updatedAt?: string;
};

type HistoryEntry = {
  id: string;
  action: string;
  timestamp: string;
};

export default function BuyerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBuyer() {
      try {
        const res = await fetch(`/buyers/${id}`);
        const data = await res.json();
        setBuyer(data);
      } catch (err) {
        console.error("Error fetching buyer:", err);
      }
    }

    async function fetchHistory() {
      try {
        const res = await fetch(`/buyers/${id}/history`);
        const data = await res.json();
        setHistory(data.slice(0, 5)); // last 5
      } catch (err) {
        console.error("Error fetching history:", err);
      }
    }

    Promise.all([fetchBuyer(), fetchHistory()]).finally(() =>
      setLoading(false)
    );
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (buyer) {
      setBuyer({ ...buyer, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyer) return;

    try {
      const res = await fetch(`/buyers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buyer),
      });

      if (!res.ok) throw new Error("Failed to update buyer");

      alert("Buyer updated successfully!");
      navigate("/buyers");
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!buyer) return <p>Buyer not found</p>;

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Edit Buyer</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Name</label>
          <input
            name="name"
            value={buyer.name}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            name="email"
            value={buyer.email}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Phone</label>
          <input
            name="phone"
            value={buyer.phone}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />
        </div>
        {/* Hidden concurrency check */}
        <input type="hidden" name="updatedAt" value={buyer.updatedAt || ""} />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Save Changes
        </button>
      </form>

      <h2 className="text-lg font-semibold mt-6 mb-2">Last 5 History</h2>
      {history.length === 0 ? (
        <p>No history available</p>
      ) : (
        <ul className="list-disc pl-5 text-sm">
          {history.map((entry) => (
            <li key={entry.id}>
              {entry.action} - {new Date(entry.timestamp).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
