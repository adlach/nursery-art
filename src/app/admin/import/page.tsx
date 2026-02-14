"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminImportPage() {
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(6);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim(), count }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(`Successfully imported ${data.imported} artworks.`);
      } else {
        setResult(`Error: ${data.error}`);
      }
    } catch {
      setResult("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-page py-10">
      <div className="flex items-center gap-4">
        <Link href="/admin" className="text-sm text-gray-400 hover:text-gray-600">
          &larr; Back to Admin
        </Link>
      </div>
      <h1 className="mt-4 section-heading">Import Artwork</h1>
      <p className="mt-2 text-gray-500">
        Search Openverse for CC0/Public Domain artwork. Images will be downloaded, optimized,
        and added to the catalog with default pricing.
      </p>

      <form onSubmit={handleImport} className="mt-8 max-w-lg space-y-4">
        <div>
          <label htmlFor="query" className="block text-sm font-medium text-gray-700">
            Search Query
          </label>
          <input
            id="query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. "baby animal watercolor"'
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-sage focus:outline-none focus:ring-1 focus:ring-sage"
            required
          />
        </div>

        <div>
          <label htmlFor="count" className="block text-sm font-medium text-gray-700">
            Max Results
          </label>
          <input
            id="count"
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(parseInt(e.target.value, 10) || 6)}
            className="mt-1 block w-32 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-sage focus:outline-none focus:ring-1 focus:ring-sage"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
          {loading ? "Importing..." : "Import from Openverse"}
        </button>
      </form>

      {result && (
        <div
          className={`mt-6 max-w-lg rounded-lg p-4 text-sm ${
            result.startsWith("Error") || result.startsWith("Failed")
              ? "bg-red-50 text-red-700"
              : "bg-green-50 text-green-700"
          }`}
        >
          {result}
        </div>
      )}

      <div className="mt-10 max-w-lg rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
        <strong>CLI alternative:</strong> You can also import from the command line:
        <pre className="mt-2 overflow-x-auto rounded bg-gray-100 p-2 text-xs">
          npm run import:openverse -- &quot;baby animal watercolor&quot; 12
        </pre>
      </div>
    </div>
  );
}
