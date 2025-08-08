// src/components/CustomerOrderForm.js
"use client"; // This directive makes the component a Client Component

import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db, appId, auth } from '../lib/firebase'; // Import Firebase instances - FIXED PATH

export default function CustomerOrderForm() {
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [product, setProduct] = useState('T-Shirt');
  const [size, setSize] = useState('M');
  const [color, setColor] = useState('Black');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [modal, setModal] = useState(null); // For local modal within the form

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ordersCollectionRef = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
      await addDoc(ordersCollectionRef, {
        customerName,
        customerAddress,
        customerPhone,
        product,
        size,
        color,
        quantity: Number(quantity),
        status: 'Pending',
        timestamp: new Date(),
        userId: auth.currentUser?.uid || 'anonymous', // Use current user ID
      });
      setModal({ message: 'Order placed successfully!', onClose: () => setModal(null) });
      // Reset form
      setCustomerName('');
      setCustomerAddress('');
      setCustomerPhone('');
      setProduct('T-Shirt');
      setSize('M');
      setColor('Black');
      setQuantity(1);
    } catch (error) {
      console.error("Error adding document: ", error);
      setModal({ message: `Failed to place order: ${error.message}`, onClose: () => setModal(null) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl transform transition-all duration-500 hover:scale-[1.01] border border-off-white font-inter">
      {modal && <Modal message={modal.message} onClose={modal.onClose} showConfirmButton={modal.showConfirmButton} onConfirm={modal.onConfirm} />}
      <h2 className="text-3xl font-poppins font-bold text-primary-black text-center mb-8">Complete Your Order</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="customer-name" className="block text-dark-gray text-sm font-semibold mb-2">
            Your Name:
          </label>
          <input
            type="text"
            id="customer-name"
            className="shadow-sm appearance-none border border-gray-300 rounded-lg w-full py-3 px-4 text-dark-gray leading-tight focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition duration-200"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="customer-address" className="block text-dark-gray text-sm font-semibold mb-2">
            Shipping Address:
          </label>
          <textarea
            id="customer-address"
            rows="3"
            className="shadow-sm appearance-none border border-gray-300 rounded-lg w-full py-3 px-4 text-dark-gray leading-tight focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition duration-200 resize-y"
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            required
          ></textarea>
        </div>
        <div>
          <label htmlFor="customer-phone" className="block text-dark-gray text-sm font-semibold mb-2">
            Phone Number:
          </label>
          <input
            type="tel"
            id="customer-phone"
            className="shadow-sm appearance-none border border-gray-300 rounded-lg w-full py-3 px-4 text-dark-gray leading-tight focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition duration-200"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="product" className="block text-dark-gray text-sm font-semibold mb-2">
              Product:
            </label>
            <select
              id="product"
              className="shadow-sm border border-gray-300 rounded-lg w-full py-3 px-4 text-dark-gray leading-tight focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition duration-200"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
            >
              <option value="T-Shirt">T-Shirt (Unisex)</option>
              <option value="Hoodie">Hoodie</option>
              <option value="Jeans">Jeans</option>
              {/* Add more products as needed */}
            </select>
          </div>

          <div>
            <label htmlFor="size" className="block text-dark-gray text-sm font-semibold mb-2">
              Size:
            </label>
            <select
              id="size"
              className="shadow-sm border border-gray-300 rounded-lg w-full py-3 px-4 text-dark-gray leading-tight focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition duration-200"
              value={size}
              onChange={(e) => setSize(e.target.value)}
            >
              <option value="XS">XS</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="XXL">XXL</option>
            </select>
          </div>

          <div>
            <label htmlFor="color" className="block text-dark-gray text-sm font-semibold mb-2">
              Color:
            </label>
            <select
              id="color"
              className="shadow-sm border border-gray-300 rounded-lg w-full py-3 px-4 text-dark-gray leading-tight focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition duration-200"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            >
              <option value="Black">Black</option>
              <option value="White">White</option>
              <option value="Navy Blue">Navy Blue</option>
              <option value="Heather Grey">Heather Grey</option>
              <option value="Red">Red</option>
              <option value="Green">Green</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="quantity" className="block text-dark-gray text-sm font-semibold mb-2">
            Quantity:
          </label>
          <input
            type="number"
            id="quantity"
            min="1"
            className="shadow-sm appearance-none border border-gray-300 rounded-lg w-full py-3 px-4 text-dark-gray leading-tight focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition duration-200"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-accent-red hover:bg-accent-red-darker text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-red focus:ring-opacity-75 transition duration-300 ease-in-out transform hover:-translate-y-1 shadow-lg"
          disabled={submitting}
        >
          {submitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}

// Re-using Modal component from page.js for local use
const Modal = ({ message, onClose, onConfirm, showConfirmButton = false }) => {
  return (
    <div className="fixed inset-0 bg-primary-black bg-opacity-70 flex items-center justify-center z-50 p-4 font-inter">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full text-center border border-light-purple">
        <p className="text-lg font-semibold mb-4 text-dark-gray">{message}</p>
        <div className="flex justify-center space-x-4">
          {showConfirmButton && (
            <button
              onClick={onConfirm}
              className="px-6 py-2 bg-accent-red text-white rounded-lg hover:bg-accent-red-darker focus:outline-none focus:ring-2 focus:ring-accent-red focus:ring-opacity-50 transition duration-200 ease-in-out"
            >
              Confirm
            </button>
          )}
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-300 text-dark-gray rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 transition duration-200 ease-in-out"
          >
            {showConfirmButton ? 'Cancel' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
