import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc
} from "firebase/firestore";
import { db } from "./firebase";

interface Anime {
  id: string;
  name: string;
  watched: boolean;
  category: string;
  status: string;
}

export default function App() {
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [newAnime, setNewAnime] = useState("");
  const [newCategory, setNewCategory] = useState("Romance");
  const [search, setSearch] = useState("");

  // Real-time data from Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "anime"), (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      })) as Anime[];
      setAnimeList(data);
    });
    return () => unsubscribe();
  }, []);

  const addAnime = async () => {
    if (!newAnime.trim()) return;
    await addDoc(collection(db, "anime"), {
      name: newAnime.trim(),
      watched: false,
      category: newCategory,
      status: "Plan to Watch"
    });
    setNewAnime("");
  };

  const toggleWatched = async (anime: Anime) => {
    await updateDoc(doc(db, "anime", anime.id), {
      watched: !anime.watched,
      status: !anime.watched ? "Completed" : "Watching"
    });
  };

  const deleteAnime = async (id: string) => {
    await deleteDoc(doc(db, "anime", id));
  };

  const filteredList = animeList.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  const watchedCount = animeList.filter(a => a.watched).length;
  const progress = animeList.length ? Math.round((watchedCount / animeList.length) * 100) : 0;

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "auto", background: "#0a0a0a", color: "#fff", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <h1 style={{ textAlign: "center" }}>🎌 Shared Anime Wishlist</h1>
      <p style={{ textAlign: "center" }}>Progress: {watchedCount}/{animeList.length} — {progress}%</p>

      <input
        placeholder="Search anime..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", padding: "12px", marginBottom: "15px", borderRadius: "8px" }}
      />

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          value={newAnime}
          onChange={(e) => setNewAnime(e.target.value)}
          placeholder="Add new anime..."
          style={{ flex: 1, padding: "12px", borderRadius: "8px" }}
        />
        <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} style={{ padding: "12px", borderRadius: "8px" }}>
          <option value="Action">Action</option>
          <option value="Romance">Romance</option>
          <option value="Dark">Dark</option>
        </select>
        <button onClick={addAnime} style={{ padding: "12px 24px", background: "#ff4081", border: "none", borderRadius: "8px", color: "white" }}>
          Add
        </button>
      </div>

      {filteredList.map((anime) => (
        <div key={anime.id} style={{ background: "#1f1f1f", padding: "15px", marginBottom: "10px", borderRadius: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div onClick={() => toggleWatched(anime)} style={{ cursor: "pointer", flex: 1 }}>
            <input type="checkbox" checked={anime.watched} readOnly style={{ marginRight: "12px" }} />
            <span style={{ textDecoration: anime.watched ? "line-through" : "none" }}>
              {anime.name}
            </span>
            <div style={{ fontSize: "0.85em", opacity: 0.7 }}>{anime.category} • {anime.status}</div>
          </div>
          <button onClick={() => deleteAnime(anime.id)} style={{ background: "none", border: "none", color: "#ff4081", fontSize: "1.4em" }}>❌</button>
        </div>
      ))}
    </div>
  );
} 