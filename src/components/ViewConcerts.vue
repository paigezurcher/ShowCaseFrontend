<template>
  <div class="concerts-page">
    <h2 class="page-title">My Concert Scrapbook</h2>

    <!-- Search -->
    <div class="search-container">
      <div class="search-wrapper">
        <input
          v-model="searchQuery"
          @input="applyFilters"
          placeholder="Search by artist or venue..."
          class="search-input"
        />
        <transition name="fade">
          <button
            v-if="searchQuery"
            @click="clearSearch"
            class="clear-btn"
            aria-label="Clear search"
          >
            ✕
          </button>
        </transition>
      </div>
    </div>

    <!-- Filter / Sort bar -->
    <div class="filterbar">
      <div class="filter-group">
        <label class="filter-label">Sort by</label>
        <select v-model="sortKey" @change="applyFilters" class="filter-select">
          <option value="date">Date</option>
          <option value="artist">Artist</option>
          <option value="venue">Venue</option>
        </select>
      </div>

      <div class="filter-group">
        <label class="filter-label">Order</label>
        <select v-model="sortDir" @change="applyFilters" class="filter-select">
          <template v-if="sortKey === 'date'">
            <option value="desc">Newest → Oldest</option>
            <option value="asc">Oldest → Newest</option>
          </template>
          <template v-else>
            <option value="asc">A → Z</option>
            <option value="desc">Z → A</option>
          </template>
        </select>
      </div>
    </div>

    <div v-if="filteredConcerts.length === 0" class="no-concerts">
      No concerts match your filters.
    </div>

    <!-- Concert Cards -->
    <div class="concert-grid">
      <div
        v-for="concert in filteredConcerts"
        :key="concert.id"
        class="concert-card"
      >
        <div class="concert-header">
          <h3 class="concert-artist">{{ concert.artist }}</h3>
          <p class="concert-meta"><strong>Venue:</strong> {{ concert.venue }}</p>
          <p class="concert-meta"><strong>Date:</strong> {{ concert.date }}</p>
          <p v-if="concert.notes" class="concert-notes">
            <strong>Notes:</strong> {{ concert.notes }}
          </p>
        </div>

        <!-- Carousel -->
        <div
          v-if="concert.viewPhotos && concert.viewPhotos.length"
          class="carousel"
        >
          <div class="carousel-rail">
            <img
              :src="concert.viewPhotos[currentIndex(concert.id)]"
              alt="Concert Photo"
              class="carousel-image"
            />

            <!-- scrapbook-style arrows -->
            <button
              v-if="concert.viewPhotos.length > 1"
              class="carousel-btn left"
              @click="prevPhoto(concert.id)"
              aria-label="Previous photo"
            >
              ◀
            </button>
            <button
              v-if="concert.viewPhotos.length > 1"
              class="carousel-btn right"
              @click="nextPhoto(concert.id)"
              aria-label="Next photo"
            >
              ▶
            </button>
          </div>

          <!-- dots -->
          <ul class="dots">
            <li
              v-for="(p, i) in concert.viewPhotos"
              :key="i"
              :class="{ active: currentIndex(concert.id) === i }"
              @click="goToPhoto(concert.id, i)"
            />
          </ul>
        </div>

        <!-- Actions -->
        <div class="button-group">
          <button class="btn btn-primary" @click="openEditModal(concert)">
            Edit
          </button>
          <button class="btn btn-danger" @click="deleteConcert(concert.id)">
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- ===== Vertical Scrapbook Edit Modal ===== -->
    <div v-if="editingConcert" class="modal-veil" @click.self="cancelEdit">
      <div
        class="scrap-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editConcertTitle"
      >
        <div class="scrap-modal__header">
          <h3 id="editConcertTitle" class="scrap-modal__title">Edit Concert</h3>
          <button class="scrap-icon-btn" @click="cancelEdit" aria-label="Close">×</button>
        </div>

        <form @submit.prevent="saveEdit" class="scrap-form">
          <div class="scrap-field">
            <label for="edit-artist" class="scrap-label">Artist Name</label>
            <input id="edit-artist" v-model="editingConcert.artist" class="scrap-input" required />
          </div>

          <div class="scrap-field">
            <label for="edit-venue" class="scrap-label">Venue</label>
            <input id="edit-venue" v-model="editingConcert.venue" class="scrap-input" required />
          </div>

          <div class="scrap-field">
            <label for="edit-date" class="scrap-label">Date</label>
            <input id="edit-date" type="date" v-model="editingConcert.date" class="scrap-input" required />
          </div>

          <div class="scrap-field">
            <label for="edit-notes" class="scrap-label">Notes</label>
            <textarea
              id="edit-notes"
              v-model="editingConcert.notes"
              rows="4"
              class="scrap-textarea"
              placeholder="Any extra details…"
            ></textarea>
          </div>

          <div class="scrap-actions">
            <button type="button" class="btn btn-muted" @click="cancelEdit">Cancel</button>
            <button type="submit" class="btn btn-success">Save</button>
          </div>
        </form>
      </div>
    </div>
    <!-- ===== /Edit Modal ===== -->
  </div>
</template>

<script>
import { openDB } from "idb";

export default {
  name: "ViewConcerts",
  data() {
    return {
      concertsRaw: [],
      concertsVM: [],
      filteredConcerts: [],

      searchQuery: "",
      sortKey: "date",
      sortDir: "desc",

      currentPhoto: {},
      editingConcert: null,
    };
  },
  async mounted() {
    await this.loadConcerts();
    this.applyFilters();
  },
  methods: {
    async initDB() {
      return openDB("ConcertDB", 1);
    },

    makeVM(raw) {
      const viewPhotos = (raw.photos || []).map((buf, i) =>
        URL.createObjectURL(new Blob([buf], { type: raw.photoTypes?.[i] || "image/*" }))
      );
      return { ...raw, viewPhotos };
    },

    async loadConcerts() {
      const db = await this.initDB();
      const tx = db.transaction("concerts", "readonly");
      const store = tx.objectStore("concerts");
      const all = await store.getAll();
      this.concertsRaw = all.map((r) => ({ ...r, id: r.id }));
      this.concertsVM = this.concertsRaw.map(this.makeVM);

      const nextIdx = { ...this.currentPhoto };
      for (const c of this.concertsVM) {
        if (!(c.id in nextIdx)) nextIdx[c.id] = 0;
      }
      this.currentPhoto = nextIdx;
    },

    currentIndex(id) {
      return this.currentPhoto[id] || 0;
    },

    clearSearch() {
      this.searchQuery = "";
      this.applyFilters();
    },

    applyFilters() {
      let list = [...this.concertsVM];
      const q = this.searchQuery.trim().toLowerCase();

      if (q) {
        list = list.filter(
          (c) =>
            (c.artist || "").toLowerCase().includes(q) ||
            (c.venue || "").toLowerCase().includes(q)
        );
      }

      const dir = this.sortDir === "asc" ? 1 : -1;
      if (this.sortKey === "date") {
        list.sort((a, b) => (a.date > b.date ? dir : a.date < b.date ? -dir : 0));
      } else {
        list.sort(
          (a, b) =>
            a[this.sortKey].localeCompare(b[this.sortKey], undefined, {
              sensitivity: "base",
            }) * dir
        );
      }

      this.filteredConcerts = list;
    },

    nextPhoto(id) {
      const vm = this.filteredConcerts.find((c) => c.id === id);
      if (!vm || vm.viewPhotos.length === 0) return;
      const cur = this.currentIndex(id);
      this.currentPhoto = { ...this.currentPhoto, [id]: (cur + 1) % vm.viewPhotos.length };
    },
    prevPhoto(id) {
      const vm = this.filteredConcerts.find((c) => c.id === id);
      if (!vm || vm.viewPhotos.length === 0) return;
      const cur = this.currentIndex(id);
      const next = (cur - 1 + vm.viewPhotos.length) % vm.viewPhotos.length;
      this.currentPhoto = { ...this.currentPhoto, [id]: next };
    },
    goToPhoto(id, i) {
      this.currentPhoto = { ...this.currentPhoto, [id]: i };
    },

    openEditModal(vm) {
      this.editingConcert = { ...vm };
    },
    cancelEdit() {
      this.editingConcert = null;
    },
    async saveEdit() {
  try {
    if (!this.editingConcert) return;

    const db = await this.initDB();
    const tx = db.transaction("concerts", "readwrite");
    const store = tx.objectStore("concerts");

    // Fetch the current raw record using the real key
    const existing = await store.get(this.editingConcert.id);
    if (!existing) {
      console.error("Edit failed: concert not found in DB", this.editingConcert.id);
      await tx.done;
      return;
    }

    // Only update text fields; keep photos/photoTypes and original id exactly as-is
    const updatedRaw = {
      ...existing,
      artist: this.editingConcert.artist ?? existing.artist,
      venue: this.editingConcert.venue ?? existing.venue,
      date: this.editingConcert.date ?? existing.date,
      notes: this.editingConcert.notes ?? existing.notes,
      id: existing.id, // preserve key type/value
    };

    await store.put(updatedRaw);
    await tx.done;

    // Refresh UI lists and close modal
    await this.loadConcerts();
    this.applyFilters();
    this.editingConcert = null;
  } catch (err) {
    console.error("Failed to save edit:", err);
  }
},
    async deleteConcert(id) {
      if (!confirm("Delete this concert?")) return;
      const db = await this.initDB();
      const tx = db.transaction("concerts", "readwrite");
      await tx.objectStore("concerts").delete(id);
      await tx.done;
      await this.loadConcerts();
      this.applyFilters();
    },
  },
};
</script>

<style scoped>
/* scrapbook / Y2K style */
.concerts-page {
  min-height: 100vh;
  background: #f3f6f8;
  padding-top: 120px;
  padding-bottom: 56px;
  text-align: center;
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  color: #2b2d42;
  margin-bottom: 18px;
}

.search-container {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}
.search-wrapper {
  position: relative;
  width: min(640px, 92%);
}
.search-input {
  width: 100%;
  padding: 12px 42px 12px 16px;
  border: 1px dashed #d8cfe6;
  border-radius: 12px;
  background: #fff;
}
.clear-btn {
  position: absolute;
  top: 50%;
  right: 10px;
  transform: translateY(-50%);
  width: 26px; height: 26px;
  border-radius: 50%;
  border: none;
  background: #f6e7ff;
  color: #6b5b7a;
  font-weight: 700;
  cursor: pointer;
}
.clear-btn:hover { background: #f2d9ff; }

/* Fade for ✕ */
.fade-enter-active,
.fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }

.filterbar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin: 0 auto 22px;
}
.filter-group {
  display: flex; align-items: center; gap: 8px;
  background: #fff;
  border: 1px dashed #d8cfe6;
  border-radius: 12px;
  padding: 8px 10px;
}
.filter-label { font-weight: 800; color: #5b4d6a; }
.filter-select {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  background: #fafafa;
}

.concert-grid {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}
.concert-card {
  width: min(940px, 92%);
  background: #fff;
  border-radius: 20px;
  padding: 26px;
  border: 1px dashed #e3daef;
  box-shadow: 0 8px 28px rgba(20, 30, 40, 0.08);
  text-align: left;
}
.concert-artist { font-size: 1.6rem; font-weight: 800; color: #2b2d42; }
.concert-meta { color: #374151; }
.concert-notes { color: #4b5563; }

.carousel { margin-top: 14px; }
.carousel-rail {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}
.carousel-image {
  width: 520px;
  max-width: 92%;
  height: 600px;
  object-fit: cover;
  object-position: center;
  border-radius: 14px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.14);
}

/* pastel pink/lavender arrows */
.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: linear-gradient(180deg, #ffd6f5, #f3c8ff);
  color: #4b2d5d;
  border: 2px dashed #e5b8f7;
  font-size: 1.6rem;
  padding: 6px 10px;
  border-radius: 10px;
  cursor: pointer;
  z-index: 2;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}
.carousel-btn.left { left: -22px; }
.carousel-btn.right { right: -22px; }
.carousel-btn:hover {
  background: linear-gradient(180deg, #ffc2e6, #efb3ff);
  transform: translateY(-50%) scale(1.05);
}

.dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 10px;
  list-style: none;
  padding: 0;
}
.dots li {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #d0c2ea;
  cursor: pointer;
}
.dots li.active { background: #7c4dff; }

.button-group {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.btn {
  border: none;
  padding: 10px 14px;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.1s;
}
.btn-primary {
  background: linear-gradient(180deg, #ffd1e6, #ffb3d6);
  color: #3b2a3e;
  border: 1px dashed #f2a7c6;
}
.btn-danger {
  background: linear-gradient(180deg, #ffbdbd, #ff9b9b);
  color: #3b1e1e;
  border: 1px dashed #f39a9a;
}
.btn-success {
  background: linear-gradient(180deg, #c5ffd8, #9df5bf);
  color: #193a2a;
  border: 1px dashed #9de3ba;
}
.btn-muted {
  background: linear-gradient(180deg, #e7e7f7, #d9d9ef);
  color: #3a3a52;
  border: 1px dashed #c9c9e4;
}

/* ===== Vertical scrapbook modal ===== */
.modal-veil {
  position: fixed;
  inset: 0;
  background: rgba(24, 18, 43, 0.35);
  display: grid;
  place-items: center;
  z-index: 9999;
  padding: 18px;
}

.scrap-modal {
  width: min(720px, 94vw);
  background: #fffdfd;
  border-radius: 20px;
  border: 2px dashed #e8d7f6;
  box-shadow:
    0 16px 40px rgba(26, 7, 48, 0.18),
    0 0 0 6px rgba(232, 215, 246, 0.22) inset;
  padding: 22px 22px 18px;
}

.scrap-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.scrap-modal__title {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 900;
  letter-spacing: 0.3px;
  color: #372a52;
  text-shadow: 0 1px 0 #fff;
}

.scrap-icon-btn {
  border: 2px dashed #d9c6ef;
  background: #f6e9ff;
  color: #4b2d5d;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  font-size: 1.3rem;
  font-weight: 800;
  cursor: pointer;
  line-height: 1;
}
.scrap-icon-btn:hover { background: #f1dbff; }

.scrap-form { margin-top: 10px; display: flex; flex-direction: column; gap: 12px; }
.scrap-field { display: flex; flex-direction: column; gap: 6px; }

.scrap-label {
  font-weight: 800;
  color: #5b4d6a;
  font-size: 0.98rem;
  letter-spacing: .2px;
}

.scrap-input,
.scrap-textarea {
  width: 100%;
  border-radius: 14px;
  border: 1px solid #d6d7de;
  background: #fbfdff;
  padding: 12px 14px;
  font-size: 1rem;
  transition: border-color .18s, box-shadow .18s;
  box-shadow: 0 1px 0 #fff inset;
}
.scrap-textarea { resize: vertical; }

.scrap-input:focus,
.scrap-textarea:focus {
  outline: none;
  border-color: #7c4dff;
  box-shadow: 0 0 0 3px rgba(124, 77, 255, .16);
}

.scrap-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

/* small screens */
@media (max-width: 480px) {
  .scrap-modal { padding: 18px; border-radius: 18px; }
  .scrap-modal__title { font-size: 1.5rem; }
}
</style>
