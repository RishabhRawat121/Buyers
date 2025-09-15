"use client";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";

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
  source: string;
  status: string;
  notes?: string;
  tags?: string[];
  updatedAt: string;
  owner?: { name?: string; email?: string };
};

export default function BuyerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBuyer() {
      try {
        const res = await fetch(`/api/buyers/${id}`);
        const data = await res.json();
        if (res.ok) {
          setBuyer(data.buyer);
        } else {
          setError(data.error || "Failed to fetch buyer");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchBuyer();
  }, [id]);

  if (loading) return <p className="text-center mt-6">Loading buyer...</p>;
  if (error) return <p className="text-center mt-6 text-red-600">{error}</p>;
  if (!buyer) return <p className="text-center mt-6">Buyer not found.</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Buyer Details</h1>
      <div className="space-y-2">
        <p><strong>Name:</strong> {buyer.fullName}</p>
        <p><strong>Email:</strong> {buyer.email || "-"}</p>
        <p><strong>Phone:</strong> {buyer.phone}</p>
        <p><strong>City:</strong> {buyer.city}</p>
        <p><strong>Property Type:</strong> {buyer.propertyType}</p>
        <p><strong>BHK:</strong> {buyer.bhk || "-"}</p>
        <p><strong>Purpose:</strong> {buyer.purpose}</p>
        <p><strong>Budget:</strong> {buyer.budgetMin ?? "-"} - {buyer.budgetMax ?? "-"}</p>
        <p><strong>Timeline:</strong> {buyer.timeline}</p>
        <p><strong>Source:</strong> {buyer.source}</p>
        <p><strong>Status:</strong> {buyer.status}</p>
        <p><strong>Notes:</strong> {buyer.notes || "-"}</p>
        <p><strong>Tags:</strong> {buyer.tags?.join(", ") || "-"}</p>
        <p><strong>Owner:</strong> {buyer.owner?.name || "-"} ({buyer.owner?.email || "-"})</p>
        <p><strong>Updated At:</strong> {format(new Date(buyer.updatedAt), "dd MMM yyyy, hh:mm a")}</p>
      </div>
      <div className="mt-4 flex gap-3">
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={() => navigate(`/buyers/${id}/edit`)}
        >
          Edit Buyer
        </button>
        <button
          className="bg-gray-300 px-4 py-2 rounded"
          onClick={() => navigate("/buyers")}
        >
          Back to List
        </button>
      </div>
    </div>
  );
}
