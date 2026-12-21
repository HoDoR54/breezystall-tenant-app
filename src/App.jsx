import './index.css'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Breezy Stall</h1>
        <p>Tenant app</p>
      </header>

      <main className="app-main">
        <section className="card">
          <h2>Welcome</h2>
          <p>Your stalls and orders will appear here.</p>
        </section>
      </main>

      <nav className="bottom-nav">
        <button type="button" className="nav-item active">Home</button>
        <button type="button" className="nav-item">Orders</button>
        <button type="button" className="nav-item">Profile</button>
      </nav>
    </div>
  )
}

export default App
