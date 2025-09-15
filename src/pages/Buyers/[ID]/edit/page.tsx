"use client";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useParams } from "react-router-dom";

const buyerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().min(10),
  city: z.enum(["Chandigarh","Mohali","Zirakpur","Panchkula","Other"]),
  propertyType: z.enum(["Apartment","Villa","Plot","Office","Retail"]),
  bhk: z.enum(["1","2","3","4","Studio"]).optional(),
  purpose: z.enum(["Buy","Rent"]),
  budgetMin: z.number().optional(),
  budgetMax: z.number().optional(),
  timeline: z.enum(["0-3m","3-6m",">6m","Exploring"]),
  source: z.enum(["Website","Referral","Walk-in","Call","Other"]),
  status: z.enum(["New","Qualified","Contacted","Visited","Negotiation","Converted","Dropped"]),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
});

export default function BuyerEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, reset } = useForm({ resolver: zodResolver(buyerSchema) });

  useEffect(() => {
    async function fetchBuyer() {
      const res = await fetch(`/api/buyers/${id}`);
      const data = await res.json();
      if (data.buyer) reset(data.buyer);
    }
    fetchBuyer();
  }, [id, reset]);

  const onSubmit = async (data: any) => {
    const res = await fetch(`/api/buyers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) navigate("/buyers");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto p-6 space-y-3">
      <h1 className="text-2xl font-bold mb-4">Edit Buyer</h1>
      <input {...register("fullName")} placeholder="Full Name" className="w-full border p-2 rounded"/>
      <input {...register("email")} placeholder="Email" className="w-full border p-2 rounded"/>
      <input {...register("phone")} placeholder="Phone" className="w-full border p-2 rounded"/>
      <select {...register("city")} className="w-full border p-2 rounded">
        <option>Chandigarh</option>
        <option>Mohali</option>
        <option>Zirakpur</option>
        <option>Panchkula</option>
        <option>Other</option>
      </select>
      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save Changes</button>
    </form>
  );
}
