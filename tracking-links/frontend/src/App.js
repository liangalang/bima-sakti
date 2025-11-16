import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import LinkDetails from './components/LinkDetails';

const API_URL = 'http://localhost:5000';

function App() {
  const [links, setLinks] = useState([]);
  const [selectedLinkId, setSelectedLinkId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/links`);
      setLinks(response.data);
    } catch (error) {
      console.error('Error fetching links:', error);
    } finally {
      setLoading(false);
    }
  };

  const createLink = async (originalUrl, title) => {
    try {
      const response = await axios.post(`${API_URL}/api/links`, {
        originalUrl,
        title
      });
      await fetchLinks();
      return response.data;
    } catch (error) {
      console.error('Error creating link:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {selectedLinkId ? (
        <LinkDetails
          linkId={selectedLinkId}
          onBack={() => setSelectedLinkId(null)}
          apiUrl={API_URL}
        />
      ) : (
        <Dashboard
          links={links}
          loading={loading}
          onCreateLink={createLink}
          onSelectLink={setSelectedLinkId}
          onRefresh={fetchLinks}
        />
      )}
    </div>
  );
}

export default App;
