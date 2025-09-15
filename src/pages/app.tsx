"use client";
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import SignupPage from "./signup/page";
import SigninPage from "./signin/page";
import BuyerListPage from "../pages/Buyers/page";
import BuyerCreatePage from "../pages/Buyers/BuyerCreatePage/BuyerCreatePage";
import BuyerDetailPage from "../pages/Buyers/BuyerDetailsPage/BuyerDetailPage";
import BuyerEditPage from "../pages/Buyers/[ID]/edit/page";

export default function MyApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SignupPage />} />
        <Route path="/signin" element={<SigninPage />} />
        <Route path="/buyers" element={<BuyerListPage />} />
        <Route path="/buyers/new" element={<BuyerCreatePage />} />
        <Route path="/buyers/:id/edit" element={<BuyerEditPage />} />
        <Route path="/buyers/:id" element={<BuyerDetailPage />} />

      </Routes>
    </BrowserRouter>
  );
}
