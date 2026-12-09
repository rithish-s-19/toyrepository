import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

function Dashboard({ toys }) {
  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="main-content">

        <Navbar />

        <div className="dashboard-content">
          <section className="dashboard-card">
            {toys.map((toy) => (
              <div className="toy-item" key={toy.id}>
                <div className="toy-image">{toy.emoji}</div>
                <div className="toy-info">
                  <h4>{toy.name}</h4>
                  <p>{toy.sold}</p>
                </div>
              </div>
            ))}
          </section>
        </div>

        <Footer />

      </main>
    </div>
  );
}

export default Dashboard;