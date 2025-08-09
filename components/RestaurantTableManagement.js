'use client'
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Phone, CheckCircle, XCircle, Plus, Edit2, Trash2, Coffee } from 'lucide-react';

const RestaurantTableManagement = () => {
  // Sample initial data
  const [tables] = useState([
    { id: 1, number: 1, seats: 2, x: 100, y: 100, status: 'available' },
    { id: 2, number: 2, seats: 4, x: 200, y: 100, status: 'occupied' },
    { id: 3, number: 3, seats: 6, x: 300, y: 100, status: 'reserved' },
    { id: 4, number: 4, seats: 2, x: 100, y: 200, status: 'available' },
    { id: 5, number: 5, seats: 4, x: 200, y: 200, status: 'available' },
    { id: 6, number: 6, seats: 8, x: 300, y: 200, status: 'occupied' },
    { id: 7, number: 7, seats: 4, x: 100, y: 300, status: 'available' },
    { id: 8, number: 8, seats: 6, x: 200, y: 300, status: 'reserved' },
  ]);

  const [reservations, setReservations] = useState([
    {
      id: 1,
      tableId: 3,
      guestName: 'John Smith',
      phone: '555-0123',
      partySize: 4,
      date: '2025-08-09',
      time: '19:00',
      specialRequests: 'Window seat preferred',
      status: 'confirmed'
    },
    {
      id: 2,
      tableId: 8,
      guestName: 'Sarah Johnson',
      phone: '555-0456',
      partySize: 6,
      date: '2025-08-09',
      time: '20:30',
      specialRequests: 'Birthday celebration',
      status: 'confirmed'
    }
  ]);

  const [tableStatuses, setTableStatuses] = useState({
    1: { status: 'available', seatedTime: null },
    2: { status: 'occupied', seatedTime: new Date(Date.now() - 45 * 60 * 1000) },
    3: { status: 'reserved', seatedTime: null },
    4: { status: 'available', seatedTime: null },
    5: { status: 'available', seatedTime: null },
    6: { status: 'occupied', seatedTime: new Date(Date.now() - 90 * 60 * 1000) },
    7: { status: 'available', seatedTime: null },
    8: { status: 'reserved', seatedTime: null },
  });

  const [activeTab, setActiveTab] = useState('floor-plan');
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [editingReservation, setEditingReservation] = useState(null);
  const [walkInModal, setWalkInModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  const [newReservation, setNewReservation] = useState({
    guestName: '',
    phone: '',
    partySize: '',
    date: '',
    time: '',
    specialRequests: '',
    tableId: null
  });

  // Real-time updates simulation
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time status updates
      setTableStatuses(prev => ({ ...prev }));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getTableStatusColor = (status) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'occupied': return 'bg-red-500';
      case 'reserved': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const handleTableClick = (table) => {
    setSelectedTable(table);
    if (tableStatuses[table.id].status === 'available') {
      setWalkInModal(true);
    }
  };

  const seatWalkIn = (tableId, partySize) => {
    setTableStatuses(prev => ({
      ...prev,
      [tableId]: { status: 'occupied', seatedTime: new Date() }
    }));
    setWalkInModal(false);
    setSelectedTable(null);
  };

  const clearTable = (tableId) => {
    setTableStatuses(prev => ({
      ...prev,
      [tableId]: { status: 'available', seatedTime: null }
    }));
  };

  const handleReservationSubmit = (e) => {
    e.preventDefault();
    if (editingReservation) {
      setReservations(prev => prev.map(res => 
        res.id === editingReservation.id ? { ...res, ...newReservation } : res
      ));
      if (newReservation.tableId) {
        setTableStatuses(prev => ({
          ...prev,
          [newReservation.tableId]: { ...prev[newReservation.tableId], status: 'reserved' }
        }));
      }
    } else {
      const reservation = {
        id: Date.now(),
        ...newReservation,
        partySize: parseInt(newReservation.partySize),
        status: 'confirmed'
      };
      setReservations(prev => [...prev, reservation]);
      if (newReservation.tableId) {
        setTableStatuses(prev => ({
          ...prev,
          [newReservation.tableId]: { ...prev[newReservation.tableId], status: 'reserved' }
        }));
      }
    }
    
    setShowReservationModal(false);
    setEditingReservation(null);
    setNewReservation({
      guestName: '',
      phone: '',
      partySize: '',
      date: '',
      time: '',
      specialRequests: '',
      tableId: null
    });
  };

  const deleteReservation = (id) => {
    const reservation = reservations.find(r => r.id === id);
    if (reservation && reservation.tableId) {
      setTableStatuses(prev => ({
        ...prev,
        [reservation.tableId]: { ...prev[reservation.tableId], status: 'available' }
      }));
    }
    setReservations(prev => prev.filter(res => res.id !== id));
  };

  const getDiningTime = (seatedTime) => {
    if (!seatedTime) return 0;
    return Math.floor((Date.now() - seatedTime.getTime()) / (1000 * 60));
  };

  // Analytics calculations
  const occupiedTables = Object.values(tableStatuses).filter(t => t.status === 'occupied').length;
  const availableTables = tables.filter(table => tableStatuses[table.id].status === 'available');
  const todaysReservations = reservations.filter(r => r.date === '2025-08-09');
  
  const analytics = {
    totalCovers: todaysReservations.reduce((sum, r) => sum + r.partySize, 0) + 
                Object.values(tableStatuses)
                  .filter(t => t.status === 'occupied')
                  .reduce((sum, t, index) => sum + (tables[index]?.seats || 2), 0),
    occupiedTables,
    averageDiningTime: Math.round(
      Object.values(tableStatuses)
        .filter(t => t.seatedTime)
        .reduce((acc, t) => acc + getDiningTime(t.seatedTime), 0) / 
      Object.values(tableStatuses).filter(t => t.seatedTime).length || 0
    ),
    reservationsToday: todaysReservations.length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Coffee className="w-8 h-8 text-orange-500" />
              Bella Vista Restaurant
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'floor-plan', label: 'Floor Plan', icon: Coffee },
              { id: 'reservations', label: 'Reservations', icon: Calendar },
              { id: 'analytics', label: 'Analytics', icon: Clock }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Floor Plan View */}
        {activeTab === 'floor-plan' && (
          <div className="space-y-6">
            {/* Status Legend */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="text-lg text-black font-medium mb-3">Table Status Legend</h3>
              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-sm text-black">Available ({availableTables.length})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-sm text-black">Occupied ({occupiedTables})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-sm text-black">Reserved ({Object.values(tableStatuses).filter(t => t.status === 'reserved').length})</span>
                </div>
              </div>
            </div>

            {/* Floor Plan */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-medium mb-4 text-black">Restaurant Floor Plan</h3>
              <div className="relative bg-gray-100 rounded-lg" style={{ height: '400px' }}>
                {tables.map(table => (
                  <div
                    key={table.id}
                    className={`absolute rounded-lg border-2 border-white shadow-md cursor-pointer transform hover:scale-105 transition-transform ${getTableStatusColor(tableStatuses[table.id].status)}`}
                    style={{
                      left: `${table.x}px`,
                      top: `${table.y}px`,
                      width: '80px',
                      height: '80px'
                    }}
                    onClick={() => handleTableClick(table)}
                  >
                    <div className="h-full flex flex-col items-center justify-center text-white text-xs font-medium">
                      <div>Table {table.number}</div>
                      <div>{table.seats} seats</div>
                      {tableStatuses[table.id].seatedTime && (
                        <div className="text-xs opacity-75">
                          {getDiningTime(tableStatuses[table.id].seatedTime)}m
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h4 className="font-medium text-gray-900 mb-2">Quick Seat Walk-in</h4>
                <p className="text-sm text-gray-600 mb-3">Click any available table to seat walk-in customers</p>
                <div className="text-sm text-green-600 font-medium">
                  {availableTables.length} tables available
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h4 className="font-medium text-gray-900 mb-2">Active Tables</h4>
                <div className="space-y-2">
                  {Object.entries(tableStatuses)
                    .filter(([_, status]) => status.status === 'occupied')
                    .map(([tableId, status]) => (
                      <div key={tableId} className="flex justify-between items-center text-sm">
                        <span className="text-black">Table {tableId}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">{getDiningTime(status.seatedTime)}m</span>
                          <button
                            onClick={() => clearTable(parseInt(tableId))}
                            className="text-red-600 hover:text-red-800"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h4 className="font-medium text-gray-900 mb-2">Today&apos;s Reservations</h4>
                <div className="space-y-2">
                  {todaysReservations
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .slice(0, 3)
                    .map(reservation => (
                      <div key={reservation.id} className="text-sm">
                        <div className="font-medium text-black">{reservation.time} - {reservation.guestName}</div>
                        <div className="text-gray-600">Table {reservation.tableId}, Party of {reservation.partySize}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reservations View */}
        {activeTab === 'reservations' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Reservations</h2>
              <button
                onClick={() => {
                  setEditingReservation(null);
                  setNewReservation({
                    guestName: '',
                    phone: '',
                    partySize: '',
                    date: '',
                    time: '',
                    specialRequests: '',
                    tableId: null
                  });
                  setShowReservationModal(true);
                }}
                className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-700"
              >
                <Plus className="w-4 h-4" />
                New Reservation
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guest
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Party Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Table
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reservations.map(reservation => (
                    <tr key={reservation.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{reservation.guestName}</div>
                          <div className="text-sm text-gray-500">{reservation.phone}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(`${reservation.date}T${reservation.time}`).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {reservation.partySize}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {reservation.tableId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {reservation.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingReservation(reservation);
                              setNewReservation({ ...reservation });
                              setShowReservationModal(true);
                            }}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteReservation(reservation.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Analytics View */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Today&apos;s Covers</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.totalCovers}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Occupied Tables</p>
                    <p className="text-2xl font-bold text-gray-900">{occupiedTables}/8</p>
                  </div>
                  <div className="p-3 bg-red-100 rounded-full">
                    <Coffee className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg. Dining Time</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.averageDiningTime}m</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <Clock className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Reservations</p>
                    <p className="text-2xl font-bold text-gray-900"> {Object.values(tableStatuses).filter(t => t.status === 'reserved').length}</p>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-full">
                    <Calendar className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg text-black font-medium mb-4">Peak Hours</h3>
                <div className="space-y-3">
                  {[
                    { time: '6:00 PM - 7:00 PM', covers: 12, percentage: 80 },
                    { time: '7:00 PM - 8:00 PM', covers: 18, percentage: 100 },
                    { time: '8:00 PM - 9:00 PM', covers: 15, percentage: 83 },
                    { time: '9:00 PM - 10:00 PM', covers: 8, percentage: 44 }
                  ].map((hour, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{hour.time}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-orange-600 h-2 rounded-full" 
                            style={{ width: `${hour.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-black font-medium">{hour.covers}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg text-black font-medium mb-4">Table Turnover</h3>
                <div className="space-y-3">
                  {tables.slice(0, 4).map(table => {
                    const status = tableStatuses[table.id];
                    const turnovers = Math.floor(Math.random() * 4) + 1;
                    return (
                      <div key={table.id} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Table {table.number}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-black font-medium">{turnovers} turns</span>
                          <div className={`w-3 h-3 rounded-full ${getTableStatusColor(status.status)}`}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reservation Modal */}
      {showReservationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-black mb-4">
              {editingReservation ? 'Edit Reservation' : 'New Reservation'}
            </h3>
            <form onSubmit={handleReservationSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Guest Name</label>
                <input
                  type="text"
                  required
                  value={newReservation.guestName}
                  onChange={(e) => setNewReservation(prev => ({ ...prev, guestName: e.target.value }))}
                  className="w-full p-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={newReservation.phone}
                  onChange={(e) => setNewReservation(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full p-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Party Size</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={newReservation.partySize}
                    onChange={(e) => setNewReservation(prev => ({ ...prev, partySize: e.target.value }))}
                    className="w-full p-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Table</label>
                  <select
                    required
                    value={newReservation.tableId || ''}
                    onChange={(e) => setNewReservation(prev => ({ ...prev, tableId: parseInt(e.target.value) }))}
                    className="w-full p-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="">Select Table</option>
                    {tables.map(table => (
                      <option key={table.id} className="text-black" value={table.id}>
                        Table {table.number} ({table.seats} seats)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newReservation.date}
                    onChange={(e) => setNewReservation(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full p-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={newReservation.time}
                    onChange={(e) => setNewReservation(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full p-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
                <textarea
                  value={newReservation.specialRequests}
                  onChange={(e) => setNewReservation(prev => ({ ...prev, specialRequests: e.target.value }))}
                  className="w-full p-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  rows="2"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-orange-600 text-white py-2 px-4 rounded-lg hover:bg-orange-700 flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  {editingReservation ? 'Update' : 'Create'} Reservation
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReservationModal(false);
                    setEditingReservation(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Walk-in Modal */}
      {walkInModal && selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-sm w-full p-6">
            <h3 className="text-lg font-medium mb-4 text-black">Seat Walk-in Customer</h3>
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                <p>Table {selectedTable.number} ({selectedTable.seats} seats)</p>
                <p className="mt-2">How many guests would you like to seat at this table?</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Party Size</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 text-black focus:ring-orange-500 focus:border-orange-500"
                  onChange={(e) => {
                    if (e.target.value) {
                      seatWalkIn(selectedTable.id, parseInt(e.target.value));
                    }
                  }}
                  defaultValue=""
                >
                  <option value="">Select party size</option>
                  {Array.from({length: selectedTable.seats}, (_, i) => i + 1).map(size => (
                    <option key={size} className="text-black" value={size}>{size} {size === 1 ? 'guest' : 'guests'}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setWalkInModal(false);
                    setSelectedTable(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Table Info Modal */}
      {selectedTable && !walkInModal && tableStatuses[selectedTable.id].status !== 'available' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-sm w-full p-6">
            <h3 className="text-lg text-black font-medium mb-4">Table {selectedTable.number} Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <span className={`text-sm font-medium ${
                  tableStatuses[selectedTable.id].status === 'occupied' ? 'text-red-600' : 
                  tableStatuses[selectedTable.id].status === 'reserved' ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {tableStatuses[selectedTable.id].status.charAt(0).toUpperCase() + tableStatuses[selectedTable.id].status.slice(1)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Seats:</span>
                <span className="text-sm text-black font-medium">{selectedTable.seats}</span>
              </div>

              {tableStatuses[selectedTable.id].seatedTime && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Dining Time:</span>
                  <span className="text-sm text-black font-medium">{getDiningTime(tableStatuses[selectedTable.id].seatedTime)} minutes</span>
                </div>
              )}

              {tableStatuses[selectedTable.id].status === 'reserved' && (
                <div className="bg-yellow-50 p-3 rounded-lg">
                  {(() => {
                    const reservation = reservations.find(r => r.tableId === selectedTable.id && r.date === '2025-08-09');
                    return reservation ? (
                      <div>
                        <p className="text-sm font-medium text-yellow-800">{reservation.guestName}</p>
                        <p className="text-sm text-yellow-600">{reservation.time} - Party of {reservation.partySize}</p>
                        <p className="text-sm text-yellow-600">{reservation.phone}</p>
                        {reservation.specialRequests && (
                          <p className="text-sm text-yellow-600 mt-1">{reservation.specialRequests}</p>
                        )}
                      </div>
                    ) : null;
                  })()}
                </div>
              )}
            </div>
            
            <div className="flex gap-3 pt-6">
              {tableStatuses[selectedTable.id].status === 'occupied' && (
                <button
                  onClick={() => {
                    clearTable(selectedTable.id);
                    setSelectedTable(null);
                  }}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700"
                >
                  Clear Table
                </button>
              )}
              <button
                onClick={() => setSelectedTable(null)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantTableManagement;