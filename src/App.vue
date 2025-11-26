<template>
  <div id="app">
    <!-- Fixed Navigation Bar -->
    <header class="navbar">
      <div class="navbar-inner">
        <h1 class="logo">🎶 ShowCase</h1>
        <nav class="nav-links">
          <router-link to="/" class="nav-link" exact>➕ Add Concert</router-link>
          <router-link to="/concerts" class="nav-link">📅 View Concerts</router-link>
        </nav>
      </div>
    </header>

    <!-- Page Content -->
    <main class="main-content">
      <div class="page-inner">
        <router-view :key="$route.fullPath" />
      </div>
    </main>
  </div>
</template>

<style>
/* ===== GENERAL LAYOUT ===== */
html, body, #app {
  margin: 0;
  padding: 0;
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
  background-color: #f3f6f8;
  color: #2c3e50;
}

/* ===== NAVBAR ===== */
.navbar {
  width: 100%;
  background: linear-gradient(90deg, #c3d3ff, #e1d4ff, #c8f1ff);
  border-bottom: 2px dashed rgba(31, 41, 55, 0.15);
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(150, 170, 255, 0.25);
}

.navbar-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 15px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  white-space: nowrap;
  flex-wrap: nowrap;
}

/* ===== LOGO ===== */
.logo {
  color: #1e3a8a;
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0;
  text-shadow: 0 1px 3px rgba(255, 255, 255, 0.6);
}

/* ===== NAV LINKS ===== */
.nav-links {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20px;
}

.nav-link {
  color: #1e3a8a;
  text-decoration: none;
  font-size: 1.1rem;
  font-weight: 600;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.4);
  color: #111827;
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(31, 41, 55, 0.1);
}

/* ===== MAIN CONTENT ===== */
.main-content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 120px 20px 40px;
  width: 100%;
}

/* Centers your routed pages (ConcertForm, ViewConcerts) */
.page-inner {
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  box-sizing: border-box;
}

/* ===== RESPONSIVE DESIGN ===== */
@media (max-width: 900px) {
  .navbar-inner {
    padding: 12px 18px;
  }
  .page-inner {
    padding-left: 12px;
    padding-right: 12px;
    max-width: 760px;
  }
}

@media (max-width: 600px) {
  .navbar-inner {
    flex-direction: column;
    align-items: center;
  }
  .nav-links {
    flex-wrap: wrap;
    justify-content: center;
  }
  .page-inner {
    max-width: 100%;
    padding-left: 12px;
    padding-right: 12px;
  }
}
</style>
