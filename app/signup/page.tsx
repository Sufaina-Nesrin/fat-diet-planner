"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SingupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>();
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const checkAuth = async () => {
    try {
      const res = await fetch("/api/auth", {
        method: "GET",
        credentials: "include",
      });

      if (res.ok) {
        router.replace("/");
      }
    } catch (error) {}
  };

  useEffect(() => {
    checkAuth();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.log("data--", data);

        const errorMessage =
          data.message ||
          (Array.isArray(data.errors)
            ? data.errors.join(", ")
            : typeof data.errors === "object"
            ? Object.values(data.errors).flat().join(", ")
            : typeof data.errors === "string"
            ? data.errors
            : "Signup failed");

        setError(errorMessage);
        return;
      }

      router.replace("/login");
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  function Spinner() {
    return (
      <div className="flex items-center justify-center gap-2">
        <svg
          className="animate-spin h-5 w-5 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
        <span>Registering...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Create an Account
          </h1>
          <p className="text-sm text-gray-500 mt-1">Sign up to get started</p>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            label="Username"
            type="text"
            placeholder="Enter your username"
            name="username"
            onChange={handleChange}
          />

          <Input
            label="Email"
            type="email"
            placeholder="Enter your email"
            name="email"
            onChange={handleChange}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            name="password"
            onChange={handleChange}
          />

          <Input
            label="Confirm Password"
            type="password"
            placeholder="Confirm password"
            name="confirmPassword"
            onChange={handleChange}
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full flex items-center justify-center bg-indigo-600 
  hover:bg-indigo-700 text-white py-2.5 rounded-lg font-semibold transition
  ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            {loading ? <Spinner /> : "Sign Up"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-600">
          Already have an account?{" "}
          <button
            onClick={() => router.replace("/login")}
            className="text-indigo-600 font-medium hover:underline"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  type,
  placeholder,
  name,
  onChange,
}: {
  label: string;
  type: string;
  placeholder: string;
  name: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        name={name}
        onChange={onChange}
        className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      />
    </div>
  );
}
