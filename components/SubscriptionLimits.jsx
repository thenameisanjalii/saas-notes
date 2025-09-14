"use client";

import { useState } from "react";
import { tenantAPI } from "../services/api";

export default function SubscriptionLimits({
  tenant,
  currentNoteCount,
  userRole,
}) {
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState("");

  const plans = {
    FREE: {
      name: "Free",
      noteLimit: 3,
      price: "$0",
      features: ["Up to 3 notes", "Basic support"],
    },
    PRO: {
      name: "Pro",
      noteLimit: "Unlimited",
      price: "$9.99/month",
      features: ["Unlimited notes", "Priority support", "Advanced features"],
    },
  };

  const currentPlan = plans[tenant?.plan] || plans.FREE;
  const isNearLimit = tenant?.plan === "FREE" && currentNoteCount >= 2;
  const isAtLimit = tenant?.plan === "FREE" && currentNoteCount >= 3;

  // Admins should not see any subscription limits or upgrade prompts
  if (userRole === "ADMIN") {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-blue-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Admin Access</h3>
            <p className="text-sm text-blue-700">
              As an admin, you have unlimited notes and access to all features.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleUpgrade = async () => {
    if (!tenant?.slug) return;

    setUpgrading(true);
    setError("");

    try {
      await tenantAPI.upgradePlan(tenant.slug);
      // In a real app, you'd handle payment processing here
      alert("Upgrade successful! Please refresh the page.");
    } catch (err) {
      setError(err.response?.data?.error || "Upgrade failed");
    } finally {
      setUpgrading(false);
    }
  };

  if (tenant?.plan === "PRO") {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-green-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">
              Pro Plan Active
            </h3>
            <p className="text-sm text-green-700">
              You have unlimited notes and access to all features.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`border rounded-lg p-4 ${
        isAtLimit
          ? "bg-red-50 border-red-200"
          : isNearLimit
          ? "bg-yellow-50 border-yellow-200"
          : "bg-blue-50 border-blue-200"
      }`}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3
            className={`text-sm font-medium ${
              isAtLimit
                ? "text-red-800"
                : isNearLimit
                ? "text-yellow-800"
                : "text-blue-800"
            }`}
          >
            {isAtLimit
              ? "Note Limit Reached"
              : isNearLimit
              ? "Approaching Note Limit"
              : "Current Plan: Free"}
          </h3>

          <div className="mt-2">
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    isAtLimit
                      ? "bg-red-500"
                      : isNearLimit
                      ? "bg-yellow-500"
                      : "bg-blue-500"
                  }`}
                  style={{
                    width: `${Math.min((currentNoteCount / 3) * 100, 100)}%`,
                  }}
                />
              </div>
              <span className="text-xs text-gray-600">
                {currentNoteCount}/3 notes
              </span>
            </div>
          </div>

          {isAtLimit && (
            <p className="text-sm text-red-700 mt-2">
              You've reached your note limit. Upgrade to Pro to create unlimited
              notes.
            </p>
          )}

          {isNearLimit && !isAtLimit && (
            <p className="text-sm text-yellow-700 mt-2">
              You're close to your note limit. Consider upgrading to Pro for
              unlimited notes.
            </p>
          )}
        </div>

        {/* Show upgrade button only for MEMBER users on FREE plan */}
        {userRole === "MEMBER" && tenant?.plan === "FREE" && (
          <button
            onClick={handleUpgrade}
            disabled={upgrading}
            className={`ml-4 px-4 py-2 rounded-md text-sm font-medium transition duration-200 ${
              upgrading
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : isAtLimit
                ? "bg-red-600 hover:bg-red-700 text-white"
                : isNearLimit
                ? "bg-yellow-600 hover:bg-yellow-700 text-white"
                : "bg-primary-600 hover:bg-primary-700 text-white"
            }`}
          >
            {upgrading ? "Upgrading..." : "Upgrade to Pro"}
          </button>
        )}
      </div>

      {error && <div className="mt-3 text-sm text-red-600">{error}</div>}

      {/* Plan Comparison */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-md p-3 border">
          <h4 className="font-medium text-gray-900">Free Plan</h4>
          <p className="text-sm text-gray-600">$0/month</p>
          <ul className="mt-2 text-xs text-gray-500 space-y-1">
            {plans.FREE.features.map((feature, index) => (
              <li key={index}>• {feature}</li>
            ))}
          </ul>
        </div>

        <div className="bg-primary-50 rounded-md p-3 border border-primary-200">
          <h4 className="font-medium text-primary-900">Pro Plan</h4>
          <p className="text-sm text-primary-700">$9.99/month</p>
          <ul className="mt-2 text-xs text-primary-600 space-y-1">
            {plans.PRO.features.map((feature, index) => (
              <li key={index}>• {feature}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
