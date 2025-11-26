<template>
  <div class="concert-page" role="main" aria-labelledby="form-title">
    <div class="form-card">
      <h2 id="form-title" class="form-title">Add a Concert</h2>

      <form @submit.prevent="addConcert" class="form-content">
        <div class="form-row">
          <label for="artist">Artist</label>
          <input id="artist" v-model="concert.artist" placeholder="Enter artist name" class="form-input" required />
        </div>

        <div class="form-row">
          <label for="venue">Venue</label>
          <input id="venue" v-model="concert.venue" placeholder="Enter venue" class="form-input" required />
        </div>

        <div class="form-row split-row">
          <div class="small-col">
            <label for="date">Date</label>
            <input id="date" type="date" v-model="concert.date" class="form-input" required />
          </div>

          <div class="small-col">
            <label for="photos">Photos (optional, multiple)</label>
            <input
              id="photos"
              type="file"
              multiple
              accept="image/*"
              @change="handleFileUpload"
              class="file-input"
            />
          </div>
        </div>

        <!-- Photo Previews -->
        <div v-if="photoPreviews.length" class="photo-preview-grid">
          <img
            v-for="(preview, index) in photoPreviews"
            :key="index"
            :src="preview"
            alt="Preview"
            class="photo-thumb"
          />
        </div>

        <div class="form-row">
          <label for="notes">Notes</label>
          <textarea id="notes" v-model="concert.notes" placeholder="Any extra details..." class="form-input"></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="add-btn">Add Concert</button>
        </div>
      </form>

      <p v-if="message" class="message">{{ message }}</p>
    </div>
  </div>
</template>

<script>
import { openDB } from "idb";

export default {
  name: "ConcertForm",
  data() {
    return {
      concert: {
        artist: "",
        venue: "",
        date: "",
        notes: "",
        photos: [],
      },
      photoPreviews: [],
      message: "",
    };
  },
  methods: {
    async initDB() {
      return await openDB("ConcertDB", 1, {
        upgrade(db) {
          if (!db.objectStoreNames.contains("concerts")) {
            const store = db.createObjectStore("concerts", {
              keyPath: "id",
              autoIncrement: true,
            });
            store.createIndex("artist", "artist", { unique: false });
          }
        },
      });
    },

    handleFileUpload(event) {
      const files = Array.from(event.target.files);
      this.concert.photos = files;
      this.photoPreviews = files.map((file) => URL.createObjectURL(file));
    },

    async addConcert() {
      try {
        const db = await this.initDB();
        await db.add("concerts", {
          artist: this.concert.artist,
          venue: this.concert.venue,
          date: this.concert.date,
          notes: this.concert.notes,
          photos: await Promise.all(
            this.concert.photos.map((file) => file.arrayBuffer())
          ),
          photoTypes: this.concert.photos.map((file) => file.type),
        });

        this.message = "🎉 Concert added successfully!";
        this.resetForm();
        setTimeout(() => this.$router.push("/concerts"), 1200);
      } catch (error) {
        console.error("Error saving to IndexedDB:", error);
        this.message = "❌ Failed to save concert.";
      }
    },

    resetForm() {
      this.concert = { artist: "", venue: "", date: "", notes: "", photos: [] };
      this.photoPreviews = [];
    },
  },
};
</script>

<style scoped>
/* ===== Page Wrapper ===== */
.concert-page {
  min-height: 100vh;
  background: #f3f6f8;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 120px;
  padding-bottom: 48px;
}

/* ===== Card ===== */
.form-card {
  margin: 0 auto;
  width: min(900px, 90%);
  background: #ffffff;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 8px 28px rgba(20, 30, 40, 0.08);
  border: 1.5px dashed rgba(31, 41, 55, 0.15);
}

/* ===== Title ===== */
.form-title {
  margin-bottom: 22px;
  text-align: center;
  font-size: 1.8rem;
  font-weight: 800;
  color: #1f2937;
  text-shadow: 0 1px 3px rgba(200, 200, 255, 0.5);
}

/* ===== Inputs ===== */
.form-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.form-row label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
}
.form-input,
.file-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px dashed #cbd5e1;
  background: #fafafa;
  font-size: 1rem;
  transition: all 0.25s ease;
}
.form-input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.15);
  background: #fff;
}

/* ===== Photo Preview ===== */
.photo-preview-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}
.photo-thumb {
  width: 110px;
  height: 110px;
  object-fit: cover;
  border-radius: 10px;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
}

/* ===== Add Button (Y2K Gradient) ===== */
.add-btn {
  width: 100%;
  background: linear-gradient(90deg, #c3d3ff, #e1d4ff, #c8f1ff);
  border: 1.5px dashed rgba(31, 41, 55, 0.25);
  color: #1f2937;
  font-weight: 800;
  padding: 14px 0;
  border-radius: 14px;
  font-size: 1rem;
  letter-spacing: 0.3px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(150, 170, 255, 0.35);
  transition: all 0.25s ease;
}
.add-btn:hover {
  filter: brightness(1.05);
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(150, 170, 255, 0.4);
}

/* ===== Success Message ===== */
.message {
  margin-top: 16px;
  text-align: center;
  font-weight: 600;
  color: #059669;
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .form-card {
    padding: 24px;
  }
  .photo-thumb {
    width: 90px;
    height: 90px;
  }
}
</style>
