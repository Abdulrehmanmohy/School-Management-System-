import React, { useState } from 'react';
import { ArrowRight, Bus, MessageCircle, Phone, Plus, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { toTelUrl, toWhatsAppUrl } from '../data/seedData';
import type { BusRoute } from '../types';

export function TransportScreen() {
  const { routes, students, metrics, getRouteStudentCount, addRoute, showToast } = useSchool();
  const [selectedRoute, setSelectedRoute] = useState<BusRoute | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [vehicleLabel, setVehicleLabel] = useState('');
  const [routeTitle, setRouteTitle] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleLabel.trim() || !routeTitle.trim() || !driverName.trim()) {
      showToast('Please enter vehicle label, route path, and driver name.', 'warning');
      return;
    }
    const created = addRoute({
      vehicleLabel,
      routeTitle,
      driverName,
      driverPhone: driverPhone.trim() || '0300-0000000',
    });
    showToast(`Added ${created.vehicleLabel} (${created.routeTitle}).`, 'success');
    setVehicleLabel('');
    setRouteTitle('');
    setDriverName('');
    setDriverPhone('');
    setAddModalOpen(false);
  };

  const assignedStudents = selectedRoute
    ? students.filter((s) => s.busRouteId === selectedRoute.id)
    : [];

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
      {/* Header with "Transport & Bus Routes" and "+ Add Route" Button */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Transport &amp; Bus Routes</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {routes.length} active school vehicles · {metrics.totalRouteStudents} students assigned across city routes
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-state-change ease-state-change shrink-0"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Add Route</span>
        </button>
      </section>

      {/* Grid of Elevated 3D-Style Route Cards (3 per row on desktop) */}
      <section aria-label="Bus routes" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
        {routes.map((route) => {
          const count = getRouteStudentCount(route.id);
          const driverWaMsg = `Assalam-o-Alaikum ${route.driverName}, quick update from the School Transport Desk regarding ${route.vehicleLabel} (${route.routeTitle}).`;
          return (
            <article
              key={route.id}
              className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_6px_16px_-4px_rgba(30,58,138,0.10),0_24px_48px_-12px_rgba(24,28,31,0.10)] border border-outline-variant/70 flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-primary-tint text-on-primary-container border border-primary-container font-label text-label-md">
                    <Bus className="w-4 h-4 text-primary" aria-hidden="true" />
                    {route.vehicleLabel}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-label text-label-md tabular-nums">
                    {count} Students
                  </span>
                </div>

                <h2 className="font-headline text-title-lg text-on-surface">{route.routeTitle}</h2>

                <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/70 flex items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-lg text-on-surface truncate">{route.driverName}</span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {route.driverPhone}
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <a
                      href={toTelUrl(route.driverPhone)}
                      onClick={() => showToast(`Calling ${route.driverName} (${route.driverPhone}).`, 'info')}
                      aria-label={`Call driver ${route.driverName}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary-tint text-primary hover:bg-primary-container transition-colors duration-state-change ease-state-change"
                    >
                      <Phone className="w-[18px] h-[18px]" aria-hidden="true" />
                    </a>
                    <a
                      href={toWhatsAppUrl(route.driverPhone, driverWaMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => showToast(`Opening WhatsApp chat with ${route.driverName}.`, 'success')}
                      aria-label={`WhatsApp driver ${route.driverName}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-paid-badge text-on-paid-badge hover:opacity-90 transition-opacity duration-state-change ease-state-change"
                    >
                      <MessageCircle className="w-[18px] h-[18px]" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              <footer className="pt-gutter-sm border-t border-outline-variant/70 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedRoute(route)}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-primary-hover transition-colors duration-state-change ease-state-change"
                >
                  <span>View Route Students</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </footer>
            </article>
          );
        })}
      </section>

      {/* Route Students Modal */}
      {selectedRoute && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="route-students-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-on-surface/40 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-card bg-surface border border-outline-variant shadow-[0_16px_48px_-8px_rgba(24,28,31,0.22)] p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between pb-gutter-sm border-b border-outline-variant">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-primary">{selectedRoute.vehicleLabel}</span>
                <h2 id="route-students-title" className="font-headline text-title-lg text-on-surface">
                  {selectedRoute.routeTitle}
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Driver: {selectedRoute.driverName} · {selectedRoute.driverPhone}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRoute(null)}
                aria-label="Close route students dialog"
                className="w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container flex items-center justify-center"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface-variant">
                Assigned Students ({getRouteStudentCount(selectedRoute.id)} total · showing synced records)
              </span>
              {assignedStudents.length === 0 ? (
                <div className="p-gutter-md rounded-lg bg-surface-container-low text-center font-body text-body-md text-on-surface-variant">
                  No new roster profiles assigned yet. Assign students from the New Admission panel.
                </div>
              ) : (
                <ul className="divide-y divide-outline-variant/70 border border-outline-variant rounded-lg overflow-hidden">
                  {assignedStudents.map((stu) => (
                    <li key={stu.id} className="px-gutter-md py-3 flex items-center justify-between gap-gutter-md bg-surface">
                      <div className="flex items-center gap-gutter-sm">
                        <div className="w-8 h-8 rounded-full bg-primary-tint text-primary flex items-center justify-center shrink-0">
                          <span className="font-label text-label-md">{stu.initials}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label text-label-lg text-on-surface">{stu.name}</span>
                          <span className="font-body text-body-sm text-on-surface-variant">
                            {stu.className} · {stu.rollNo}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {stu.phone}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-gutter-sm border-t border-outline-variant flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRoute(null)}
                className="px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Route Modal */}
      {addModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-route-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-on-surface/40 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-card bg-surface border border-outline-variant shadow-[0_16px_48px_-8px_rgba(24,28,31,0.22)] p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between pb-gutter-sm border-b border-outline-variant">
              <div>
                <h2 id="add-route-title" className="font-headline text-title-lg text-on-surface">
                  Add Bus Route
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Register a new vehicle and driver contact
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close Add Route dialog"
                className="w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container flex items-center justify-center"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddRoute} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Vehicle Label</span>
                <input
                  type="text"
                  value={vehicleLabel}
                  onChange={(e) => setVehicleLabel(e.target.value)}
                  placeholder="e.g. Van #07 - Hiace"
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Route Coverage</span>
                <input
                  type="text"
                  value={routeTitle}
                  onChange={(e) => setRouteTitle(e.target.value)}
                  placeholder="e.g. Valencia Town → Main Campus"
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Driver Name</span>
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="e.g. Aslam Khan"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Phone</span>
                  <input
                    type="tel"
                    value={driverPhone}
                    onChange={(e) => setDriverPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-gutter-md py-2 rounded-md border border-outline-variant text-on-surface-variant font-label text-label-md hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
                >
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
