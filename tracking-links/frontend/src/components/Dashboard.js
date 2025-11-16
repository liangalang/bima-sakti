import React, { useState } from 'react';

function Dashboard({ links, loading, onCreateLink, onSelectLink, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [originalUrl, setOriginalUrl] = useState('');
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!originalUrl) return;

    try {
      setCreating(true);
      await onCreateLink(originalUrl, title || 'Untitled Link');
      setOriginalUrl('');
      setTitle('');
      setShowForm(false);
    } catch (error) {
      alert('Failed to create link');
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = (trackingUrl, linkId) => {
    navigator.clipboard.writeText(trackingUrl);
    setCopiedId(linkId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Link Tracker</h1>
        <p className="text-gray-600">Create tracking links and monitor visitor locations</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            + Create New Tracking Link
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination URL *
              </label>
              <input
                type="url"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://example.com"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Link Title (Optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Campaign Link"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={creating}
                className="flex-1 py-3 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setOriginalUrl('');
                  setTitle('');
                }}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Your Tracking Links</h2>
          <button
            onClick={onRefresh}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg font-medium transition-all duration-200"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading links...</p>
          </div>
        ) : links.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">🔗</div>
            <p className="text-gray-600 text-lg">No tracking links yet</p>
            <p className="text-gray-500 mt-2">Create your first link to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {links.map((link) => {
              const trackingUrl = `http://localhost:5000/t/${link.shortId}`;
              return (
                <div
                  key={link.id}
                  className="p-6 hover:bg-gray-50 transition-colors duration-150"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-800 mb-1">
                        {link.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2 truncate">
                        → {link.originalUrl}
                      </p>
                      <div className="flex items-center gap-3 mb-3">
                        <code className="px-3 py-1 bg-gray-100 text-blue-600 rounded-lg text-sm font-mono">
                          {trackingUrl}
                        </code>
                        <button
                          onClick={() => copyToClipboard(trackingUrl, link.id)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
                        >
                          {copiedId === link.id ? '✓ Copied!' : 'Copy'}
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <span className="font-semibold text-blue-600 text-lg">
                            {link.visitCount}
                          </span>
                          <span>clicks</span>
                        </span>
                        <span>•</span>
                        <span>
                          Created {new Date(link.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onSelectLink(link.id)}
                      className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
