// src/pages/BuyerCreatePage.tsx
"use client"; // important for Next.js App Router

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

// Backend schema
const buyerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().min(10).max(15),
  city: z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]),
  propertyType: z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]),
  bhk: z.enum(["1", "2", "3", "4", "Studio"]).optional(),
  purpose: z.enum(["Buy", "Rent"]),
  budgetMin: z.number().optional(),
  budgetMax: z.number().optional(),
  timeline: z.enum(["0-3m", "3-6m", ">6m", "Exploring"]),
  source: z.enum(["Website", "Referral", "Walk-in", "Call", "Other"]),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
});

type BuyerFormData = z.infer<typeof buyerSchema>;

export default function BuyerCreatePage() {
  const router = useRouter();

  const { control, register, handleSubmit, watch, formState: { errors } } = useForm<BuyerFormData>({
    resolver: zodResolver(buyerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      city: "Chandigarh",
      propertyType: "Apartment",
      bhk: undefined,
      purpose: "Buy",
      budgetMin: undefined,
      budgetMax: undefined,
      timeline: "0-3m",
      source: "Website",
      notes: "",
      tags: [],
    },
  });

  const propertyType = watch("propertyType");

  const onSubmit = async (data: BuyerFormData) => {
    try {
      const res = await fetch("/api/buyers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.error || "Failed to create buyer");
      }

      alert("Buyer created successfully!");
      router.push("/buyers");
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Create New Buyer</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <div>
          <label>Full Name</label>
          <input {...register("fullName")} className="border p-2 w-full rounded" />
          {errors.fullName && <p className="text-red-500">{errors.fullName.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label>Email</label>
          <input {...register("email")} className="border p-2 w-full rounded" />
          {errors.email && <p className="text-red-500">{errors.email.message}</p>}
        </div>

        {/* Phone */}
        <div>
          <label>Phone</label>
          <input {...register("phone")} className="border p-2 w-full rounded" />
          {errors.phone && <p className="text-red-500">{errors.phone.message}</p>}
        </div>

        {/* City */}
        <div>
          <label>City</label>
          <select {...register("city")} className="border p-2 w-full">
            <option value="Chandigarh">Chandigarh</option>
            <option value="Mohali">Mohali</option>
            <option value="Zirakpur">Zirakpur</option>
            <option value="Panchkula">Panchkula</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Property Type */}
        <div>
          <label>Property Type</label>
          <select {...register("propertyType")} className="border p-2 w-full">
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
            <option value="Plot">Plot</option>
            <option value="Office">Office</option>
            <option value="Retail">Retail</option>
          </select>
        </div>

        {/* BHK (optional) */}
        {(propertyType === "Apartment" || propertyType === "Villa") && (
          <div>
            <label>BHK</label>
            <select {...register("bhk")} className="border p-2 w-full">
              <option value="">Select</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="Studio">Studio</option>
            </select>
          </div>
        )}

        {/* Purpose */}
        <div>
          <label>Purpose</label>
          <select {...register("purpose")} className="border p-2 w-full">
            <option value="Buy">Buy</option>
            <option value="Rent">Rent</option>
          </select>
        </div>

        {/* Budget */}
        <div className="flex space-x-2">
          <div>
            <label>Budget Min</label>
            <input type="number" {...register("budgetMin", { valueAsNumber: true })} className="border p-2 w-full rounded" />
          </div>
          <div>
            <label>Budget Max</label>
            <input type="number" {...register("budgetMax", { valueAsNumber: true })} className="border p-2 w-full rounded" />
          </div>
        </div>

        {/* Timeline */}
        <div>
          <label>Timeline</label>
          <select {...register("timeline")} className="border p-2 w-full">
            <option value="0-3m">0-3m</option>
            <option value="3-6m">3-6m</option>
            <option value=">6m">&gt;6m</option>
            <option value="Exploring">Exploring</option>
          </select>
        </div>

        {/* Source */}
        <div>
          <label>Source</label>
          <select {...register("source")} className="border p-2 w-full">
            <option value="Website">Website</option>
            <option value="Referral">Referral</option>
            <option value="Walk-in">Walk-in</option>
            <option value="Call">Call</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label>Notes</label>
          <textarea {...register("notes")} className="border p-2 w-full rounded" />
        </div>

        {/* Tags */}
        <div>
          <label>Tags (comma separated)</label>
          <Controller
            control={control}
            name="tags"
            render={({ field }) => (
              <input
                type="text"
                value={(field.value ?? []).join(",")}
                onChange={(e) => field.onChange(e.target.value.split(",").map((t) => t.trim()).filter(Boolean))}
                className="border p-2 w-full rounded"
              />
            )}
          />
        </div>

        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">
          Create Buyer
        </button>
      </form>
    </div>
  );
}
