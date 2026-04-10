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

export default function App() {
  const [animeList, setAnimeList] = useState<any[]>([]);
  const [newAnime, setNewAnime] = useState("");
  const [category, setCategory] = useState("General");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  // 🔥 REAL-TIME DATA FROM FIREBASE
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "anime"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setAnimeList(data);
    });

    return () => unsubscribe();
  }, []);

  // ➕ ADD ANIME
  const addAnime = async () => {
    if (!newAnime.trim()) return;

    await addDoc(collection(db, "anime"), {
      name: newAnime,
      watched: false,
      rating: 0,
      category,
      status: "Plan"
    });

    setNewAnime("");
  };

  // ❌ DELETE
  const deleteAnime = async (id: string) => {
    await deleteDoc(doc(db, "anime", id));
  };

  // ✔️ TOGGLE WATCH
  const toggleWatch = async (anime: any) => {
    await updateDoc(doc(db, "anime", anime.id), {
      watched: !anime.watched,
      status: !anime.watched ? "Completed" : "Watching"
    });
  };

  // ⭐ SET RATING
  const setRating = async (anime: any, rating: number) => {
    await updateDoc(doc(db, "anime", anime.id), {
      rating
    });
  };

  // 🎯 CHANGE STATUS
  const changeStatus = async (anime: any, status: string) => {
    await updateDoc(doc(db, "anime", anime.id), {
      status
    });
  };

  // 🔍 FILTER + SEARCH
  const filteredList = animeList
    .filter((a) =>
      statusFilter === "All" ? true : a.status === statusFilter
    )
    .filter((a) =>
      a.name.toLowerCase().includes(search.toLowerCase())
    );

  // 📊 STATS
  const watchedCount = animeList.filter((a) => a.watched).length;
  const progress = animeList.length
    ? Math.round((watchedCount / animeList.length) * 100)
    : 0;

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "700px",
        margin: "auto",
        background: "#020617",
        color: "white",
        minHeight: "100vh",
        fontFamily: "sans-serif"
      }}
    >
      <h1 style={{ textAlign: "center" }}>🎌 Anime Tracker</h1>

      <p style={{ textAlign: "center" }}>
        {watchedCount}/{animeList.length} Completed • {progress}%
      </p>

      {/* SEARCH */}
      <input
        placeholder="Search anime..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "10px",
          borderRadius: "8px"
        }}
      />

      {/* FILTER */}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option>All</option>
        <option>Watching</option>
        <option>Completed</option>
        <option>Plan</option>
      </select>

      {/* ADD */}
      <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
        <input
          value={newAnime}
          onChange={(e) => setNewAnime(e.target.value)}
          placeholder="Add anime..."
          style={{ flex: 1, padding: "10px", borderRadius: "8px" }}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>General</option>
          <option>Action</option>
          <option>Romance</option>
          <option>Dark</option>
          <option>Comedy</option>
        </select>

        <button onClick={addAnime}>Add</button>
      </div>

      {/* LIST */}
      {filteredList.map((anime) => (
        <div
          key={anime.id}
          style={{
            background: "#0f172a",
            padding: "12px",
            borderRadius: "12px",
            marginTop: "10px",
            display: "flex",
            justifyContent: "space-between"
          }}
        >
          <div>
            <div
              onClick={() => toggleWatch(anime)}
              style={{
                cursor: "pointer",
                textDecoration: anime.watched ? "line-through" : "none",
                fontWeight: "bold"
              }}
            >
              {anime.name}
            </div>

            <div style={{ fontSize: "12px", opacity: 0.7 }}>
              {anime.category} • {anime.status}
            </div>

            {/* ⭐ RATING */}
            <div>
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  onClick={() => setRating(anime, star)}
                  style={{
                    cursor: "pointer",
                    color: star <= anime.rating ? "gold" : "gray"
                  }}
                >
                  ★
                </span>
              ))}
            </div>

            {/* STATUS */}
            <select
              value={anime.status}
              onChange={(e) =>
                changeStatus(anime, e.target.value)
              }
            >
              <option>Watching</option>
              <option>Completed</option>
              <option>Plan</option>
            </select>
          </div>

          <button onClick={() => deleteAnime(anime.id)}>❌</button>
        </div>
      ))}
    </div>
  );
}