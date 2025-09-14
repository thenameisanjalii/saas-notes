"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { notesAPI, auth } from "../../services/api";
import NoteList from "../../components/NoteList";
import NoteForm from "../../components/NoteForm";
import SubscriptionLimits from "../../components/SubscriptionLimits";
import InviteUserForm from "../../components/InviteUserForm";

export default function DashboardPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [tenantInfo, setTenantInfo] = useState(null);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check authentication
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    const userData = auth.getUser();
    setUser(userData);

    if (userData) {
      fetchNotes(userData.tenant?.slug);
      setTenantInfo(userData.tenant);
    }
  }, [router]);

  const fetchNotes = async (tenantSlug) => {
    try {
      setLoading(true);
      let response;

      if (tenantSlug) {
        response = await notesAPI.getNotes(tenantSlug);
      } else {
        // Fallback to legacy API
        response = await notesAPI.getNotesLegacy();
      }

      setNotes(response.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (noteData) => {
    try {
      let response;

      if (user?.tenant?.slug) {
        response = await notesAPI.createNote(user.tenant.slug, noteData);
      } else {
        // Handle legacy creation or show error
        throw new Error("Tenant information not available");
      }

      setNotes([...notes, response.data]);
      setShowNoteForm(false);
    } catch (err) {
      if (
        err.response?.status === 403 &&
        err.response?.data?.error?.includes("limit")
      ) {
        // Handle subscription limit error
        setError(err.response.data.error);
      } else {
        setError(err.response?.data?.error || "Failed to create note");
      }
    }
  };

  const handleUpdateNote = async (noteId, noteData) => {
    try {
      await notesAPI.updateNote(noteId, noteData);
      const updatedNotes = notes.map((note) =>
        note.id === noteId ? { ...note, ...noteData } : note
      );
      setNotes(updatedNotes);
      setEditingNote(null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update note");
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await notesAPI.deleteNote(noteId);
      setNotes(notes.filter((note) => note.id !== noteId));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete note");
    }
  };

  const handleLogout = () => {
    try {
      auth.logout();
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Force redirect even if there's an error
      window.location.href = "/login";
    }
  };

  const handleInviteUser = async (inviteData) => {
    try {
      if (!user?.tenant?.slug) {
        setError("Tenant information not available");
        return;
      }

      const response = await fetch(
        `/api/tenants/${user.tenant.slug}/invite`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.getToken()}`,
          },
          body: JSON.stringify({
            email: inviteData.email,
            role: inviteData.role,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to invite user");
      }

      setShowInviteForm(false);
      alert(
        `User invited successfully! Email: ${result.user.email}, Temporary password: ${result.temporaryPassword}`
      );
    } catch (err) {
      setError(err.message || "Failed to invite user");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            {user && (
              <p className="text-gray-600">
                Welcome back, {user.email}
                {tenantInfo && (
                  <span className="ml-2 px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs">
                    {tenantInfo.name} ({tenantInfo.plan})
                  </span>
                )}
              </p>
            )}
          </div>
          <div className="flex space-x-3">
            {/* Show Invite User button only for admin users */}
            {user?.role === "ADMIN" && (
              <button
                onClick={() => setShowInviteForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition duration-200"
              >
                + Invite User
              </button>
            )}
            <button
              onClick={() => setShowNoteForm(true)}
              className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition duration-200"
            >
              Create Note
            </button>
            <button
              onClick={handleLogout}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
          {error}
          <button
            onClick={() => setError("")}
            className="ml-2 text-red-400 hover:text-red-600"
          >
            ×
          </button>
        </div>
      )}

      {/* Subscription Limits */}
      {tenantInfo && user && (
        <SubscriptionLimits
          tenant={tenantInfo}
          currentNoteCount={notes.length}
          userRole={user.role}
        />
      )}

      {/* Note Form Modal */}
      {(showNoteForm || editingNote) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <NoteForm
              note={editingNote}
              onSubmit={
                editingNote
                  ? (data) => handleUpdateNote(editingNote.id, data)
                  : handleCreateNote
              }
              onCancel={() => {
                setShowNoteForm(false);
                setEditingNote(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Notes List */}
      <div className="bg-white shadow rounded-lg">
        <NoteList
          notes={notes}
          onEdit={setEditingNote}
          onDelete={handleDeleteNote}
        />
      </div>

      {/* Invite User Form Modal */}
      {showInviteForm && (
        <InviteUserForm
          onInvite={handleInviteUser}
          onCancel={() => setShowInviteForm(false)}
          tenantName={tenantInfo?.name || "Organization"}
        />
      )}
    </div>
  );
}
