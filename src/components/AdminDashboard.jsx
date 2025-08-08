"use client";

import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, query } from 'firebase/firestore';
import { db, appId } from '../lib/firebase';

// Utility function to format Firestore timestamp
const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = timestamp.toDate();
  return date.toLocaleString();
};

// Modal Component
const Modal = ({ message, onClose, onConfirm, showConfirmButton = false }) => {
  return (
    <div className="fixed inset-0 bg-primary-black bg-opacity-80 flex items-center justify-center z-50 p-4 font-inter animate-fade-in-down">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center border-2 border-light-purple transform transition-all duration-300 scale-95 hover:scale-100">
        <p className="text-xl font-bold text-dark-gray mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          {showConfirmButton && (
            <button
              onClick={onConfirm}
              className="px-6 py-3 bg-accent-red text-white rounded-full hover:bg-accent-red-darker focus:outline-none focus:ring-4 focus:ring-accent-red focus:ring-opacity-50 transition-all duration-300 transform hover:-translate-y-1"
            >
              Confirm
            </button>
          )}
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 text-dark-gray rounded-full hover:bg-gray-300 focus:outline-none focus:ring-4 focus:ring-gray-400 focus:ring-opacity-50 transition-all duration-300 transform hover:-translate-y-1"
          >
            {showConfirmButton ? 'Cancel' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    if (!db) return;

    setLoadingOrders(true);
    const ordersCollectionRef = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
    const q = query(ordersCollectionRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      fetchedOrders.sort((a, b) => (b.timestamp?.toDate() || 0) - (a.timestamp?.toDate() || 0));
      setOrders(fetchedOrders);
      setLoadingOrders(false);
    }, (error) => {
      console.error("Error fetching orders: ", error);
      setModal({ message: `Failed to load orders: ${error.message}`, onClose: () => setModal(null) });
      setLoadingOrders(false);
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setModal({
      message: `Change order ${orderId.substring(0, 8)}... status to "${newStatus}"?`,
      showConfirmButton: true,
      onConfirm: async () => {
        try {
          const orderDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'orders', orderId);
          await updateDoc(orderDocRef, { status: newStatus });
          setModal({ message: 'Order status updated!', onClose: () => setModal(null) });
        } catch (error) {
          console.error("Error updating document: ", error);
          setModal({ message: `Failed to update status: ${error.message}`, onClose: () => setModal(null) });
        }
      },
      onClose: () => setModal(null),
    });
  };

  if (loadingOrders) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] w-full bg-off-white">
        <div className="text-2xl font-poppins font-bold text-dark-gray animate-pulse">Loading Orders...</div>
      </div>
    );
  }

  return (
    <div className="bg-off-white p-6 md:p-8 min-h-[50vh]">
      {modal && <Modal message={modal.message} onClose={modal.onClose} onConfirm={modal.onConfirm} showConfirmButton={modal.showConfirmButton} />}
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-poppins font-bold text-primary-black text-center mb-8 animate-fade-in-up">Order Management</h2>
        {orders.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-lg text-center border border-off-white">
            <p className="text-xl font-semibold text-dark-gray">No orders found.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto rounded-2xl shadow-lg bg-white border border-off-white">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-primary-black text-white">
                  <tr>
                    {['Order ID', 'Customer', 'Details', 'Quantity', 'Status', 'Order Date', 'Actions'].map((header, index) => (
                      <th
                        key={index}
                        className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-all duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-dark-gray">
                        {order.id.substring(0, 8)}...
                      </td>
                      <td className="px-6 py-4 text-sm text-dark-gray">
                        <p className="font-semibold">{order.customerName}</p>
                        <p className="text-xs text-gray-500">{order.customerPhone}</p>
                        <p className="text-xs text-gray-500">{order.customerAddress}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-dark-gray">
                        <p className="font-semibold">{order.product}</p>
                        <p className="text-xs text-gray-500">Size: {order.size}</p>
                        <p className="text-xs text-gray-500">Color: {order.color}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-dark-gray">
                        {order.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            order.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'Shipped' ? 'bg-indigo-100 text-indigo-800' :
                            order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatTimestamp(order.timestamp)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red focus:ring-opacity-50 transition-all duration-200"
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile Card View */}
            <div className="md:hidden space-y-6">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-6 rounded-2xl shadow-lg border border-off-white transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-dark-gray">Order ID</p>
                      <p className="text-sm text-gray-500">{order.id.substring(0, 8)}...</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark-gray">Customer</p>
                      <p className="font-semibold">{order.customerName}</p>
                      <p className="text-xs text-gray-500">{order.customerPhone}</p>
                      <p className="text-xs text-gray-500">{order.customerAddress}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark-gray">Details</p>
                      <p className="font-semibold">{order.product}</p>
                      <p className="text-xs text-gray-500">Size: {order.size}</p>
                      <p className="text-xs text-gray-500">Color: {order.color}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark-gray">Quantity</p>
                      <p className="text-sm text-gray-500">{order.quantity}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark-gray">Status</p>
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'Shipped' ? 'bg-indigo-100 text-indigo-800' :
                          order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark-gray">Order Date</p>
                      <p className="text-sm text-gray-500">{formatTimestamp(order.timestamp)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark-gray">Actions</p>
                      <select
                        className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red focus:ring-opacity-50 transition-all duration-200"
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      >
                        {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}