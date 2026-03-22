"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createNote,
  deleteNote,
  fetchNotes,
  loginUser,
  registerUser,
  updateNote,
} from "../lib/api";
import type { Note } from "../lib/types";

export default function Home() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isAuthenticated = useMemo(() => token.length > 0, [token]);

  useEffect(() => {
    const storedToken = window.localStorage.getItem("noteon_token") || "";
    setToken(storedToken);
  }, []);

  useEffect(() => {
    async function loadNotes() {
      if (!token) return;
      try {
        const data = await fetchNotes(token, search);
        setNotes(data.notes);
      } catch (error) {
        const text = error instanceof Error ? error.message : "Could not load notes";
        setMessage(text);
      }
    }

    loadNotes();
  }, [token, search]);

  async function handleAuthSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "register") {
        const data = await registerUser(email, password);
        setMessage(data.message + " Please login.");
        setMode("login");
      } else {
        const data = await loginUser(email, password);
        setToken(data.token);
        window.localStorage.setItem("noteon_token", data.token);
        setMessage("Login successful");
      }
    } catch (error) {
      const text = error instanceof Error ? error.message : "Authentication failed";
      setMessage(text);
    } finally {
      setLoading(false);
    }
  }

  async function handleNoteSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setLoading(true);
    setMessage("");

    try {
      if (editingId) {
        await updateNote(token, editingId, title, content);
        setMessage("Note updated");
      } else {
        await createNote(token, title, content);
        setMessage("Note created");
      }

      const data = await fetchNotes(token, search);
      setNotes(data.notes);
      setTitle("");
      setContent("");
      setEditingId(null);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not save note";
      setMessage(text);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!token) return;
    setLoading(true);
    setMessage("");

    try {
      await deleteNote(token, id);
      const data = await fetchNotes(token, search);
      setNotes(data.notes);
      if (editingId === id) {
        setEditingId(null);
        setTitle("");
        setContent("");
      }
      setMessage("Note deleted");
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not delete note";
      setMessage(text);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(note: Note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
  }

  function handleLogout() {
    setToken("");
    setNotes([]);
    setSearch("");
    setTitle("");
    setContent("");
    setEditingId(null);
    window.localStorage.removeItem("noteon_token");
    setMessage("Logged out");
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Noteon</h1>
      {message ? <p className="text-sm">{message}</p> : null}

      {!isAuthenticated ? (
        <section className="rounded border p-4">
          <div className="mb-4 flex gap-2">
            <button
              type="button"
              className="rounded border px-3 py-1"
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className="rounded border px-3 py-1"
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          <form className="flex flex-col gap-3" onSubmit={handleAuthSubmit}>
            <input
              className="rounded border p-2"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <input
              className="rounded border p-2"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button className="rounded border px-3 py-2" type="submit" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
            </button>
          </form>
        </section>
      ) : (
        <>
          <section className="rounded border p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-medium">Your Notes</h2>
              <button className="rounded border px-3 py-1" onClick={handleLogout}>
                Logout
              </button>
            </div>

            <input
              className="mb-3 w-full rounded border p-2"
              placeholder="Search notes"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <form className="mb-4 flex flex-col gap-2" onSubmit={handleNoteSubmit}>
              <input
                className="rounded border p-2"
                placeholder="Title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
              <textarea
                className="min-h-28 rounded border p-2"
                placeholder="Content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
              />

              <div className="flex gap-2">
                <button className="rounded border px-3 py-2" type="submit" disabled={loading}>
                  {editingId ? "Update Note" : "Create Note"}
                </button>
                {editingId ? (
                  <button
                    type="button"
                    className="rounded border px-3 py-2"
                    onClick={() => {
                      setEditingId(null);
                      setTitle("");
                      setContent("");
                    }}
                  >
                    Cancel Edit
                  </button>
                ) : null}
              </div>
            </form>

            <ul className="flex flex-col gap-2">
              {notes.map((note) => (
                <li key={note.id} className="rounded border p-3">
                  <p className="font-medium">{note.title}</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm">{note.content}</p>
                  <div className="mt-3 flex gap-2">
                    <button className="rounded border px-2 py-1 text-sm" onClick={() => startEdit(note)}>
                      Edit
                    </button>
                    <button
                      className="rounded border px-2 py-1 text-sm"
                      onClick={() => handleDelete(note.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
              {notes.length === 0 ? <li className="text-sm">No notes found</li> : null}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
