/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect } from "react";
import { X, Sparkles, ShieldCheck, CloudIcon, Zap } from "lucide-react";

export default function WelcomeCard() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has seen this before
    const hasSeenInfo = localStorage.getItem("hasSeenProjectInfo");
    if (!hasSeenInfo) {
      setIsVisible(true);
    }
  }, []);

  const closeCard = () => {
    setIsVisible(false);
    localStorage.setItem("hasSeenProjectInfo", "true");
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-[500px] bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
        {/* Close Button */}
        <button
          onClick={closeCard}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        {/* Header */}
        <div className="p-8 pb-4">
          <h2 className="text-2xl font-bold text-gray-900">Project Overview</h2>
          <p className="text-gray-500 text-sm mt-1">
            Quick guide to the tech stack & features.
          </p>
        </div>

        {/* Features List */}
        <div className="p-8 pt-0 space-y-6">
          <div className="flex gap-4">
            <div className="mt-1 p-2 bg-purple-100 rounded-lg">
              <Sparkles className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">
                AI Design Critique
              </h4>
              <p className="text-sm text-gray-500">
                Llama 4 Scout analyzes visual hierarchy & UI via Groq API.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="mt-1 p-2 bg-blue-100 rounded-lg">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">
                Real-time Pipeline
              </h4>
              <p className="text-sm text-gray-500">
                Socket.IO rooms push AI results instantly without page
                refreshes.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="mt-1 p-2 bg-green-100 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">Secure Backend</h4>
              <p className="text-sm text-gray-500">
                JWT Authentication with HttpOnly cookies for session safety.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="mt-1 p-2 bg-orange-100 rounded-lg">
              <CloudIcon className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">
                Cloudinary & Multer
              </h4>
              <p className="text-sm text-gray-500">
                Optimized image processing via memory buffers and CDN storage.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={closeCard}
            className="px-6 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
}
