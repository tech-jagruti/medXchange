import Hero from "../../components/public/Hero/Hero.jsx"
import Features from "../../components/public/Features/Features.jsx";

function Home({ dark }) {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-all duration-300">
      <Hero dark={dark} />
      <Features dark={dark} />
    </div>
  );
}

export default Home;
