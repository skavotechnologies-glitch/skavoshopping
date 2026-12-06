import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import AnnouncementBar from './AnnouncementBar';
import Footer from './Footer';
import ToastContainer from '../common/ToastContainer';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}
