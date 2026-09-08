import React from 'react';
import { Outlet } from 'react-router-dom';
import { MobileTopHeader } from './MobileTopHeader';
import { DesktopSidebar } from './DesktopSidebar';
import { LocationBottomSheet } from './LocationBottomSheet';

export const AppLayout = () => {
  return (
    <div className="app-viewport">
      {/* Desktop Persistent Sidebar */}
      <DesktopSidebar />

      {/* Main Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile Sticky Header */}
        <MobileTopHeader />

        {/* Dynamic Route Content */}
        <main className="app-content">
          <Outlet />
        </main>

        {/* Location Selection Bottom Sheet Modal */}
        <LocationBottomSheet />
      </div>
    </div>
  );
};
