<template>
  <div class="concert-list">
    <h2>🎶 Concerts</h2>

    <div v-if="concerts.length === 0" class="empty-msg">
      No concerts added yet.
    </div>

    <div
      v-for="concert in concerts"
      :key="concert.id"
      class="concert-card"
    >
      <h3>{{ concert.artist }}</h3>
      <p><strong>Venue:</strong> {{ concert.venue }}</p>
      <p><strong>Date:</strong> {{ concert.date }}</p>
      <p><strong>Notes:</strong> {{ concert.notes }}</p>

      <div class="actions">
        <button @click="editConcert(concert)">✏️ Edit</button>
        <button @click="deleteConcert(concert.id)">🗑️ Delete</button>
        <button
          v-if="concert.photo"
          @click="viewPhoto(concert.photo)"
        >
          📸 View Photo
        </button>
      </div>
    </div>

    <!-- Modal for viewing photo -->
    <div v-if="photoToView" class="photo-modal" @click="photoToView = null">
      <img :src="photoToView" alt="Concert photo" />
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      concerts: [],
      photoToView: null
    };
  },
  async created() {
    await this.loadConcerts();
  },
  methods: {
    async loadConcerts() {
      const res = await fetch("http://localhost:9090/concerts");
      this.concerts = await res.json();
    },
    async deleteConcert(index) {
  try {
    const res = await fetch("http://localhost:9090/concerts", {
      method: "DELETE",
      headers: { "Content-Type": "text/plain" },
      body: index.toString()
    });
    if (res.ok) {
      this.concerts.splice(index, 1);
    }
  } catch (err) {
    console.error("Error deleting concert:", err);
  }
},

async saveEdit(index, concert) {
  try {
    const body = `${index}|${concert.artist}|${concert.venue}|${concert.date}|${concert.notes}`;
    const res = await fetch("http://localhost:9090/concerts", {
      method: "PUT",
      headers: { "Content-Type": "text/plain" },
      body
    });
    if (res.ok) {
      this.editingIndex = null;
    }
  } catch (err) {
    console.error("Error saving edit:", err);
  }
},

   async editConcert(concert) {
      const newNotes = prompt("Edit notes:", concert.notes);
      if (newNotes !== null) {
        concert.notes = newNotes;
        fetch(`http://localhost:9090/concerts/${concert.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(concert)
        });
      }
    },
    viewPhoto(photo) {
      this.photoToView = photo;
    }
  }
};
</script>

<style>
.concert-list {
  max-width: 700px;
  margin: auto;
  padding: 20px;
}
.concert-card {
  background: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
}
.actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.actions button {
  background: #3498db;
  color: white;
  border: none;
  padding: 8px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.actions button:hover {
  background: #2980b9;
}
.photo-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
}
.photo-modal img {
  max-width: 90%;
  max-height: 90%;
  border-radius: 10px;
}
</style>
